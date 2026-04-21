import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Button, Spinner } from 'react-bootstrap';
import { FiEye, FiPackage, FiRefreshCw } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';

const CustomerOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/orders/customer/my-orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(response.data.orders);
        } catch (error) {
            console.error('Failed to fetch orders:', error);
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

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

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" />
                <p className="mt-3">Loading your orders...</p>
            </Container>
        );
    }

    return (
        <Container className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>My Orders</h2>
                <Button variant="outline-primary" onClick={fetchOrders}>
                    <FiRefreshCw className="me-2" />
                    Refresh
                </Button>
            </div>

            {orders.length > 0 ? (
                <Table hover responsive className="shadow-sm">
                    <thead className="table-light">
                        <tr>
                            <th>Order #</th>
                            <th>Date</th>
                            <th>Vendor</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => (
                            <tr key={order.order_id}>
                                <td>
                                    <strong>{order.order_number}</strong>
                                </td>
                                <td>{moment(order.created_at).format('DD MMM YYYY')}</td>
                                <td>{order.store_name}</td>
                                <td>
                                    <strong>₹{Number(order.final_amount).toLocaleString()}</strong>
                                </td>
                                <td>
                                    <Badge bg={getStatusBadge(order.order_status)}>
                                        {order.order_status?.toUpperCase()}
                                    </Badge>
                                </td>
                                <td>
                                    <Button
                                        variant="outline-primary"
                                        size="sm"
                                        onClick={() => navigate(`/customer/orders/${order.order_id}`)}
                                    >
                                        <FiEye className="me-1" />
                                        View
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            ) : (
                <div className="text-center py-5">
                    <FiPackage size={64} className="text-muted mb-3" />
                    <h5>No orders yet</h5>
                    <p className="text-muted">Start shopping to see your orders here</p>
                    <Button variant="primary" onClick={() => navigate('/products')}>Start Shopping</Button>
                </div>
            )}
        </Container>
    );
};

export default CustomerOrders;