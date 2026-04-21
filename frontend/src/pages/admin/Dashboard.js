import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Spinner } from 'react-bootstrap';
import { FiUsers, FiShoppingBag, FiDollarSign, FiPackage } from 'react-icons/fi';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import moment from 'moment';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [activities, setActivities] = useState([]);
    const [topVendors, setTopVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const [statsRes, activitiesRes] = await Promise.all([
                    axios.get('/api/admin/stats'),
                    axios.get('/api/admin/activities')
                ]);
                setStats(statsRes.data.stats);
                setActivities(activitiesRes.data.activities);
                setTopVendors(statsRes.data.topVendors || []);
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
                toast.error('Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
                <Spinner animation="border" variant="primary" />
            </div>
        );
    }

    const getActivityBadge = (type) => {
        switch (type) {
            case 'user_registration': return 'info';
            case 'vendor_application': return 'warning';
            case 'order_placed': return 'success';
            default: return 'secondary';
        }
    };

    const getActivityLabel = (type) => {
        return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    return (
        <Container fluid className="py-4">
            <h2 className="mb-4">Admin Dashboard</h2>

            <Row className="mb-4">
                <Col xl={3} lg={6} md={6} className="mb-4">
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-2">Total Revenue</h6>
                                    <h3 className="mb-0">₹{Number(stats?.total_revenue || 0).toLocaleString()}</h3>
                                    <small className="text-success">
                                        All Time
                                    </small>
                                </div>
                                <div className="bg-primary bg-opacity-10 p-3 rounded">
                                    <FiDollarSign size={24} className="text-primary" />
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col xl={3} lg={6} md={6} className="mb-4">
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-2">Total Orders</h6>
                                    <h3 className="mb-0">{stats?.total_orders || 0}</h3>
                                    <small className="text-success">
                                        {stats?.pending_orders} Pending
                                    </small>
                                </div>
                                <div className="bg-success bg-opacity-10 p-3 rounded">
                                    <FiShoppingBag size={24} className="text-success" />
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col xl={3} lg={6} md={6} className="mb-4">
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-2">Total Vendors</h6>
                                    <h3 className="mb-0">{stats?.total_vendors || 0}</h3>
                                    <small className="text-info">
                                        {stats?.pending_vendors} Pending
                                    </small>
                                </div>
                                <div className="bg-info bg-opacity-10 p-3 rounded">
                                    <FiUsers size={24} className="text-info" />
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col xl={3} lg={6} md={6} className="mb-4">
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-2">Total Products</h6>
                                    <h3 className="mb-0">{stats?.total_products || 0}</h3>
                                    <small className="text-warning">
                                        Live
                                    </small>
                                </div>
                                <div className="bg-warning bg-opacity-10 p-3 rounded">
                                    <FiPackage size={24} className="text-warning" />
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="mb-4">
                <Col lg={12}>
                    <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0">Top Performing Vendors</h5>
                        </Card.Header>
                        <Card.Body className="p-0">
                            <Table responsive hover className="mb-0">
                                <thead>
                                    <tr>
                                        <th className="ps-4">Store Name</th>
                                        <th>Orders</th>
                                        <th>Revenue</th>
                                        <th>Rating</th>
                                        <th className="pe-4">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topVendors.map((vendor) => (
                                        <tr key={vendor.vendor_id}>
                                            <td className="ps-4">
                                                <strong>{vendor.store_name}</strong>
                                            </td>
                                            <td>{vendor.total_orders}</td>
                                            <td>₹{Number(vendor.total_revenue).toLocaleString()}</td>
                                            <td>
                                                <Badge bg="warning" text="dark">
                                                    ★ {Number(vendor.rating).toFixed(1)}
                                                </Badge>
                                            </td>
                                            <td className="pe-4">
                                                <Button
                                                    variant="link"
                                                    size="sm"
                                                    className="p-0 text-decoration-none"
                                                    onClick={() => navigate('/admin/vendors')}
                                                >
                                                    View Details
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {topVendors.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="text-center py-3">No active vendors found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={8}>
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Body>
                            <Card.Title>Recent Activities</Card.Title>
                            <Table hover responsive size="sm">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Activity</th>
                                        <th>Details</th>
                                        <th>Type</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {activities.length > 0 ? activities.map((activity, idx) => (
                                        <tr key={idx}>
                                            <td>{moment(activity.date).format('MMM DD, HH:mm')}</td>
                                            <td>{getActivityLabel(activity.type)}</td>
                                            <td>{activity.name} {activity.email && `(${activity.email})`}</td>
                                            <td>
                                                <Badge bg={getActivityBadge(activity.type)}>{activity.type.split('_')[0]}</Badge>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="4" className="text-center py-3">No recent activities</td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={4}>
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Body>
                            <Card.Title>Quick Actions</Card.Title>
                            <div className="d-grid gap-2">
                                <Button variant="outline-primary" onClick={() => navigate('/admin/vendors')}>Manage Vendors</Button>
                                <Button variant="outline-success" onClick={() => navigate('/admin/analytics')}>View Analytics</Button>
                                <Button variant="outline-warning" onClick={() => navigate('/admin/vendors?status=pending')}>Pending Approvals</Button>
                                <Button variant="outline-info" onClick={() => navigate('/admin/settings')}>System Settings</Button>
                                <Button variant="outline-danger" onClick={() => navigate('/admin/reports')}>Reports</Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default AdminDashboard;
