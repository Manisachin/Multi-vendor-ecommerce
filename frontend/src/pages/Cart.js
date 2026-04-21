import React from 'react';
import { Container, Row, Col, Card, Button, Table, Form } from 'react-bootstrap';
import { FiShoppingCart, FiTrash2, FiPlus, FiMinus, FiArrowRight } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
    const navigate = useNavigate();
    const {
        cart,
        cartTotal,
        removeFromCart,
        updateQuantity,
        clearCart
    } = useCart();

    const subtotal = cartTotal;
    const shipping = subtotal > 1000 || cart.length === 0 ? 0 : 99;
    const tax = subtotal * 0.18;
    const total = subtotal + shipping + tax;

    const getImageUrl = (images) => {
        try {
            if (Array.isArray(images)) {
                if (images.length === 0) return 'https://via.placeholder.com/80';
                const img = images[0];
                return img.startsWith('http') ? img : `http://localhost:5000${img}`;
            }
            if (typeof images === 'string') {
                if (images.startsWith('[')) {
                    const parsed = JSON.parse(images);
                    if (parsed.length > 0) {
                        const img = parsed[0];
                        return img.startsWith('http') ? img : `http://localhost:5000${img}`;
                    }
                } else {
                    return images.startsWith('http') ? images : `http://localhost:5000${images}`;
                }
            }
            return 'https://via.placeholder.com/80';
        } catch (e) {
            return 'https://via.placeholder.com/80';
        }
    };

    return (
        <Container className="py-4">
            <h2 className="mb-4">
                <FiShoppingCart className="me-2" />
                Shopping Cart
            </h2>

            {cart.length > 0 ? (
                <Row>
                    <Col lg={8}>
                        <Card className="shadow-sm border-0 mb-4">
                            <Card.Body>
                                <Table hover responsive>
                                    <thead>
                                        <tr>
                                            <th>Product</th>
                                            <th>Price</th>
                                            <th>Quantity</th>
                                            <th>Total</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cart.map((item) => (
                                            <tr key={item.product_id}>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        <img
                                                            src={getImageUrl(item.images)}
                                                            alt={item.name}
                                                            className="me-3 rounded"
                                                            style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                                                        />
                                                        <div>
                                                            <h6 className="mb-1">{item.name}</h6>
                                                            <small className="text-muted">Vendor: {item.store_name}</small>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>₹{(Number(item.price) || 0).toLocaleString()}</td>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        <Button
                                                            variant="outline-secondary"
                                                            size="sm"
                                                            onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                                                            disabled={item.quantity <= 1}
                                                        >
                                                            <FiMinus />
                                                        </Button>
                                                        <Form.Control
                                                            type="number"
                                                            value={item.quantity}
                                                            className="mx-2 text-center"
                                                            style={{ width: '60px' }}
                                                            readOnly
                                                        />
                                                        <Button
                                                            variant="outline-secondary"
                                                            size="sm"
                                                            onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                                                            disabled={item.quantity >= item.stock_quantity}
                                                        >
                                                            <FiPlus />
                                                        </Button>
                                                    </div>
                                                </td>
                                                <td>
                                                    <strong>₹{(item.price * item.quantity).toLocaleString()}</strong>
                                                </td>
                                                <td>
                                                    <Button
                                                        variant="outline-danger"
                                                        size="sm"
                                                        onClick={() => removeFromCart(item.product_id)}
                                                    >
                                                        <FiTrash2 />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>

                                <div className="d-flex justify-content-between mt-3">
                                    <Button variant="outline-primary" onClick={() => navigate('/products')}>
                                        Continue Shopping
                                    </Button>
                                    <Button variant="outline-danger" onClick={clearCart}>
                                        Clear Cart
                                    </Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>

                    <Col lg={4}>
                        <Card className="shadow-sm border-0 sticky-top" style={{ top: '20px' }}>
                            <Card.Body>
                                <Card.Title>Order Summary</Card.Title>

                                <div className="border-bottom pb-3 mb-3">
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Subtotal</span>
                                        <span>₹{subtotal.toLocaleString()}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Shipping</span>
                                        <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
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
                                    onClick={() => navigate('/checkout')}
                                >
                                    Proceed to Checkout
                                    <FiArrowRight className="ms-2" />
                                </Button>

                                <div className="text-center">
                                    <small className="text-muted">
                                        Free shipping on orders above ₹1000
                                    </small>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            ) : (
                <div className="text-center py-5">
                    <FiShoppingCart size={64} className="text-muted mb-3" />
                    <h4>Your cart is empty</h4>
                    <p className="text-muted mb-4">Add some products to your cart</p>
                    <Button variant="primary" size="lg" onClick={() => navigate('/products')}>
                        Start Shopping
                    </Button>
                </div>
            )}
        </Container>
    );
};

export default Cart;