import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Table, Button, Spinner } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiPackage, FiTruck, FiMapPin, FiCreditCard, FiClock } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import moment from 'moment';

const OrderDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrderDetails = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('token');
                const response = await axios.get(`/api/orders/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setOrderData(response.data);
            } catch (error) {
                console.error('Failed to fetch order details:', error);
                toast.error('Failed to load order details');
                navigate('/customer/orders');
            } finally {
                setLoading(false);
            }
        };

        fetchOrderDetails();
    }, [id, navigate]);

    const getStatusBadge = (status) => {
        switch (status?.toLowerCase()) {
            case 'delivered': return 'success';
            case 'shipped': return 'info';
            case 'processing': return 'primary';
            case 'pending': return 'warning';
            case 'cancelled': return 'danger';
            default: return 'secondary';
        }
    };

    const getImageUrl = (images) => {
        try {
            const imgs = typeof images === 'string' ? JSON.parse(images) : images;
            if (Array.isArray(imgs) && imgs.length > 0) {
                return imgs[0].startsWith('http') ? imgs[0] : `http://localhost:5000${imgs[0]}`;
            }
        } catch (e) { }
        return 'https://via.placeholder.com/50?text=No+Image';
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" />
                <p className="mt-3">Loading order details...</p>
            </Container>
        );
    }

    if (!orderData) return null;

    const { order, items } = orderData;

    return (
        <Container className="py-4">
            <Button
                variant="link"
                className="text-decoration-none ps-0 mb-4"
                onClick={() => navigate('/customer/orders')}
            >
                <FiArrowLeft className="me-2" />
                Back to Orders
            </Button>

            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1">Order #{order.order_number}</h2>
                    <p className="text-muted mb-0">
                        Placed on {moment(order.created_at).format('MMMM Do YYYY, h:mm a')}
                    </p>
                </div>
                <Badge bg={getStatusBadge(order.order_status)} className="fs-6 px-3 py-2">
                    {order.order_status?.toUpperCase()}
                </Badge>
            </div>

            <Row>
                <Col lg={8}>
                    {/* Order Items */}
                    <Card className="shadow-sm border-0 mb-4">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0"><FiPackage className="me-2" />Items</h5>
                        </Card.Header>
                        <Card.Body className="p-0">
                            <Table responsive borderless className="mb-0">
                                <thead className="bg-light">
                                    <tr>
                                        <th>Product</th>
                                        <th className="text-center">Quantity</th>
                                        <th className="text-end">Price</th>
                                        <th className="text-end">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item) => (
                                        <tr key={item.order_item_id} className="border-bottom">
                                            <td className="py-3">
                                                <div className="d-flex align-items-center">
                                                    <img
                                                        src={getImageUrl(item.images)}
                                                        alt={item.name}
                                                        style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                                                        className="rounded me-3"
                                                    />
                                                    <div>
                                                        <h6 className="mb-0">{item.name}</h6>
                                                        <small className="text-muted">ID: {item.product_id}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 text-center align-middle">{item.quantity}</td>
                                            <td className="py-3 text-end align-middle">₹{Number(item.unit_price).toLocaleString()}</td>
                                            <td className="py-3 text-end align-middle fw-bold">₹{Number(item.total_price).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>

                    {/* Timeline/History (Simplified) */}
                    <Card className="shadow-sm border-0">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0"><FiClock className="me-2" />Order History</h5>
                        </Card.Header>
                        <Card.Body>
                            <div className="ps-3 border-start">
                                <div className="mb-4 position-relative">
                                    <div className="position-absolute translate-middle-x start-0 bg-primary rounded-circle" style={{ width: '12px', height: '12px', left: '-19px', top: '5px' }}></div>
                                    <h6 className="mb-1">Order Placed</h6>
                                    <p className="text-muted small mb-0">{moment(order.created_at).format('MMM D, YYYY HH:mm')}</p>
                                </div>
                                {order.order_status !== 'pending' && (
                                    <div className="position-relative">
                                        <div className="position-absolute translate-middle-x start-0 bg-primary rounded-circle" style={{ width: '12px', height: '12px', left: '-19px', top: '5px' }}></div>
                                        <h6 className="mb-1">Order {order.order_status?.charAt(0).toUpperCase() + order.order_status?.slice(1)}</h6>
                                        <p className="text-muted small mb-0">Updated recently</p>
                                    </div>
                                )}
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={4}>
                    {/* Order Summary */}
                    <Card className="shadow-sm border-0 mb-4">
                        <Card.Header className="bg-white py-3">
                            <h5 className="mb-0">Order Summary</h5>
                        </Card.Header>
                        <Card.Body>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Subtotal</span>
                                <span>₹{Number(order.total_amount).toLocaleString()}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Shipping</span>
                                <span>{order.shipping_amount > 0 ? `₹${Number(order.shipping_amount).toLocaleString()}` : 'Free'}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Tax (18%)</span>
                                <span>₹{Number(order.tax_amount).toLocaleString()}</span>
                            </div>
                            <hr />
                            <div className="d-flex justify-content-between mb-0 fw-bold fs-5">
                                <span>Total</span>
                                <span className="text-primary">₹{Number(order.final_amount).toLocaleString()}</span>
                            </div>
                        </Card.Body>
                    </Card>

                    {/* Shipping Info */}
                    <Card className="shadow-sm border-0 mb-4">
                        <Card.Body>
                            <h6 className="mb-3"><FiMapPin className="me-2" />Shipping Address</h6>
                            <p className="mb-0 text-muted small">
                                {order.shipping_address}
                            </p>
                        </Card.Body>
                    </Card>

                    {/* Payment Info */}
                    <Card className="shadow-sm border-0">
                        <Card.Body>
                            <h6 className="mb-3"><FiCreditCard className="me-2" />Payment Method</h6>
                            <div className="d-flex align-items-center">
                                <Badge bg="light" text="dark" className="border">
                                    {order.payment_method?.toUpperCase()}
                                </Badge>
                                <span className="ms-2 text-muted small">Paid</span>
                            </div>
                        </Card.Body>
                    </Card>

                    <Card className="shadow-sm border-0 mt-3">
                        <Card.Body>
                            <h6 className="mb-3"><FiTruck className="me-2" />Vendor Info</h6>
                            <p className="mb-1 fw-bold">{order.store_name}</p>
                            <p className="mb-0 text-muted small">Vendor ID: {order.vendor_id}</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default OrderDetail;
