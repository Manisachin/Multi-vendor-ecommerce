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
  Tabs,
  Tab,
  Button
} from 'react-bootstrap';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import {
  FiTrendingUp,
  FiShoppingCart,
  FiDollarSign,
  FiUsers,
  FiStar,
  FiCalendar,
  FiDownload,
  FiRefreshCw
} from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import moment from 'moment';
import { getProductImageUrl } from '../../utils/imageHelper';

const VendorAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');
  const [analyticsData, setAnalyticsData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/analytics/vendor?period=${period}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalyticsData(response.data);
    } catch (error) {
      toast.error('Failed to fetch analytics data');
      console.error('Analytics error:', error);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const exportData = async (format = 'csv') => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/analytics/export?type=${format}&dataType=sales`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: format === 'csv' ? 'blob' : 'json'
      });

      if (format === 'csv') {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `sales_report_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        const dataStr = JSON.stringify(response.data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = window.URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `analytics_${Date.now()}.json`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      }

      toast.success('Data exported successfully');
    } catch (error) {
      toast.error('Failed to export data');
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading analytics data...</p>
      </Container>
    );
  }

  if (!analyticsData) {
    return (
      <Container className="py-5 text-center">
        <p>No analytics data available</p>
      </Container>
    );
  }

  const {
    summary,
    salesTrend,
    topProducts,
    revenueByCategory
  } = analyticsData;


  const salesChartData = (salesTrend && salesTrend.length > 0) ? salesTrend.map(item => ({
    date: moment(item.date).format('MMM DD'),
    revenue: item.revenue || 0,
    orders: item.order_count || 0,
    items: item.items_sold || 0
  })) : [];

  const categoryChartData = (revenueByCategory && revenueByCategory.length > 0) ? revenueByCategory.map(item => ({
    name: item.category_name,
    value: item.revenue || 0
  })) : [];

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1">
                Analytics Dashboard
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
                Period: {moment(analyticsData.dateRange.start).format('MMM DD')} - {moment(analyticsData.dateRange.end).format('MMM DD')}
              </p>
            </div>
            <div className="d-flex gap-2">
              <Dropdown>
                <Dropdown.Toggle variant="outline-primary">
                  <FiCalendar className="me-2" />
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => setPeriod('week')}>Last Week</Dropdown.Item>
                  <Dropdown.Item onClick={() => setPeriod('month')}>Last Month</Dropdown.Item>
                  <Dropdown.Item onClick={() => setPeriod('quarter')}>Last Quarter</Dropdown.Item>
                  <Dropdown.Item onClick={() => setPeriod('year')}>Last Year</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
              <Dropdown>
                <Dropdown.Toggle variant="outline-success">
                  <FiDownload className="me-2" />
                  Export
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => exportData('csv')}>Export as CSV</Dropdown.Item>
                  <Dropdown.Item onClick={() => exportData('json')}>Export as JSON</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </div>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={3} sm={6}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Total Revenue</h6>
                  <h3 className="mb-0">₹{summary.total_revenue?.toLocaleString() || '0'}</h3>
                  <small className="text-success">
                    <FiTrendingUp className="me-1" />
                    {((summary.total_revenue / 30) || 0).toFixed(1)}% daily
                  </small>
                </div>
                <div className="bg-primary bg-opacity-10 p-3 rounded">
                  <FiDollarSign size={24} className="text-primary" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Total Orders</h6>
                  <h3 className="mb-0">{summary.total_orders?.toLocaleString() || '0'}</h3>
                  <small className="text-success">
                    <FiTrendingUp className="me-1" />
                    {((summary.total_orders / 30) || 0).toFixed(1)}% daily
                  </small>
                </div>
                <div className="bg-success bg-opacity-10 p-3 rounded">
                  <FiShoppingCart size={24} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Customers</h6>
                  <h3 className="mb-0">{summary.total_customers?.toLocaleString() || '0'}</h3>
                  <small className="text-success">
                    <FiTrendingUp className="me-1" />
                    {((summary.total_customers / 30) || 0).toFixed(1)}% daily
                  </small>
                </div>
                <div className="bg-info bg-opacity-10 p-3 rounded">
                  <FiUsers size={24} className="text-info" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Avg. Order Value</h6>
                  <h3 className="mb-0">₹{Number(summary.avg_order_value || 0).toFixed(2)}</h3>
                  <small className="text-success">
                    <FiTrendingUp className="me-1" />
                    {((summary.avg_order_value / 30) || 0).toFixed(1)}% daily
                  </small>
                </div>
                <div className="bg-warning bg-opacity-10 p-3 rounded">
                  <FiStar size={24} className="text-warning" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
        <Tab eventKey="overview" title="Overview">
          <Row>
            <Col lg={8}>
              <Card className="shadow-sm border-0 mb-4">
                <Card.Body>
                  <Card.Title>Sales Trend</Card.Title>
                  <div style={{ height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={salesChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Area type="monotone" dataKey="revenue" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                        <Area type="monotone" dataKey="orders" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={4}>
              <Card className="shadow-sm border-0 mb-4">
                <Card.Body>
                  <Card.Title>Revenue by Category</Card.Title>
                  <div style={{ height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryChartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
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

          <Row>
            <Col>
              <Card className="shadow-sm border-0">
                <Card.Body>
                  <Card.Title>Top Selling Products</Card.Title>
                  <Table hover responsive>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Sold</th>
                        <th>Revenue</th>
                        <th>Stock</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topProducts.map((product, index) => (
                        <tr key={product.product_id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <span className="me-2">{index + 1}.</span>
                              <div className="bg-light rounded me-2" style={{ width: '40px', height: '40px', overflow: 'hidden' }}>
                                <img
                                  src={getProductImageUrl(product.images)}
                                  alt={product.name}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  onError={(e) => { e.target.src = 'https://via.placeholder.com/40'; }}
                                />
                              </div>
                              <div>
                                <strong>{product.name}</strong>
                                <div className="text-muted small">SKU: {product.sku || 'N/A'}</div>
                              </div>
                            </div>
                          </td>
                          <td>₹{Number(product.price || 0).toFixed(2)}</td>
                          <td>
                            <Badge bg="primary">{product.total_sold || 0}</Badge>
                          </td>
                          <td>
                            <strong>₹{Number(product.revenue || 0).toFixed(2)}</strong>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="progress flex-grow-1 me-2" style={{ height: 6 }}>
                                <div
                                  className="progress-bar"
                                  style={{
                                    width: `${Math.min(100, (product.stock_quantity / 100) * 100)}%`
                                  }}
                                />
                              </div>
                              <span>{product.stock_quantity}</span>
                            </div>
                          </td>
                          <td>
                            <Badge bg={product.stock_quantity > 10 ? 'success' : product.stock_quantity > 0 ? 'warning' : 'danger'}>
                              {product.stock_quantity > 10 ? 'In Stock' : product.stock_quantity > 0 ? 'Low Stock' : 'Out of Stock'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="inventory" title="Inventory Analysis">
          <Row>
            <Col>
              <Card className="shadow-sm border-0">
                <Card.Body>
                  <Card.Title>Inventory Status</Card.Title>
                  <p className="text-muted">Inventory analysis data will appear here</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>
      </Tabs>

      <Row className="mt-4">
        <Col>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <Card.Title>Performance Metrics</Card.Title>
              <Row>
                <Col md={3}>
                  <div className="text-center p-3">
                    <h1 className="text-primary">
                      {Number(summary.avg_order_value || 0).toFixed(2)}
                    </h1>
                    <p className="text-muted mb-0">Average Order Value</p>
                  </div>
                </Col>
                <Col md={3}>
                  <div className="text-center p-3">
                    <h1 className="text-success">
                      {Number(summary.total_items_sold / summary.total_orders || 0).toFixed(1)}
                    </h1>
                    <p className="text-muted mb-0">Items per Order</p>
                  </div>
                </Col>
                <Col md={3}>
                  <div className="text-center p-3">
                    <h1 className="text-info">
                      {summary.total_customers || 0}
                    </h1>
                    <p className="text-muted mb-0">Unique Customers</p>
                  </div>
                </Col>
                <Col md={3}>
                  <div className="text-center p-3">
                    <h1 className="text-warning">
                      {Number(summary.total_revenue / summary.total_customers || 0).toFixed(2)}
                    </h1>
                    <p className="text-muted mb-0">Revenue per Customer</p>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default VendorAnalytics;