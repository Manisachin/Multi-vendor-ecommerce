import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import {
    FiFacebook, FiTwitter, FiInstagram, FiLinkedin,
    FiMail, FiPhone, FiShield, FiPackage, FiCheckCircle
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-dark text-light mt-5 pt-5 pb-4">
            <Container>
                <Row className="mb-5">
                    <Col lg={4} md={12} className="mb-4 mb-lg-0">
                        <h4 className="fw-bold text-white mb-4">MultiVendor E-Commerce</h4>
                        <p className="text-secondary pe-lg-5 mb-4">
                            We provide a robust platform for both customers and vendors.
                            Our mission is to create a seamless shopping experience with
                            unmatched variety and security.
                        </p>
                        <div className="d-flex gap-3">
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon"><FiFacebook /></a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon"><FiTwitter /></a>
                            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon"><FiInstagram /></a>
                            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-icon"><FiLinkedin /></a>
                        </div>
                    </Col>

                    <Col lg={2} md={4} className="mb-4 mb-md-0">
                        <h6 className="footer-section-title text-white fw-bold mb-3">Shop Now</h6>
                        <ul className="list-unstyled">
                            <li><Link to="/products" className="footer-link text-secondary text-decoration-none d-block mb-2">All Products</Link></li>
                            <li><Link to="/categories" className="footer-link text-secondary text-decoration-none d-block mb-2">Categories</Link></li>
                            <li><Link to="/featured" className="footer-link text-secondary text-decoration-none d-block mb-2">Featured Items</Link></li>
                            <li><Link to="/new-arrivals" className="footer-link text-secondary text-decoration-none d-block mb-2">New Arrivals</Link></li>
                        </ul>
                    </Col>

                    <Col lg={3} md={4} className="mb-4 mb-md-0">
                        <h6 className="footer-section-title text-white fw-bold mb-3">Company</h6>
                        <ul className="list-unstyled">
                            <li><Link to="/about" className="footer-link text-secondary text-decoration-none d-block mb-2">About Us</Link></li>
                            <li><Link to="/contact" className="footer-link text-secondary text-decoration-none d-block mb-2">Contact Us</Link></li>
                            <li><Link to="/register?role=vendor" className="footer-link text-secondary text-decoration-none d-block mb-2">Join as Vendor</Link></li>
                            <li><Link to="/terms" className="footer-link text-secondary text-decoration-none d-block mb-2">Terms & Policies</Link></li>
                        </ul>
                    </Col>

                    <Col lg={3} md={4}>
                        <h6 className="footer-section-title text-white fw-bold mb-3">Support</h6>
                        <ul className="list-unstyled mb-4">
                            <li><Link to="/vendor/guide" className="footer-link text-secondary text-decoration-none d-block mb-2">Seller Guide</Link></li>
                            <li><Link to="/vendor/login" className="footer-link text-secondary text-decoration-none d-block mb-2">Vendor Login</Link></li>
                            <li><Link to="/customer/profile" className="footer-link text-secondary text-decoration-none d-block mb-2">My Account</Link></li>
                        </ul>

                        <div className="mb-3 d-flex align-items-center gap-2">
                            <FiPhone className="text-primary" size={18} />
                            <span className="text-secondary small">+91 98765 43210</span>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                            <FiMail className="text-primary" size={18} />
                            <span className="text-secondary small">support@multivendor.com</span>
                        </div>
                    </Col>
                </Row>

                <hr className="border-secondary mb-4" />

                <Row className="align-items-center">
                    <Col md={6} className="text-center text-md-start mb-3 mb-md-0">
                        <p className="mb-0 text-secondary small">
                            &copy; {new Date().getFullYear()} MultiVendor Platform. Global E-Commerce Solutions.
                        </p>
                    </Col>
                    <Col md={6} className="text-center text-md-end">
                        <div className="d-flex justify-content-center justify-content-md-end gap-3 small">
                            <div className="d-flex align-items-center gap-1 text-secondary">
                                <FiShield className="text-success" /> <span>Secure</span>
                            </div>
                            <div className="d-flex align-items-center gap-1 text-secondary">
                                <FiCheckCircle className="text-success" /> <span>Verified</span>
                            </div>
                            <div className="d-flex align-items-center gap-1 text-secondary">
                                <FiPackage className="text-success" /> <span>Real-time</span>
                            </div>
                        </div>
                    </Col>
                </Row>
            </Container>

            <style dangerouslySetInnerHTML={{
                __html: `
                .footer-link:hover {
                    color: #4361ee !important;
                    padding-left: 5px;
                    transition: all 0.2s ease;
                }
                .social-icon {
                    width: 36px;
                    height: 36px;
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #adb5bd;
                    transition: all 0.3s ease;
                    text-decoration: none;
                }
                .social-icon:hover {
                    background: #4361ee;
                    color: white;
                    transform: translateY(-3px);
                }
            `}} />
        </footer>
    );
};

export default Footer;