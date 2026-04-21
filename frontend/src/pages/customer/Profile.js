import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner } from 'react-bootstrap';
import { FiUser, FiMail, FiPhone, FiMapPin, FiSave } from 'react-icons/fi';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import moment from 'moment';

const CustomerProfile = () => {
    const { user, login } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        pincode: ''
    });
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setFetching(true);
                const [userRes, analyticsRes] = await Promise.all([
                    axios.get('/api/auth/me'),
                    axios.get('/api/analytics/customer')
                ]);

                const userData = userRes.data.user;
                setFormData({
                    name: userData.name || '',
                    email: userData.email || '',
                    phone: userData.phone || '',
                    address: userData.address || '',
                    city: userData.city || '',
                    state: userData.state || '',
                    pincode: userData.pincode || ''
                });
                setStats(analyticsRes.data.summary);
            } catch (error) {
                console.error('Failed to fetch profile:', error);
                toast.error('Failed to load profile data');
            } finally {
                setFetching(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const response = await axios.put('/api/auth/update-profile', formData);
            toast.success('Profile updated successfully!');

            // Update user in context
            if (response.data.user) {
                login(response.data.user, localStorage.getItem('token'));
            }
        } catch (error) {
            console.error('Update profile error:', error);
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" />
                <p className="mt-3">Loading your profile...</p>
            </Container>
        );
    }

    return (
        <Container className="py-4">
            <h2 className="mb-4">My Profile</h2>

            <Row>
                <Col lg={8}>
                    <Card className="shadow-sm border-0 mb-4">
                        <Card.Body>
                            <Card.Title>Personal Information</Card.Title>
                            <Form onSubmit={handleSubmit}>
                                <Row className="mb-3">
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label>
                                                <FiUser className="me-1" />
                                                Full Name
                                            </Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label>
                                                <FiMail className="me-1" />
                                                Email Address
                                            </Form.Label>
                                            <Form.Control
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                                disabled
                                            />
                                            <Form.Text className="text-muted">
                                                Email cannot be changed
                                            </Form.Text>
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Row className="mb-3">
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label>
                                                <FiPhone className="me-1" />
                                                Phone Number
                                            </Form.Label>
                                            <Form.Control
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label>
                                                <FiMapPin className="me-1" />
                                                Pincode
                                            </Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="pincode"
                                                value={formData.pincode}
                                                onChange={handleChange}
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Form.Group className="mb-3">
                                    <Form.Label>Address</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                    />
                                </Form.Group>

                                <Row className="mb-3">
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label>City</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="city"
                                                value={formData.city}
                                                onChange={handleChange}
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label>State</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="state"
                                                value={formData.state}
                                                onChange={handleChange}
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Button
                                    variant="primary"
                                    type="submit"
                                    disabled={loading}
                                >
                                    <FiSave className="me-2" />
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={4}>
                    <Card className="shadow-sm border-0 mb-4">
                        <Card.Body>
                            <Card.Title>Account Security</Card.Title>
                            <Button variant="outline-primary" className="w-100 mb-2">
                                Change Password (Mock)
                            </Button>
                            <Button variant="outline-warning" className="w-100">
                                Two-Factor Authentication (Mock)
                            </Button>
                        </Card.Body>
                    </Card>

                    <Card className="shadow-sm border-0">
                        <Card.Body>
                            <Card.Title>Account Status</Card.Title>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Member Since:</span>
                                <strong>{moment(user?.created_at).format('MMM YYYY')}</strong>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Total Orders:</span>
                                <strong>{stats?.total_orders || 0}</strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>Account Verified:</span>
                                <strong className={user?.is_active ? "text-success" : "text-danger"}>
                                    {user?.is_active ? 'Yes' : 'No'}
                                </strong>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default CustomerProfile;