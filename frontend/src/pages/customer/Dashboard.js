import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Table, Badge } from 'react-bootstrap';
import { FiShoppingBag, FiPackage, FiClock, FiUser, FiArrowRight } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';

const CustomerDashboard = () => {
    const [stats, setStats] = useState(null);
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('token');
                const config = {
                    headers: { Authorization: `Bearer ${token}` }
                };

                const [analyticsRes, ordersRes] = await Promise.all([
                    axios.get('/api/analytics/customer', config),
                    axios.get('/api/orders/customer/my-orders', config)
                ]);

                setStats(analyticsRes.data?.summary || {});
                setRecentOrders(Array.isArray(ordersRes.data?.orders) ? ordersRes.data.orders.slice(0, 5) : []);
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
                toast.error('Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const getStatusBadge = (status) => {
        const variants = {
            'pending': 'warning',
            'confirmed': 'info',
            'processing': 'primary',
            'shipped': 'info',
            'delivered': 'success',
            'cancelled': 'danger'
        };
        return <Badge bg={variants[status] || 'secondary'}>{status.toUpperCase()}</Badge>;
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" />
                <p className="mt-3">Loading your dashboard...</p>
            </Container>
        );
    }
    return (
        <Container className="py-4">
            <h2 className="mb-4">Customer Dashboard</h2>

            <Row className="mb-4">
                <Col md={3} sm={6} className="mb-3">
                    <Card className="text-center border-0 shadow-sm h-100">
                        <Card.Body>
                            <FiShoppingBag size={32} className="text-primary mb-3" />
                            <h3>{stats?.total_orders || 0}</h3>
                            <p className="text-muted mb-0">Total Orders</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3} sm={6} className="mb-3">
                    <Card className="text-center border-0 shadow-sm h-100">
                        <Card.Body>
                            <FiPackage size={32} className="text-success mb-3" />
                            <h3>{recentOrders.filter(o => o.order_status !== 'delivered' && o.order_status !== 'cancelled').length}</h3>
                            <p className="text-muted mb-0">Active Orders</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3} sm={6} className="mb-3">
                    <Card className="text-center border-0 shadow-sm h-100">
                        <Card.Body>
                            <FiClock size={32} className="text-warning mb-3" />
                            <h3>₹{(Number(stats?.total_spent) || 0).toLocaleString()}</h3>
                            <p className="text-muted mb-0">Total Spent</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3} sm={6} className="mb-3">
                    <Card className="text-center border-0 shadow-sm h-100">
                        <Card.Body>
                            <FiUser size={32} className="text-info mb-3" />
                            <h3>{(Number(stats?.avg_order_value) || 0).toFixed(0)}</h3>
                            <p className="text-muted mb-0">Avg Order Value</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row>
                <Col md={8}>
                    <Card className="shadow-sm border-0 mb-4">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <Card.Title className="mb-0">Recent Orders</Card.Title>
                                <Button variant="link" onClick={() => navigate('/customer/orders')}>
                                    View All <FiArrowRight />
                                </Button>
                            </div>

                            {recentOrders.length > 0 ? (
                                <Table hover responsive>
                                    <thead>
                                        <tr>
                                            <th>Order #</th>
                                            <th>Date</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentOrders.map(order => (
                                            <tr key={order.order_id}>
                                                <td>{order.order_number}</td>
                                                <td>{moment(order.created_at).format('DD MMM YYYY')}</td>
                                                <td>₹{Number(order.final_amount).toLocaleString()}</td>
                                                <td>{getStatusBadge(order.order_status)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            ) : (
                                <p className="text-muted">No orders yet. Start shopping!</p>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="shadow-sm border-0">
                        <Card.Body>
                            <Card.Title>Quick Actions</Card.Title>
                            <div className="d-grid gap-2">
                                <Button variant="outline-primary" onClick={() => navigate('/products')}>
                                    Continue Shopping
                                </Button>
                                <Button variant="outline-success" onClick={() => navigate('/customer/orders')}>
                                    Track Orders
                                </Button>
                                <Button variant="outline-info" onClick={() => navigate('/customer/profile')}>
                                    Update Profile
                                </Button>
                                <Button variant="outline-warning" onClick={() => navigate('/customer/wishlist')}>
                                    View Wishlist
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default CustomerDashboard;