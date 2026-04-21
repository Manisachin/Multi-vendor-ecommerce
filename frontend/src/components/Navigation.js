import React from 'react';
import { Navbar, Nav, Container, NavDropdown, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiUser, FiLogOut, FiBarChart2, FiHome, FiHeart } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navigation = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const { cartCount } = useCart();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <Navbar bg="dark" variant="dark" expand="lg" className="shadow">
            <Container>
                <Navbar.Brand as={Link} to="/">
                    <FiHome className="me-2" />
                    MultiVendor Shop
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        <Nav.Link as={Link} to="/products">Products</Nav.Link>

                        {isAuthenticated && user?.role === 'customer' && (
                            <>
                                <Nav.Link as={Link} to="/customer">Dashboard</Nav.Link>
                                <Nav.Link as={Link} to="/customer/orders">My Orders</Nav.Link>
                                <Nav.Link as={Link} to="/customer/wishlist">
                                    <FiHeart className="me-1" />
                                    Wishlist
                                </Nav.Link>
                            </>
                        )}

                        {isAuthenticated && user?.role === 'vendor' && (
                            <>
                                <Nav.Link as={Link} to="/vendor/dashboard">Vendor Dashboard</Nav.Link>
                                <Nav.Link as={Link} to="/vendor/products">My Products</Nav.Link>
                                <Nav.Link as={Link} to="/vendor/analytics">
                                    <FiBarChart2 className="me-1" />
                                    Analytics
                                </Nav.Link>
                            </>
                        )}

                        {isAuthenticated && user?.role === 'admin' && (
                            <>
                                <Nav.Link as={Link} to="/admin/dashboard">Admin Dashboard</Nav.Link>
                                <Nav.Link as={Link} to="/admin/vendors">Manage Vendors</Nav.Link>
                                <Nav.Link as={Link} to="/admin/analytics">
                                    <FiBarChart2 className="me-1" />
                                    Analytics
                                </Nav.Link>
                            </>
                        )}
                    </Nav>

                    <Nav>
                        {isAuthenticated ? (
                            <>
                                {user?.role === 'customer' && (
                                    <Nav.Link as={Link} to="/cart" className="position-relative">
                                        <FiShoppingCart size={20} />
                                        {cartCount > 0 && (
                                            <Badge
                                                pill
                                                bg="danger"
                                                className="position-absolute top-0 start-100 translate-middle"
                                                style={{ fontSize: '0.6rem' }}
                                            >
                                                {cartCount}
                                            </Badge>
                                        )}
                                    </Nav.Link>
                                )}

                                <NavDropdown
                                    title={
                                        <span>
                                            <FiUser className="me-1" />
                                            {user?.name || 'User'}
                                        </span>
                                    }
                                    align="end"
                                >
                                    <NavDropdown.Item as={Link} to={user?.role === 'customer' ? '/customer/profile' : `/${user?.role}/profile`}>
                                        <FiUser className="me-2" />
                                        Profile
                                    </NavDropdown.Item>
                                    <NavDropdown.Divider />
                                    <NavDropdown.Item onClick={handleLogout}>
                                        <FiLogOut className="me-2" />
                                        Logout
                                    </NavDropdown.Item>
                                </NavDropdown>
                            </>
                        ) : (
                            <>
                                <Nav.Link as={Link} to="/login">Login</Nav.Link>
                                <Nav.Link as={Link} to="/register">Register</Nav.Link>
                            </>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default Navigation;