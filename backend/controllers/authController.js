const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, transaction } = require('../config/db');
const { sendEmail, emailTemplates } = require('../utils/emailService');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        const { name, email, password, role, phone, address } = req.body;

        // Validate input
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        // Check if user exists
        const existingUser = await query(
            'SELECT user_id FROM users WHERE email = ?',
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const result = await query(
            `INSERT INTO users (name, email, password, role, phone, address) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [name, email, hashedPassword, role || 'customer', phone || null, address || null]
        );

        const userId = result.insertId;

        // If vendor, create vendor record
        if (role === 'vendor') {
            await query(
                `INSERT INTO vendors (user_id, store_name, status) 
                 VALUES (?, ?, 'pending')`,
                [userId, `${name}'s Store`]
            );
        }

        // Create cart for customer
        if (role === 'customer') {
            await query(
                'INSERT INTO carts (user_id) VALUES (?)',
                [userId]
            );
        }

        // Send welcome email
        try {
            await sendEmail({
                to: email,
                subject: 'Welcome to Our E-Commerce Platform',
                html: emailTemplates.welcome(name)
            });
        } catch (emailError) {
            console.error('Failed to send welcome email:', emailError);
        }

        res.status(201).json({
            message: 'User registered successfully. Please login to continue.',
            user: {
                user_id: userId,
                name,
                email,
                role: role || 'customer'
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        // Check for user
        const users = await query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];

        // Check if user is active
        if (!user.is_active) {
            return res.status(401).json({ message: 'Account is disabled' });
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate token
        const token = generateToken(user.user_id);

        // Remove password from response
        delete user.password;

        // If vendor, get vendor details
        if (user.role === 'vendor') {
            const vendors = await query(
                'SELECT * FROM vendors WHERE user_id = ?',
                [user.user_id]
            );
            user.vendor = vendors[0] || null;
        }

        res.json({
            message: 'Login successful',
            token,
            user
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    try {
        const user = await query(
            `SELECT user_id, name, email, role, phone, address, city, state, pincode, 
                    created_at, is_active 
             FROM users WHERE user_id = ?`,
            [req.user.user_id]
        );

        if (user.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        // If vendor, get vendor details
        if (req.user.role === 'vendor') {
            const vendors = await query(
                'SELECT * FROM vendors WHERE user_id = ?',
                [req.user.user_id]
            );
            user[0].vendor = vendors[0] || null;
        }

        res.json({
            message: 'User profile retrieved successfully',
            user: user[0]
        });

    } catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/update-profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const { name, phone, address, city, state, pincode } = req.body;
        const userId = req.user.user_id;

        // Build update query dynamically
        const updates = [];
        const params = [];

        if (name) {
            updates.push('name = ?');
            params.push(name);
        }
        if (phone) {
            updates.push('phone = ?');
            params.push(phone);
        }
        if (address) {
            updates.push('address = ?');
            params.push(address);
        }
        if (city) {
            updates.push('city = ?');
            params.push(city);
        }
        if (state) {
            updates.push('state = ?');
            params.push(state);
        }
        if (pincode) {
            updates.push('pincode = ?');
            params.push(pincode);
        }

        if (updates.length === 0) {
            return res.status(400).json({ message: 'No fields to update' });
        }

        params.push(userId);

        const queryStr = `
            UPDATE users 
            SET ${updates.join(', ')} 
            WHERE user_id = ?
        `;

        await query(queryStr, params);

        // Get updated user
        const updatedUser = await query(
            `SELECT user_id, name, email, role, phone, address, city, state, pincode, 
                    created_at, is_active 
             FROM users WHERE user_id = ?`,
            [userId]
        );

        res.json({
            message: 'Profile updated successfully',
            user: updatedUser[0]
        });

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.user_id;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: 'Please provide current and new password'
            });
        }

        // Get current password
        const users = await query(
            'SELECT password FROM users WHERE user_id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify current password
        const isMatch = await bcrypt.compare(currentPassword, users[0].password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update password
        await query(
            'UPDATE users SET password = ? WHERE user_id = ?',
            [hashedPassword, userId]
        );

        res.json({ message: 'Password changed successfully' });

    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Please provide email' });
        }

        // Check if user exists
        const users = await query(
            'SELECT user_id, name FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate reset token (JWT with short expiry)
        const resetToken = jwt.sign(
            { id: users[0].user_id },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        // Send reset email
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

        const emailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #333;">Password Reset Request</h2>
                <p>Hello ${users[0].name},</p>
                <p>You requested to reset your password. Click the link below to reset it:</p>
                <p>
                    <a href="${resetUrl}" style="
                        background-color: #007bff;
                        color: white;
                        padding: 10px 20px;
                        text-decoration: none;
                        border-radius: 5px;
                        display: inline-block;
                    ">
                        Reset Password
                    </a>
                </p>
                <p>This link will expire in 15 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
                <br>
                <p>Best regards,<br>E-Commerce Team</p>
            </div>
        `;

        await sendEmail({
            email: email,
            subject: 'Password Reset Request',
            html: emailHtml
        });

        res.json({
            message: 'Password reset email sent successfully'
        });

    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
    updateProfile,
    changePassword,
    forgotPassword,
    generateToken
};