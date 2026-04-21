import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { FiSave, FiMail, FiLock, FiBell, FiGlobe } from 'react-icons/fi';

const AdminSettings = () => {
    const [activeTab, setActiveTab] = useState('general');
    const [settings, setSettings] = useState({
        siteName: 'MultiVendor Shop',
        siteEmail: 'admin@multivendor.com',
        currency: 'INR',
        commissionRate: 15,
        emailNotifications: true,
        smsNotifications: false,
        maintenanceMode: false
    });
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setSettings({
            ...settings,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleSave = () => {
        setMessage('Settings saved successfully!');
        setTimeout(() => setMessage(''), 3000);
    };

    return (
        <Container fluid className="py-4">
            <h2 className="mb-4">System Settings</h2>

            {message && (
                <Alert variant="success" className="mb-4">
                    {message}
                </Alert>
            )}

            <Row>
                <Col lg={3}>
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Body className="p-0">
                            <div className="list-group list-group-flush">
                                <button
                                    className={`list-group-item list-group-item-action border-0 ${activeTab === 'general' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('general')}
                                >
                                    <FiGlobe className="me-2" />
                                    General Settings
                                </button>
                                <button
                                    className={`list-group-item list-group-item-action border-0 ${activeTab === 'email' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('email')}
                                >
                                    <FiMail className="me-2" />
                                    Email Settings
                                </button>
                                <button
                                    className={`list-group-item list-group-item-action border-0 ${activeTab === 'notifications' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('notifications')}
                                >
                                    <FiBell className="me-2" />
                                    Notifications
                                </button>
                                <button
                                    className={`list-group-item list-group-item-action border-0 ${activeTab === 'security' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('security')}
                                >
                                    <FiLock className="me-2" />
                                    Security
                                </button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={9}>
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Body>
                            {activeTab === 'general' && (
                                <div>
                                    <h5 className="mb-4">General Settings</h5>
                                    <Form>
                                        <Row className="mb-3">
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Site Name</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        name="siteName"
                                                        value={settings.siteName}
                                                        onChange={handleChange}
                                                    />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Admin Email</Form.Label>
                                                    <Form.Control
                                                        type="email"
                                                        name="siteEmail"
                                                        value={settings.siteEmail}
                                                        onChange={handleChange}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Row className="mb-3">
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Default Currency</Form.Label>
                                                    <Form.Select
                                                        name="currency"
                                                        value={settings.currency}
                                                        onChange={handleChange}
                                                    >
                                                        <option value="INR">Indian Rupee (₹)</option>
                                                        <option value="USD">US Dollar ($)</option>
                                                        <option value="EUR">Euro (€)</option>
                                                    </Form.Select>
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Commission Rate (%)</Form.Label>
                                                    <Form.Control
                                                        type="number"
                                                        name="commissionRate"
                                                        value={settings.commissionRate}
                                                        onChange={handleChange}
                                                        min="0"
                                                        max="50"
                                                    />
                                                    <Form.Text className="text-muted">
                                                        Platform commission on each sale
                                                    </Form.Text>
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Form.Check
                                            type="switch"
                                            id="maintenanceMode"
                                            label="Maintenance Mode"
                                            name="maintenanceMode"
                                            checked={settings.maintenanceMode}
                                            onChange={handleChange}
                                            className="mb-4"
                                        />
                                    </Form>
                                </div>
                            )}

                            {activeTab === 'email' && (
                                <div>
                                    <h5 className="mb-4">Email Settings</h5>
                                    <Form>
                                        <Form.Group className="mb-3">
                                            <Form.Label>SMTP Host</Form.Label>
                                            <Form.Control type="text" defaultValue="smtp.gmail.com" />
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>SMTP Port</Form.Label>
                                            <Form.Control type="number" defaultValue="587" />
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>SMTP Username</Form.Label>
                                            <Form.Control type="email" />
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>SMTP Password</Form.Label>
                                            <Form.Control type="password" />
                                        </Form.Group>
                                    </Form>
                                </div>
                            )}

                            {activeTab === 'notifications' && (
                                <div>
                                    <h5 className="mb-4">Notification Settings</h5>
                                    <Form>
                                        <Form.Check
                                            type="switch"
                                            id="emailNotifications"
                                            label="Email Notifications"
                                            name="emailNotifications"
                                            checked={settings.emailNotifications}
                                            onChange={handleChange}
                                            className="mb-3"
                                        />
                                        <Form.Check
                                            type="switch"
                                            id="smsNotifications"
                                            label="SMS Notifications"
                                            name="smsNotifications"
                                            checked={settings.smsNotifications}
                                            onChange={handleChange}
                                            className="mb-3"
                                        />
                                        <Form.Text className="text-muted">
                                            Receive notifications for important system events
                                        </Form.Text>
                                    </Form>
                                </div>
                            )}

                            {activeTab === 'security' && (
                                <div>
                                    <h5 className="mb-4">Security Settings</h5>
                                    <Form>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Session Timeout (minutes)</Form.Label>
                                            <Form.Control type="number" defaultValue="30" min="5" max="120" />
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Max Login Attempts</Form.Label>
                                            <Form.Control type="number" defaultValue="5" min="1" max="10" />
                                        </Form.Group>
                                        <Form.Check
                                            type="switch"
                                            id="twoFactor"
                                            label="Enable Two-Factor Authentication"
                                            className="mb-3"
                                        />
                                        <Form.Check
                                            type="switch"
                                            id="passwordPolicy"
                                            label="Strong Password Policy"
                                            defaultChecked
                                            className="mb-3"
                                        />
                                    </Form>
                                </div>
                            )}

                            <div className="border-top pt-4 mt-4">
                                <Button variant="primary" onClick={handleSave}>
                                    <FiSave className="me-2" />
                                    Save Settings
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default AdminSettings;