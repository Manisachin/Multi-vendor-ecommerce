import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { FiInfo, FiPhone, FiFileText, FiBookOpen, FiShield, FiHelpCircle } from 'react-icons/fi';

export const AboutUs = () => (
    <Container className="py-5">
        <h1 className="mb-4 d-flex align-items-center"><FiInfo className="me-2 text-primary" /> About MultiVendor Platform</h1>
        <Row className="gy-4">
            <Col md={6}>
                <p className="lead">Welcome to India's most innovative multi-vendor marketplace.</p>
                <p>Founded in 2024, our platform was built with a vision to empower small and medium businesses by providing them with enterprise-grade e-commerce tools. We bridge the gap between talented vendors and customers looking for unique, high-quality products.</p>
                <p>Our decentralized marketplace model ensures that every vendor has the independence to run their store while benefiting from our unified logistics and secure payment infrastructure.</p>
            </Col>
            <Col md={6}>
                <Card className="border-0 shadow-sm h-100 bg-light">
                    <Card.Body>
                        <h4 className="fw-bold mb-3">Our Core Values</h4>
                        <ul className="list-unstyled">
                            <li className="mb-2"><strong>✓ Transparency:</strong> Honest pricing and clear commission structures.</li>
                            <li className="mb-2"><strong>✓ Reliability:</strong> 99.9% uptime and 24/7 technical support.</li>
                            <li className="mb-2"><strong>✓ Security:</strong> Advanced encryption for all transactions.</li>
                            <li className="mb-2"><strong>✓ Growth:</strong> Providing data-driven insights to help vendors scale.</li>
                        </ul>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    </Container>
);

export const ContactUs = () => (
    <Container className="py-5">
        <h1 className="mb-4 d-flex align-items-center"><FiPhone className="me-2 text-primary" /> Contact Support</h1>
        <Row className="gy-4">
            <Col md={4}>
                <Card className="text-center p-4 h-100 border-0 shadow-sm">
                    <FiPhone size={40} className="mx-auto text-primary mb-3" />
                    <h5>Call Us</h5>
                    <p className="text-muted">+91 98765 43210</p>
                    <p className="small">Mon-Sat, 9am - 6pm</p>
                </Card>
            </Col>
            <Col md={4}>
                <Card className="text-center p-4 h-100 border-0 shadow-sm">
                    <FiFileText size={40} className="mx-auto text-primary mb-3" />
                    <h5>Email Support</h5>
                    <p className="text-muted">support@multivendor.com</p>
                    <p className="small">Response within 24 hours</p>
                </Card>
            </Col>
            <Col md={4}>
                <Card className="text-center p-4 h-100 border-0 shadow-sm">
                    <FiHelpCircle size={40} className="mx-auto text-primary mb-3" />
                    <h5>Chat With Us</h5>
                    <p className="text-muted">Live Assistant Available</p>
                    <p className="small">Available 24/7 on WhatsApp</p>
                </Card>
            </Col>
        </Row>
    </Container>
);

export const TermsAndConditions = () => (
    <Container className="py-5">
        <h1 className="mb-4 d-flex align-items-center"><FiShield className="me-2 text-primary" /> Terms & Privacy Policies</h1>
        <Card className="border-0 shadow-sm p-4">
            <h3>1. Introduction</h3>
            <p>These terms and conditions govern your use of our MultiVendor platform. By using our website, you accept these terms in full.</p>

            <h3>2. User Accounts</h3>
            <p>Users must provide accurate information when registering. You are responsible for maintaining the confidentiality of your account credentials.</p>

            <h3>3. Vendor Obligations</h3>
            <p>Vendors are responsible for maintaining accurate product listings, inventory levels, and fulfilling orders within the specified timeframe (usually 48 hours).</p>

            <h3>4. Privacy Policy</h3>
            <p>We take your privacy seriously. We only collect necessary data to process your orders and improve your shopping experience. We never sell your personal data to third parties.</p>
        </Card>
    </Container>
);

export const VendorGuide = () => (
    <Container className="py-5">
        <h1 className="mb-4 d-flex align-items-center"><FiBookOpen className="me-2 text-primary" /> Vendor Knowledge Base</h1>
        <Row className="gy-4">
            <Col md={6}>
                <h3>Step 1: Registration</h3>
                <p>Fill out the vendor registration form. Our admin team will review your application within 2-3 business days.</p>

                <h3>Step 2: Listing Products</h3>
                <p>Once approved, login to your dashboard. Navigate to "Manage Products" and click "Add New Product". High-quality images are recommended.</p>

                <h3>Step 3: Managing Orders</h3>
                <p>When a customer places an order, you will receive an email notification. You can then print the shipping label from your dashboard.</p>
            </Col>
            <Col md={6}>
                <Card className="bg-primary text-white p-4">
                    <h5>Need Help Getting Started?</h5>
                    <p>Our dedicated vendor success team is here to help you set up your store and optimize your listings for maximum sales.</p>
                    <button className="btn btn-light mt-2">Schedule a Call</button>
                </Card>
            </Col>
        </Row>
    </Container>
);
