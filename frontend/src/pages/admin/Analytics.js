import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Dropdown,
  Spinner,
  Badge,
  ProgressBar,
  Button
} from 'react-bootstrap';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Line, PieChart, Pie, Cell, AreaChart, Area, ComposedChart
} from 'recharts';
import {
  FiUsers,
  FiShoppingBag,
  FiDollarSign,
  FiPackage,
  FiStar,
  FiRefreshCw
} from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import moment from 'moment';

const AdminAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');
  const [analyticsData, setAnalyticsData] = useState(null);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/analytics/admin?period=${period}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalyticsData(response.data);
    } catch (error) {
      toast.error('Failed to fetch analytics');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" />
        <p className="mt-3">Loading platform analytics...</p>
      </Container>
    );
  }

  if (!analyticsData) return null;

  const {
    platformOverview,
    vendorPerformance,
    salesByCategory,
    revenueTrend,
    userRegistrationTrend,
    orderStatusDistribution,
    geographicDistribution,
    topProductsPlatform
  } = analyticsData;

  // Prepare data for charts
  const vendorChartData = vendorPerformance.map(vendor => ({
    name: vendor.store_name,
    revenue: vendor.total_revenue || 0,
    orders: vendor.total_orders || 0
  }));

  const categoryChartData = salesByCategory.map(cat => ({
    name: cat.category_name,
    revenue: cat.revenue || 0,
    vendors: cat.vendor_count || 0
  }));

  const revenueChartData = revenueTrend.map(item => ({
    date: moment(item.date).format('MMM DD'),
    revenue: item.revenue,
    orders: item.order_count
  }));

  const userRegData = userRegistrationTrend.map(item => ({
    date: moment(item.date).format('MMM DD'),
    customers: item.customer_count,
    vendors: item.vendor_count,
    total: item.total_users
  }));

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1">
                Platform Analytics
                <Button
                  variant="link"
                  className="ms-2 p-0 text-muted"
                  onClick={fetchAnalytics}
                  title="Refresh Data"
                >
                  <FiRefreshCw size={20} />
                </Button>
              </h2>
              <p className="text-muted mb-0">
                Comprehensive overview of platform performance
              </p>
            </div>
            <Dropdown>
              <Dropdown.Toggle variant="outline-primary">
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => setPeriod('week')}>Last Week</Dropdown.Item>
                <Dropdown.Item onClick={() => setPeriod('month')}>Last Month</Dropdown.Item>
                <Dropdown.Item onClick={() => setPeriod('quarter')}>Last Quarter</Dropdown.Item>
                <Dropdown.Item onClick={() => setPeriod('year')}>Last Year</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </Col>
      </Row>

      <Row className="mb-4">
        {[
          {
            title: 'Total Revenue',
            value: `₹${Number(platformOverview.total_revenue || 0).toLocaleString()}`,
            icon: <FiDollarSign size={24} />,
            color: 'primary'
          },
          {
            title: 'Total Orders',
            value: Number(platformOverview.total_orders || 0).toLocaleString(),
            icon: <FiShoppingBag size={24} />,
            color: 'success'
          },
          {
            title: 'Active Customers',
            value: Number(platformOverview.total_customers || 0).toLocaleString(),
            icon: <FiUsers size={24} />,
            color: 'info'
          },
          {
            title: 'Active Vendors',
            value: Number(platformOverview.active_vendors || 0).toLocaleString(),
            icon: <FiPackage size={24} />,
            color: 'warning'
          }
        ].map((card, idx) => (
          <Col md={3} sm={6} key={idx}>
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-2">{card.title}</h6>
                    <h3 className="mb-1">{card.value}</h3>
                  </div>
                  <div className={`bg-${card.color} bg-opacity-10 p-3 rounded`}>
                    <div className={`text-${card.color}`}>{card.icon}</div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="mb-4">
        <Col lg={8}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <Card.Title>Revenue Trend</Card.Title>
              <div style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={revenueChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="revenue" fill="#8884d8" name="Revenue (₹)" />
                    <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#ff7300" name="Orders" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <Card.Title>User Registration Trend</Card.Title>
              <div style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={userRegData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="customers" stackId="1" stroke="#8884d8" fill="#8884d8" />
                    <Area type="monotone" dataKey="vendors" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col lg={6}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <Card.Title>Top Performing Vendors</Card.Title>
              <div style={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={vendorChartData.slice(0, 8)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="name" width={100} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="revenue" fill="#8884d8" name="Revenue (₹)" />
                    <Bar dataKey="orders" fill="#82ca9d" name="Orders" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <Card.Title>Revenue by Category</Card.Title>
              <div style={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="revenue"
                    >
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col lg={6}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <Card.Title>Top Products</Card.Title>
              <Table hover responsive size="sm">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Vendor</th>
                    <th>Revenue</th>
                    <th>Sold</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {topProductsPlatform.slice(0, 6).map((product, idx) => (
                    <tr key={idx}>
                      <td>
                        <div className="d-flex align-items-center">
                          <Badge bg="light" text="dark" className="me-2">{idx + 1}</Badge>
                          <div>
                            <strong className="d-block">{product.name}</strong>
                            <small className="text-muted">{product.category_name}</small>
                          </div>
                        </div>
                      </td>
                      <td>{product.store_name}</td>
                      <td>
                        <strong>₹{Number(product.revenue || 0).toFixed(2)}</strong>
                      </td>
                      <td>
                        <Badge bg="primary">{product.total_sold || 0}</Badge>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FiStar className="text-warning me-1" />
                          <span>{Number(product.avg_rating || 0).toFixed(1)}</span>
                          <small className="text-muted ms-1">({product.review_count})</small>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <Card.Title>Order Status Distribution</Card.Title>
              <Table hover responsive size="sm">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Count</th>
                    <th>Revenue</th>
                    <th>Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {orderStatusDistribution.map((status, idx) => {
                    const totalOrders = orderStatusDistribution.reduce((sum, s) => sum + (s.count || 0), 0);
                    const percentage = totalOrders > 0 ? ((status.count || 0) / totalOrders) * 100 : 0;

                    return (
                      <tr key={idx}>
                        <td>
                          <Badge
                            bg={
                              status.order_status === 'delivered' ? 'success' :
                                status.order_status === 'shipped' ? 'info' :
                                  status.order_status === 'processing' ? 'primary' :
                                    status.order_status === 'pending' ? 'warning' : 'secondary'
                            }
                          >
                            {status.order_status}
                          </Badge>
                        </td>
                        <td>{status.count || 0}</td>
                        <td>₹{Number(status.revenue || 0).toFixed(2)}</td>
                        <td>
                          <div className="d-flex align-items-center">
                            <ProgressBar
                              now={percentage}
                              style={{ flex: 1, height: 6 }}
                              variant={
                                status.order_status === 'delivered' ? 'success' :
                                  status.order_status === 'shipped' ? 'info' :
                                    status.order_status === 'processing' ? 'primary' :
                                      status.order_status === 'pending' ? 'warning' : 'secondary'
                              }
                            />
                            <span className="ms-2">{Number(percentage).toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <Card.Title>Geographic Performance</Card.Title>
              <Table hover responsive>
                <thead>
                  <tr>
                    <th>State</th>
                    <th>Customers</th>
                    <th>Orders</th>
                    <th>Revenue</th>
                    <th>Avg. Order Value</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {geographicDistribution.map((geo, idx) => {
                    const totalRevenue = geographicDistribution.reduce((sum, g) => sum + (g.revenue || 0), 0);
                    const share = totalRevenue > 0 ? ((geo.revenue || 0) / totalRevenue) * 100 : 0;

                    return (
                      <tr key={idx}>
                        <td>
                          <strong>{geo.state || 'Unknown'}</strong>
                        </td>
                        <td>{geo.customer_count || 0}</td>
                        <td>{geo.order_count || 0}</td>
                        <td>
                          <strong>₹{Number(geo.revenue || 0).toFixed(2)}</strong>
                        </td>
                        <td>₹{Number((geo.revenue || 0) / (geo.order_count || 1)).toFixed(2)}</td>
                        <td>
                          <div className="d-flex align-items-center">
                            <ProgressBar
                              now={share}
                              style={{ flex: 1, height: 8 }}
                              variant="success"
                            />
                            <span className="ms-2">{Number(share).toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminAnalytics;