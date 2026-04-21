import React from 'react';
import { Container, Card, Row, Col, Button } from 'react-bootstrap';
import { FiBarChart2, FiDownload, FiArrowLeft } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const AdminReports = () => {
    const navigate = useNavigate();

    return (
        <Container fluid className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center">
                    <Button
                        variant="link"
                        onClick={() => navigate('/admin/dashboard')}
                        className="me-3 p-0 text-decoration-none"
                    >
                        <FiArrowLeft size={24} />
                    </Button>
                    <h2 className="mb-0">Reports & Insights</h2>
                </div>
                <Button variant="primary">
                    <FiDownload className="me-2" /> Export All Data
                </Button>
            </div>

            <Row className="mb-4">
                <Col md={8}>
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Body className="p-4">
                            <Card.Title className="mb-4">Monthly Performance Overview</Card.Title>
                            <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ height: '300px' }}>
                                <div className="text-center text-muted">
                                    <FiBarChart2 size={48} className="mb-3 d-block mx-auto opacity-25" />
                                    <p>Comprehensive Sales Performance Chart Will Appear Here</p>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="border-0 shadow-sm mb-4">
                        <Card.Body>
                            <Card.Title className="mb-4">Report Categories</Card.Title>
                            <div className="d-grid gap-2">
                                <Button variant="light" className="text-start">Sales Report</Button>
                                <Button variant="light" className="text-start">Vendor Performance</Button>
                                <Button variant="light" className="text-start">Customer Growth</Button>
                                <Button variant="light" className="text-start">Inventory Analysis</Button>
                            </div>
                        </Card.Body>
                    </Card>
                    <Card className="border-0 shadow-sm bg-primary text-white">
                        <Card.Body className="p-4">
                            <h5>Quick Insight</h5>
                            <p className="small mb-0 opacity-75">
                                Overall platform growth is up 15% this month compared to last.
                                Electronis category remains the top performer.
                            </p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default AdminReports;
