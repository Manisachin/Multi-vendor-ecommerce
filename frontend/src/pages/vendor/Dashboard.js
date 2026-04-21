import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Table, Badge } from 'react-bootstrap';
import { FiDollarSign, FiShoppingBag, FiUsers, FiPackage, FiTrendingUp, FiPlus, FiArrowRight, FiRefreshCw } from 'react-icons/fi';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import moment from 'moment';

import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const VendorDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [recentOrders, setRecentOrders] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [categoryStats, setCategoryStats] = useState([]);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

    const getImageUrl = (images) => {
        // ... previous implementation ...
        if (!images) return '';
        try {
            const parsed = typeof images === 'string' ? JSON.parse(images) : images;
            const img = Array.isArray(parsed) ? parsed[0] : parsed;
            if (!img) return '';
            if (img.startsWith('http')) return img;
            return `http://localhost:5000${img}`;
        } catch (e) {
            return '';
        }
    };

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const config = {
                headers: { Authorization: `Bearer ${token}` }
            };

            const [analyticsRes, ordersRes] = await Promise.all([
                axios.get('/api/analytics/vendor?period=month', config),
                axios.get('/api/orders/vendor/my-orders?limit=5', config)
            ]);

            setStats(analyticsRes.data.summary);
            setRecentOrders(ordersRes.data.orders || []);
            setTopProducts(analyticsRes.data.topProducts || []);
            setCategoryStats(analyticsRes.data.revenueByCategory || []);

            // Prepare Chart Data
            const revenueTrend = analyticsRes.data.revenueTrend || [];
            setChartData(revenueTrend.map(item => ({
                name: moment(item.date).format('MMM DD'),
                revenue: Number(item.revenue || 0),
                orders: item.order_count || 0
            })));

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3">Loading dashboard...</p>
            </Container>
        );
    }

    const {
        total_revenue = 0,
        total_orders = 0,
        total_customers = 0,
        total_items_sold = 0
    } = stats || {};

    // Pie Chart Data - Order Distribution by Category
    const categoryPieData = categoryStats.slice(0, 5).map(c => ({
        name: c.category_name,
        value: Number(c.revenue || 0)
    }));

    return (
        <Container fluid className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1">
                        Vendor Dashboard
                        <Button
                            variant="link"
                            className="ms-2 p-0 text-muted"
                            onClick={fetchDashboardData}
                            title="Refresh Data"
                        >
                            <FiRefreshCw size={20} />
                        </Button>
                    </h2>
                    <p className="text-muted">Welcome back! Here's what's happening today.</p>
                </div>
                <Button variant="primary" onClick={() => navigate('/vendor/products')}>
                    <FiPlus className="me-2" />
                    Add Product
                </Button>
            </div>

            <Row className="mb-4">
                <Col xl={3} lg={6} md={6} className="mb-4">
                    <Card className="border-0 shadow-sm">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-2">Total Revenue</h6>
                                    <h3 className="mb-0">₹{Number(total_revenue || 0).toLocaleString()}</h3>
                                    <small className="text-success">
                                        <FiTrendingUp className="me-1" />
                                        Monthly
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
                    <Card className="border-0 shadow-sm">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-2">Total Orders</h6>
                                    <h3 className="mb-0">{Number(total_orders || 0).toLocaleString()}</h3>
                                    <small className="text-success">
                                        <FiTrendingUp className="me-1" />
                                        Active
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
                    <Card className="border-0 shadow-sm">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-2">Customers</h6>
                                    <h3 className="mb-0">{Number(total_customers || 0).toLocaleString()}</h3>
                                    <small className="text-success">
                                        <FiTrendingUp className="me-1" />
                                        Unique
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
                    <Card className="border-0 shadow-sm">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-2">Items Sold</h6>
                                    <h3 className="mb-0">{Number(total_items_sold || 0).toLocaleString()}</h3>
                                    <small className="text-primary">
                                        <FiPackage className="me-1" />
                                        Total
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

            {/* Analytics Section with Charts */}
            <Row className="mb-4">
                <Col lg={8}>
                    <Card className="border-0 shadow-sm">
                        <Card.Body>
                            <Card.Title>Sales & Revenue Trends</Card.Title>
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <BarChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis yAxisId="left" />
                                        <YAxis yAxisId="right" orientation="right" />
                                        <Tooltip />
                                        <Legend />
                                        <Bar yAxisId="left" dataKey="revenue" fill="#0d6efd" name="Revenue (₹)" />
                                        <Bar yAxisId="right" dataKey="orders" fill="#198754" name="Orders" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={4}>
                    <Card className="border-0 shadow-sm">
                        <Card.Body>
                            <Card.Title>Order Distribution</Card.Title>
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <PieChart>
                                        <Pie
                                            data={categoryPieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {categoryPieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="mb-4">
                <Col xl={12}>
                    <Card className="border-0 shadow-sm">
                        <Card.Body>
                            <Card.Title>Revenue Line Graph</Card.Title>
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <LineChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="revenue" stroke="#0d6efd" activeDot={{ r: 8 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row>
                <Col lg={8}>
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <Card.Title className="mb-0">Recent Orders</Card.Title>
                                <Link to="/vendor/orders" className="text-decoration-none small">
                                    View All <FiArrowRight />
                                </Link>
                            </div>
                            {recentOrders.length > 0 ? (
                                <Table hover responsive>
                                    <thead>
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Customer</th>
                                            <th>Date</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentOrders.map(order => (
                                            <tr key={order.order_id}>
                                                <td><strong>#{order.order_number}</strong></td>
                                                <td>{order.customer_name}</td>
                                                <td>{moment(order.created_at).format('MMM DD, YYYY')}</td>
                                                <td>₹{Number(order.final_amount || 0).toLocaleString()}</td>
                                                <td>
                                                    <Badge bg={
                                                        order.order_status === 'delivered' ? 'success' :
                                                            order.order_status === 'pending' ? 'warning' :
                                                                order.order_status === 'cancelled' ? 'danger' : 'primary'
                                                    }>
                                                        {order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1)}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            ) : (
                                <div className="text-center py-5">
                                    <p className="text-muted">No orders found.</p>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={4}>
                    <Card className="border-0 shadow-sm h-100">
                        <Card.Body>
                            <Card.Title className="mb-4">Top Selling Products</Card.Title>
                            {topProducts.length > 0 ? (
                                <div className="mb-4">
                                    {topProducts.slice(0, 3).map(product => (
                                        <div key={product.product_id} className="d-flex align-items-center mb-3">
                                            <div className="bg-light rounded me-3" style={{ width: '48px', height: '48px', overflow: 'hidden', flexShrink: 0 }}>
                                                <img
                                                    src={getImageUrl(product.images)}
                                                    alt={product.name}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/48'; }}
                                                />
                                            </div>
                                            <div className="flex-grow-1 overflow-hidden">
                                                <div className="fw-bold text-truncate">{product.name}</div>
                                                <small className="text-muted">{product.total_sold} sold • ₹{product.price?.toLocaleString()}</small>
                                            </div>
                                            <div className="text-success fw-bold small">
                                                ₹{Number(product.revenue || 0).toLocaleString()}
                                            </div>
                                        </div>
                                    ))}
                                    <Link to="/vendor/analytics" className="text-decoration-none small d-block mt-2">
                                        View Full Report <FiArrowRight />
                                    </Link>
                                </div>
                            ) : (
                                <p className="text-muted small py-3">No sales data yet.</p>
                            )}
                            <hr className="my-4" />
                            <Card.Title>Quick Actions</Card.Title>
                            <div className="d-grid gap-2 mt-3">
                                <Button variant="outline-primary" onClick={() => navigate('/vendor/products')}>
                                    <FiPackage className="me-2" /> Manage Products
                                </Button>
                                <Button variant="outline-success" onClick={() => navigate('/vendor/analytics')}>
                                    <FiTrendingUp className="me-2" /> Detailed Analytics
                                </Button>
                                <Button variant="outline-info" onClick={() => navigate('/vendor/orders')}>
                                    <FiShoppingBag className="me-2" /> Manage Orders
                                </Button>
                            </div>
                            <hr className="my-4" />
                            <Card.Title className="mb-3">Store Performance</Card.Title>
                            <div className="mb-3">
                                <small className="text-muted d-block mb-1">Avg. Order Value</small>
                                <h5>₹{Number(stats?.avg_order_value || 0).toFixed(2)}</h5>
                            </div>
                            <div className="mb-3">
                                <small className="text-muted d-block mb-1">Success Rate</small>
                                {(() => {
                                    const delivered = stats?.orderStatus?.find(s => s.order_status === 'delivered')?.count || 0;
                                    const total = stats?.total_orders || 1;
                                    const rate = ((delivered / total) * 100).toFixed(1);
                                    return (
                                        <>
                                            <div className="progress mb-1" style={{ height: '6px' }}>
                                                <div className="progress-bar bg-success" style={{ width: `${rate}%` }}></div>
                                            </div>
                                            <div className="d-flex justify-content-between">
                                                <span>{rate}%</span>
                                                <small className="text-muted">Delivered</small>
                                            </div>
                                        </>
                                    );
                                })()}
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default VendorDashboard;
