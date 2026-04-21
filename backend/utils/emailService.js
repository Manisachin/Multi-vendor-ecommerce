const nodemailer = require('nodemailer');
let transporter;

const getTransporter = () => {
    if (!transporter) {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || 587,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });
    }
    return transporter;
};

/**
 * Send an email with common error handling
 */
const sendEmail = async (options) => {
    const transport = getTransporter();
    // Check if email is configured
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.warn('⚠️ Email credentials missing in .env. Skipping email sending.');
        return null;
    }

    try {
        const mailOptions = {
            from: `"${process.env.FROM_NAME || 'Antigravity Multi-Vendor'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
            to: options.to,
            subject: options.subject,
            html: options.html
        };

        const info = await transport.sendMail(mailOptions);
        console.log('✅ Email sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Email Error Details:', {
            code: error.code,
            command: error.command,
            response: error.response,
            responseCode: error.responseCode
        });
        console.error('Email Error:', error);
        // We don't throw error to avoid breaking the main transactional flow
        return null;
    }
};

/**
 * Specific email for order confirmation
 */
const sendOrderConfirmation = async (order, customerEmail) => {
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd;">
            <h2 style="color: #0d6efd;">Order Confirmed!</h2>
            <p>Hi ${order.customer_name || 'Valued Customer'},</p>
            <p>Your order <strong>#${order.order_number}</strong> has been successful.</p>
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f8f9fa;">
                        <th style="padding: 10px; border: 1px solid #ddd;">Total Amount</th>
                        <th style="padding: 10px; border: 1px solid #ddd;">Status</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="padding: 10px; border: 1px solid #ddd;">₹${order.final_amount}</td>
                        <td style="padding: 10px; border: 1px solid #ddd;">${order.payment_status}</td>
                    </tr>
                </tbody>
            </table>
            <p style="margin-top: 20px;">Thank you for shopping with us!</p>
        </div>
    `;
    return sendEmail({
        to: customerEmail,
        subject: `Order Confirmation - #${order.order_number}`,
        html
    });
};

/**
 * Specific email for vendor alert
 */
const sendVendorOrderAlert = async (vendor, order) => {
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd;">
            <h2 style="color: #198754;">New Order Received!</h2>
            <p>Hi ${vendor.store_name},</p>
            <p>A new order <strong>#${order.order_number}</strong> has been placed for your store.</p>
            <p>Please log in to your dashboard to manage the shipment.</p>
            <p>Total Revenue from this order: ₹${order.final_amount}</p>
        </div>
    `;
    return sendEmail({
        to: vendor.business_email || vendor.email,
        subject: `New Order Alert - #${order.order_number}`,
        html
    });
};

const emailTemplates = {
    welcome: (name) => `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd;">
            <h2 style="color: #0d6efd;">Welcome to Antigravity Marketplace!</h2>
            <p>Hi ${name},</p>
            <p>Thank you for joining our multi-vendor platform. We're excited to have you on board!</p>
            <p>You can now log in to your account and start exploring or selling.</p>
            <br>
            <p style="margin-top: 20px;">Best regards,<br>The Multi-Vendor Team</p>
        </div>
    `,
    vendorApproval: (storeName, status) => `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd;">
            <h2 style="color: ${status === 'approved' ? '#198754' : '#dc3545'};">
                Vendor Application ${status.toUpperCase()}
            </h2>
            <p>Hi ${storeName},</p>
            <p>Your application to become a vendor on our platform has been <strong>${status}</strong>.</p>
            ${status === 'approved'
            ? '<p>You can now log in to your dashboard and start listing your products!</p>'
            : '<p>Unfortunately, we could not approve your application at this time. Please contact support for more information.</p>'}
            <br>
            <p style="margin-top: 20px;">Best regards,<br>The Multi-Vendor Team</p>
        </div>
    `
};

module.exports = {
    sendEmail,
    sendOrderConfirmation,
    sendVendorOrderAlert,
    emailTemplates
};