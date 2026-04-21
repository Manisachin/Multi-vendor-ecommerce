import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Form, Modal, Spinner } from 'react-bootstrap';
import { FiEye, FiCheckCircle, FiRefreshCw } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import moment from 'moment';

const VendorOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderItems, setOrderItems] = useState([]);
    const [detailLoading, setDetailLoading] = useState(false);
    const [updateLoading, setUpdateLoading] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/orders/vendor/my-orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(response.data.orders || []);
        } catch (error) {
            console.error('Error fetching orders:', error);
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const fetchOrderDetails = async (orderId) => {
        try {
            setDetailLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get(`/api/orders/${orderId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSelectedOrder(response.data.order);
            setOrderItems(response.data.items || []);
            setShowDetailModal(true);
        } catch (error) {
            console.error('Error fetching order details:', error);
            toast.error('Failed to load order details');
        } finally {
            setDetailLoading(false);
        }
    };

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            setUpdateLoading(true);
            const token = localStorage.getItem('token');
            await axios.put(`/api/orders/${orderId}/status`,
                { order_status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success(`Order status updated to ${newStatus}`);
            fetchOrders();
            if (selectedOrder && selectedOrder.order_id === orderId) {
                fetchOrderDetails(orderId);
            }
        } catch (error) {
            console.error('Error updating status:', error);
            toast.error('Failed to update status');
        } finally {
            setUpdateLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const lowerStatus = status?.toLowerCase();
        switch (lowerStatus) {
            case 'pending': return <Badge bg="warning" text="dark">Pending</Badge>;
            case 'confirmed': return <Badge bg="info">Confirmed</Badge>;
            case 'processing': return <Badge bg="primary">Processing</Badge>;
            case 'shipped': return <Badge bg="info">Shipped</Badge>;
            case 'delivered': return <Badge bg="success">Delivered</Badge>;
            case 'cancelled': return <Badge bg="danger">Cancelled</Badge>;
            default: return <Badge bg="secondary">{status}</Badge>;
        }
    };

    const getImageUrl = (images) => {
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

    const filteredOrders = orders.filter(order => {
        const matchesStatus = statusFilter === 'all' || order.order_status?.toLowerCase() === statusFilter.toLowerCase();
        const matchesSearch = order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const stats = {
        total: orders.length,
        pending: orders.filter(o => o.order_status?.toLowerCase() === 'pending').length,
        processing: orders.filter(o => ['processing', 'confirmed'].includes(o.order_status?.toLowerCase())).length,
        delivered: orders.filter(o => o.order_status?.toLowerCase() === 'delivered').length,
        revenue: orders.reduce((sum, o) => o.order_status?.toLowerCase() !== 'cancelled' ? sum + Number(o.final_amount) : sum, 0)
    };

    return (
        <Container fluid className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1">Order Management</h2>
                    <p className="text-muted mb-0">Track and process your store orders</p>
                </div>
                <Button variant="outline-primary" onClick={fetchOrders} disabled={loading}>
                    <FiRefreshCw className={`me-2 ${loading ? 'spin' : ''}`} /> Refresh
                </Button>
            </div>

            <Row className="mb-4">
                <Col md={3}>
                    <Card className="border-0 shadow-sm bg-primary text-white h-100">
                        <Card.Body className="d-flex flex-column justify-content-center py-4">
                            <h6 className="opacity-75 mb-2">Total Orders</h6>
                            <h2 className="mb-0 fw-bold">{stats.total}</h2>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm bg-warning h-100">
                        <Card.Body className="d-flex flex-column justify-content-center py-4">
                            <h6 className="opacity-75 mb-2">Pending Orders</h6>
                            <h2 className="mb-0 fw-bold">{stats.pending}</h2>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm bg-info text-white h-100">
                        <Card.Body className="d-flex flex-column justify-content-center py-4">
                            <h6 className="opacity-75 mb-2">Processing</h6>
                            <h2 className="mb-0 fw-bold">{stats.processing}</h2>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="border-0 shadow-sm bg-success text-white h-100">
                        <Card.Body className="d-flex flex-column justify-content-center py-4">
                            <h6 className="opacity-75 mb-2">Total Revenue</h6>
                            <h2 className="mb-0 fw-bold">₹{stats.revenue.toLocaleString()}</h2>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Card className="border-0 shadow-sm">
                <Card.Body className="p-4">
                    <div className="d-flex flex-wrap gap-3 mb-4">
                        <div className="flex-grow-1" style={{ minWidth: '250px' }}>
                            <Form.Control
                                placeholder="Search by Order ID or Customer..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Form.Select
                            style={{ width: '200px' }}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </Form.Select>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2 text-muted">Loading orders...</p>
                        </div>
                    ) : (
                        <Table hover responsive className="align-middle mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="py-3 px-4">Order ID</th>
                                    <th className="py-3">Customer</th>
                                    <th className="py-3">Date</th>
                                    <th className="py-3">Items</th>
                                    <th className="py-3">Total</th>
                                    <th className="py-3 text-center">Status</th>
                                    <th className="py-3 text-end px-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.length > 0 ? (
                                    filteredOrders.map(order => (
                                        <tr key={order.order_id}>
                                            <td className="px-4"><strong>#{order.order_number}</strong></td>
                                            <td>{order.customer_name}</td>
                                            <td>{moment(order.created_at).format('MMM DD, YYYY')}</td>
                                            <td>{order.item_count} items</td>
                                            <td><strong>₹{Number(order.final_amount).toLocaleString()}</strong></td>
                                            <td className="text-center">{getStatusBadge(order.order_status)}</td>
                                            <td className="text-end px-4">
                                                <div className="d-flex justify-content-end gap-2">
                                                    <Button
                                                        variant="light"
                                                        size="sm"
                                                        title="View Details"
                                                        onClick={() => fetchOrderDetails(order.order_id)}
                                                    >
                                                        <FiEye />
                                                    </Button>
                                                    {order.order_status?.toLowerCase() === 'pending' && (
                                                        <Button
                                                            variant="light"
                                                            size="sm"
                                                            className="text-success"
                                                            title="Confirm Order"
                                                            onClick={() => handleUpdateStatus(order.order_id, 'confirmed')}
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
                                        <td colSpan="7" className="text-center py-5 text-muted">No orders found matching your criteria.</td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    )}
                </Card.Body>
            </Card>

            <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Order Details #{selectedOrder?.order_number}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    {detailLoading ? (
                        <div className="text-center py-5"><Spinner animation="border" /></div>
                    ) : selectedOrder && (
                        <>
                            <Row className="mb-4">
                                <Col md={6}>
                                    <h6 className="text-muted text-uppercase small mb-3">Customer Information</h6>
                                    <p className="mb-1"><strong>Name:</strong> {selectedOrder.customer_name}</p>
                                    <p className="mb-1"><strong>Email:</strong> {selectedOrder.customer_email}</p>
                                    <p className="mb-1"><strong>Date:</strong> {moment(selectedOrder.created_at).format('LLL')}</p>
                                </Col>
                                <Col md={6}>
                                    <h6 className="text-muted text-uppercase small mb-3">Shipping Address</h6>
                                    <p className="mb-1">{selectedOrder.shipping_address}</p>
                                    <div className="mt-3">
                                        <strong>Current Status:</strong> {getStatusBadge(selectedOrder.order_status)}
                                    </div>
                                </Col>
                            </Row>

                            <h6 className="text-muted text-uppercase small mb-3">Order Items</h6>
                            <Table responsive bordered hover className="mb-4">
                                <thead className="bg-light">
                                    <tr>
                                        <th>Product</th>
                                        <th className="text-center">Price</th>
                                        <th className="text-center">Qty</th>
                                        <th className="text-end">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orderItems.map(item => (
                                        <tr key={item.order_item_id} className="align-middle">
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className="bg-light rounded me-3" style={{ width: '50px', height: '50px', overflow: 'hidden' }}>
                                                        <img
                                                            src={getImageUrl(item.images)}
                                                            alt={item.name}
                                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                            onError={(e) => { e.target.src = 'https://via.placeholder.com/50'; }}
                                                        />
                                                    </div>
                                                    <div>
                                                        <div className="fw-bold">{item.name}</div>
                                                        <small className="text-muted">SKU: {item.sku || 'N/A'}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-center">₹{Number(item.unit_price).toLocaleString()}</td>
                                            <td className="text-center">{item.quantity}</td>
                                            <td className="text-end">₹{Number(item.total_price).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                    <tr className="fw-bold">
                                        <td colSpan="3" className="text-end border-0">Subtotal</td>
                                        <td className="text-end border-0">₹{Number(selectedOrder.total_amount).toLocaleString()}</td>
                                    </tr>
                                    <tr>
                                        <td colSpan="3" className="text-end border-0 text-muted">Tax (GST 18%)</td>
                                        <td className="text-end border-0">₹{Number(selectedOrder.tax_amount).toLocaleString()}</td>
                                    </tr>
                                    <tr>
                                        <td colSpan="3" className="text-end border-0 text-muted">Shipping</td>
                                        <td className="text-end border-0">₹{Number(selectedOrder.shipping_amount).toLocaleString()}</td>
                                    </tr>
                                    <tr className="table-active fw-bold h5">
                                        <td colSpan="3" className="text-end">Grand Total</td>
                                        <td className="text-end text-primary">₹{Number(selectedOrder.final_amount).toLocaleString()}</td>
                                    </tr>
                                </tbody>
                            </Table>

                            <div className="bg-light p-4 rounded mt-4">
                                <h6 className="text-muted text-uppercase small mb-3">Update Order Status</h6>
                                <div className="d-flex flex-wrap gap-2">
                                    {['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(status => (
                                        <Button
                                            key={status}
                                            variant={status === 'cancelled' ? 'outline-danger' : 'outline-primary'}
                                            size="sm"
                                            className="text-capitalize"
                                            disabled={selectedOrder.order_status?.toLowerCase() === status.toLowerCase() || updateLoading}
                                            onClick={() => handleUpdateStatus(selectedOrder.order_id, status)}
                                        >
                                            {status}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowDetailModal(false)}>Close</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default VendorOrders;