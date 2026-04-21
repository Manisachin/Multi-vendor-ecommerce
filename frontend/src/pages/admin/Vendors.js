import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Form, InputGroup, Spinner } from 'react-bootstrap';
import { FiSearch, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';

import { useLocation } from 'react-router-dom';

const AdminVendors = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const initialStatus = queryParams.get('status');

    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState(initialStatus ? initialStatus.charAt(0).toUpperCase() + initialStatus.slice(1) : 'All');
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchVendors();
    }, []);

    const fetchVendors = async () => {
        try {
            const response = await axios.get('/api/admin/vendors');
            setVendors(response.data.vendors);
        } catch (error) {
            console.error('Error fetching vendors:', error);
            toast.error('Failed to load vendors');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (vendorId, status) => {
        try {
            await axios.put(`/api/admin/vendors/${vendorId}/status`, { status });
            toast.success(`Vendor ${status} successfully`);
            fetchVendors();
        } catch (error) {
            console.error(`Error updating vendor to ${status}:`, error);
            toast.error('Failed to update status');
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'approved': return 'success';
            case 'pending': return 'warning';
            case 'rejected': return 'danger';
            case 'suspended': return 'secondary';
            default: return 'light';
        }
    };

    const filteredVendors = vendors.filter(v => {
        const matchesStatus = filterStatus === 'All' || v.status === filterStatus.toLowerCase();
        const matchesSearch = v.store_name?.toLowerCase().includes(search.toLowerCase()) ||
            v.email?.toLowerCase().includes(search.toLowerCase()) ||
            v.owner_name?.toLowerCase().includes(search.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <Container fluid className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Manage Vendors</h2>
                <Button variant="outline-primary" onClick={fetchVendors}>
                    Refresh List
                </Button>
            </div>

            {/* Filters */}
            <Card className="border-0 shadow-sm mb-4">
                <Card.Body>
                    <Row>
                        <Col md={5}>
                            <InputGroup>
                                <InputGroup.Text>
                                    <FiSearch />
                                </InputGroup.Text>
                                <Form.Control
                                    placeholder="Search vendors..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </InputGroup>
                        </Col>
                        <Col md={4}>
                            <Form.Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                                <option>All</option>
                                <option>Approved</option>
                                <option>Pending</option>
                                <option>Rejected</option>
                                <option>Suspended</option>
                            </Form.Select>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* Vendors Table */}
            <Card className="border-0 shadow-sm">
                <Card.Body>
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" />
                        </div>
                    ) : (
                        <Table hover responsive>
                            <thead>
                                <tr>
                                    <th>Store Name</th>
                                    <th>Owner</th>
                                    <th>Email</th>
                                    <th>Products</th>
                                    <th>Orders</th>
                                    <th>Joined</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredVendors.length > 0 ? (
                                    filteredVendors.map((vendor) => (
                                        <tr key={vendor.vendor_id}>
                                            <td><strong>{vendor.store_name}</strong></td>
                                            <td>{vendor.owner_name}</td>
                                            <td>{vendor.email}</td>
                                            <td>{vendor.product_count}</td>
                                            <td>{vendor.order_count}</td>
                                            <td>{new Date(vendor.created_at).toLocaleDateString()}</td>
                                            <td>
                                                <Badge bg={getStatusBadge(vendor.status)}>
                                                    {vendor.status.toUpperCase()}
                                                </Badge>
                                            </td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    {vendor.status === 'pending' && (
                                                        <>
                                                            <Button
                                                                variant="outline-success"
                                                                size="sm"
                                                                title="Approve"
                                                                onClick={() => handleStatusUpdate(vendor.vendor_id, 'approved')}
                                                            >
                                                                <FiCheckCircle />
                                                            </Button>
                                                            <Button
                                                                variant="outline-danger"
                                                                size="sm"
                                                                title="Reject"
                                                                onClick={() => handleStatusUpdate(vendor.vendor_id, 'rejected')}
                                                            >
                                                                <FiXCircle />
                                                            </Button>
                                                        </>
                                                    )}
                                                    {vendor.status === 'approved' && (
                                                        <Button
                                                            variant="outline-secondary"
                                                            size="sm"
                                                            title="Suspend"
                                                            onClick={() => handleStatusUpdate(vendor.vendor_id, 'suspended')}
                                                        >
                                                            <FiXCircle />
                                                        </Button>
                                                    )}
                                                    {vendor.status === 'suspended' && (
                                                        <Button
                                                            variant="outline-success"
                                                            size="sm"
                                                            title="Re-activate"
                                                            onClick={() => handleStatusUpdate(vendor.vendor_id, 'approved')}
                                                        >
                                                            <FiCheckCircle />
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="text-center py-4">
                                            No vendors found matching criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    )}
                </Card.Body>
            </Card>

            {/* Stats */}
            <Row className="mt-4">
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h3>{vendors.length}</h3>
                            <p className="text-muted mb-0">Total Vendors</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h3 className="text-success">
                                {vendors.filter(v => v.status === 'approved').length}
                            </h3>
                            <p className="text-muted mb-0">Approved</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm text-center">
                        <Card.Body>
                            <h3 className="text-warning">
                                {vendors.filter(v => v.status === 'pending').length}
                            </h3>
                            <p className="text-muted mb-0">Pending</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default AdminVendors;
