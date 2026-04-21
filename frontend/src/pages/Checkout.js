import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import { FiCreditCard, FiTruck, FiCheckCircle } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const Checkout = () => {
    const { cart, cartTotal, fetchCart } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);

    // Check if we are doing a direct "Buy Now"
    const buyNowItem = location.state?.buyNowItem;

    const [shippingDetails, setShippingDetails] = useState({
        fullName: '',
        phoneNumber: '',
        address: '',
        city: '',
        state: '',
        pincode: ''
    });

    const [paymentMethod, setPaymentMethod] = useState('cod');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setShippingDetails(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Calculate totals based on whether it's Buy Now or regular cart
    const subtotal = buyNowItem ? (buyNowItem.price * buyNowItem.quantity) : cartTotal;
    const itemsCount = buyNowItem ? 1 : cart.length;
    const shipping = subtotal > 1000 || itemsCount === 0 ? 0 : 99;
    const tax = subtotal * 0.18;
    const total = subtotal + shipping + tax;

    const [paymentModalVisible, setPaymentModalVisible] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);

    const handlePlaceOrder = async () => {
        if (!shippingDetails.address || !shippingDetails.fullName || !shippingDetails.phoneNumber) {
            toast.error('Please fill in all required shipping details');
            return;
        }

        if (paymentMethod === 'card') {
            setPaymentModalVisible(true);
            return;
        }

        processOrder();
    };

    const processOrder = async (txnId = 'COD') => {
        try {
            setLoading(true);

            // Determine which items to process
            let vendors = [];
            if (buyNowItem) {
                vendors = [buyNowItem.vendor_id];
            } else {
                vendors = [...new Set(cart.map(item => item.vendor_id))];
            }

            for (const vendorId of vendors) {
                const fullAddress = `${shippingDetails.address}, ${shippingDetails.city}, ${shippingDetails.state} - ${shippingDetails.pincode}`;

                const token = localStorage.getItem('token');

                // If it's a Buy Now, we might need to send the items differently 
                // but the current backend /api/orders seems to take vendor_id 
                // and probably assumes items are in the cart.
                // WE NEED TO CHECK THE BACKEND ORDER ROUTE!

                await axios.post('/api/orders', {
                    vendor_id: vendorId,
                    shipping_address: fullAddress,
                    payment_method: paymentMethod,
                    phoneNumber: shippingDetails.phoneNumber,
                    transaction_id: txnId,
                    payment_status: paymentMethod === 'card' ? 'paid' : 'pending',
                    // Pass buyNowItem if it exists so backend can handle it without cart
                    items: buyNowItem ? [{
                        product_id: buyNowItem.product_id,
                        quantity: buyNowItem.quantity,
                        price: buyNowItem.price
                    }] : null
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }

            setOrderSuccess(true);
            toast.success('Order placed successfully!');
            if (!buyNowItem) {
                await fetchCart(); // Only refresh cart if we bought from cart
            }

            setTimeout(() => {
                navigate('/customer/dashboard');
            }, 2000);

        } catch (error) {
            console.error('Order placement error:', error);
            toast.error(error.response?.data?.message || 'Failed to place order');
        } finally {
            setLoading(false);
            setPaymentModalVisible(false);
        }
    };
    return (
        <Container className="py-4">
            <h2 className="mb-4">Checkout</h2>

            <Row>
                <Col lg={8}>
                    <Card className="shadow-sm border-0 mb-4">
                        <Card.Body>
                            <Card.Title>Shipping Address</Card.Title>
                            <Form>
                                <Row className="mb-3">
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label>Full Name</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="fullName"
                                                placeholder="Enter your name"
                                                value={shippingDetails.fullName}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group>
                                            <Form.Label>Phone Number</Form.Label>
                                            <Form.Control
                                                type="tel"
                                                name="phoneNumber"
                                                placeholder="Enter phone number"
                                                value={shippingDetails.phoneNumber}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Form.Group className="mb-3">
                                    <Form.Label>Address</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        name="address"
                                        placeholder="Enter full address"
                                        value={shippingDetails.address}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </Form.Group>

                                <Row className="mb-3">
                                    <Col md={4}>
                                        <Form.Group>
                                            <Form.Label>City</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="city"
                                                placeholder="City"
                                                value={shippingDetails.city}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={4}>
                                        <Form.Group>
                                            <Form.Label>State</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="state"
                                                placeholder="State"
                                                value={shippingDetails.state}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={4}>
                                        <Form.Group>
                                            <Form.Label>Pincode</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="pincode"
                                                placeholder="Pincode"
                                                value={shippingDetails.pincode}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Form.Check
                                    type="checkbox"
                                    label="Save this address for future orders"
                                    className="mb-3"
                                />
                            </Form>
                        </Card.Body>
                    </Card>

                    <Card className="shadow-sm border-0 mb-4">
                        <Card.Body>
                            <Card.Title>Payment Method</Card.Title>
                            <Form>
                                <Form.Check
                                    type="radio"
                                    id="cod"
                                    name="payment"
                                    label={
                                        <div className="d-flex align-items-center">
                                            <FiTruck className="me-2" />
                                            Cash on Delivery
                                        </div>
                                    }
                                    checked={paymentMethod === 'cod'}
                                    onChange={() => setPaymentMethod('cod')}
                                    className="mb-3"
                                />
                                <Form.Check
                                    type="radio"
                                    id="card"
                                    name="payment"
                                    label={
                                        <div className="d-flex align-items-center">
                                            <FiCreditCard className="me-2" />
                                            Credit/Debit Card (Mock)
                                        </div>
                                    }
                                    checked={paymentMethod === 'card'}
                                    onChange={() => setPaymentMethod('card')}
                                    className="mb-3"
                                />
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={4}>
                    <Card className="shadow-sm border-0 sticky-top" style={{ top: '20px' }}>
                        <Card.Body>
                            <Card.Title>Order Summary</Card.Title>

                            <div className="border-bottom pb-3 mb-3">
                                <div className="d-flex justify-content-between mb-2">
                                    <span>Items ({itemsCount})</span>
                                    <span>₹{subtotal.toLocaleString()}</span>
                                </div>
                                <div className="d-flex justify-content-between mb-2">
                                    <span>Shipping</span>
                                    <span className={shipping === 0 ? "text-success" : ""}>
                                        {shipping === 0 ? 'FREE' : `₹${shipping}`}
                                    </span>
                                </div>
                                <div className="d-flex justify-content-between">
                                    <span>Tax (18%)</span>
                                    <span>₹{tax.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="d-flex justify-content-between mb-4">
                                <h5>Total</h5>
                                <h4 className="text-primary">₹{total.toLocaleString()}</h4>
                            </div>

                            <Button
                                variant="primary"
                                size="lg"
                                className="w-100 mb-3"
                                onClick={handlePlaceOrder}
                                disabled={loading || cart.length === 0}
                            >
                                <FiCheckCircle className="me-2" />
                                {loading ? 'Placing Order...' : 'Place Order'}
                            </Button>

                            <div className="small text-muted">
                                <p className="mb-2">By placing your order, you agree to our:</p>
                                <ul className="ps-3">
                                    <li>Terms & Conditions</li>
                                    <li>Privacy Policy</li>
                                    <li>Return Policy</li>
                                </ul>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            {/* Mock Razorpay Payment Modal */}
            {paymentModalVisible && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 9999,
                    display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}>
                    <Card style={{ width: '400px', borderRadius: '15px', overflow: 'hidden' }}>
                        <div style={{ backgroundColor: '#1d2345', padding: '20px', color: 'white' }}>
                            <div className="d-flex justify-content-between">
                                <h5>Razorpay Checkout</h5>
                                <span style={{ cursor: 'pointer' }} onClick={() => setPaymentModalVisible(false)}>✕</span>
                            </div>
                            <div className="mt-3">
                                <strong>Amount: ₹{total.toLocaleString()}</strong>
                            </div>
                        </div>
                        <Card.Body>
                            <div className="text-center py-4">
                                <img src="https://razorpay.com/favicon.png" width="50" alt="logo" className="mb-3" />
                                <h5>Simulating Secure Payment</h5>
                                <p className="text-muted small">Merchant: Multi-Vendor Platform</p>
                            </div>
                            <div className="d-grid gap-2">
                                <Button variant="primary" onClick={() => processOrder(`PAY-${Date.now()}`)}>
                                    Pay ₹{total.toLocaleString()}
                                </Button>
                                <Button variant="outline-secondary" onClick={() => setPaymentModalVisible(false)}>
                                    Cancel
                                </Button>
                            </div>
                            <div className="text-center mt-3 small text-muted">
                                🛡️ 100% Secure | Trusted by 5M+ Businesses
                            </div>
                        </Card.Body>
                    </Card>
                </div>
            )}

            {/* Success Overlay */}
            {orderSuccess && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'white', zIndex: 10000,
                    display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'
                }}>
                    <div style={{ fontSize: '80px', color: '#198754' }}>✅</div>
                    <h2 className="mt-4">Order Placed Successfully!</h2>
                    <p className="text-muted">Redirecting you to your dashboard...</p>
                </div>
            )}
        </Container>
    );
};

export default Checkout;