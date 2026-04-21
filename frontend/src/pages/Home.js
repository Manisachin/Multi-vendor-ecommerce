import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { FiShoppingBag, FiTrendingUp, FiShield, FiUsers } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const navigate = useNavigate();
  const [stats, setStats] = React.useState({
    activeVendors: '0+',
    activeProducts: '0+',
    happyCustomers: '0+',
    totalSales: '₹0'
  });

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('/api/analytics/public');
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch public stats:', error);
      }
    };
    fetchStats();
  }, []);

  return (
    <Container>
      {/* Hero Section */}
      <Row className="py-5 text-center">
        <Col>
          <h1 className="display-4 fw-bold mb-3">
            Welcome to MultiVendor E-Commerce
          </h1>
          <p className="lead text-muted mb-4">
            Your one-stop marketplace connecting customers with multiple vendors.
            Shop from thousands of products or start your own vendor store.
          </p>
          <div className="d-flex gap-3 justify-content-center">
            <Button variant="primary" size="lg" onClick={() => navigate('/products')}>Start Shopping</Button>
            <Button variant="outline-primary" size="lg" onClick={() => navigate('/register?role=vendor')}>Become a Vendor</Button>
          </div>
        </Col>
      </Row>

      {/* Features Section */}
      <Row className="py-5">
        <Col md={3} className="mb-4">
          <Card className="text-center border-0 shadow-sm h-100">
            <Card.Body>
              <div className="bg-primary bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                <FiShoppingBag size={32} className="text-primary" />
              </div>
              <Card.Title>Multiple Vendors</Card.Title>
              <Card.Text>
                Shop from hundreds of independent vendors in one place.
                Get the best products at competitive prices.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-4">
          <Card className="text-center border-0 shadow-sm h-100">
            <Card.Body>
              <div className="bg-success bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                <FiTrendingUp size={32} className="text-success" />
              </div>
              <Card.Title>Advanced Analytics</Card.Title>
              <Card.Text>
                Vendors get detailed analytics and insights to grow their business.
                Track sales, revenue, and customer behavior.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-4">
          <Card className="text-center border-0 shadow-sm h-100">
            <Card.Body>
              <div className="bg-warning bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                <FiShield size={32} className="text-warning" />
              </div>
              <Card.Title>Secure Payments</Card.Title>
              <Card.Text>
                100% secure payment processing with multiple payment options.
                Your transactions are always protected.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-4">
          <Card className="text-center border-0 shadow-sm h-100">
            <Card.Body>
              <div className="bg-info bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                <FiUsers size={32} className="text-info" />
              </div>
              <Card.Title>Easy Management</Card.Title>
              <Card.Text>
                Simple dashboard for vendors to manage products, orders, and inventory.
                User-friendly interface for everyone.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Stats Section */}
      <Row className="py-5 bg-light rounded-3 mb-4">
        <Col md={3} className="text-center">
          <h2 className="fw-bold text-primary">{stats.activeVendors}</h2>
          <p className="text-muted">Active Vendors</p>
        </Col>
        <Col md={3} className="text-center">
          <h2 className="fw-bold text-primary">{stats.activeProducts}</h2>
          <p className="text-muted">Products</p>
        </Col>
        <Col md={3} className="text-center">
          <h2 className="fw-bold text-primary">{stats.happyCustomers}</h2>
          <p className="text-muted">Happy Customers</p>
        </Col>
        <Col md={3} className="text-center">
          <h2 className="fw-bold text-primary">{stats.totalSales}</h2>
          <p className="text-muted">Total Sales</p>
        </Col>
      </Row>
    </Container>
  );
};

export default Home;