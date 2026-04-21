import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner } from 'react-bootstrap';
import { FiHeart, FiTrash2, FiShoppingCart } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';

const Wishlist = () => {
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();
    const navigate = useNavigate();

    const fetchWishlist = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/wishlist');
            setWishlist(response.data.items);
        } catch (error) {
            console.error('Failed to fetch wishlist:', error);
            toast.error('Failed to load wishlist');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, []);

    const removeFromWishlist = async (productId) => {
        try {
            await axios.delete(`/api/wishlist/${productId}`);
            setWishlist(wishlist.filter(item => item.product_id !== productId));
            toast.success('Removed from wishlist');
        } catch (error) {
            toast.error('Failed to remove from wishlist');
        }
    };

    const handleAddToCart = async (product) => {
        const result = await addToCart(product.product_id, 1);
        if (result.success) {
            // Optionally remove from wishlist after adding to cart
            // removeFromWishlist(product.product_id);
        }
    };

    const getImageUrl = (images) => {
        try {
            if (Array.isArray(images) && images.length > 0) {
                const img = images[0];
                return img.startsWith('http') ? img : `http://localhost:5000${img}`;
            }
            return 'https://via.placeholder.com/300x200?text=No+Image';
        } catch (e) {
            return 'https://via.placeholder.com/300x200?text=No+Image';
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" />
                <p className="mt-3">Loading your wishlist...</p>
            </Container>
        );
    }

    return (
        <Container className="py-4">
            <h2 className="mb-4">
                <FiHeart className="text-danger me-2" />
                My Wishlist
            </h2>

            {wishlist.length > 0 ? (
                <Row>
                    {wishlist.map((product) => (
                        <Col key={product.product_id} md={4} lg={3} className="mb-4">
                            <Card className="h-100 border-0 shadow-sm product-card">
                                <div className="position-relative">
                                    <Card.Img
                                        variant="top"
                                        src={getImageUrl(product.images)}
                                        style={{ height: '200px', objectFit: 'cover' }}
                                    />
                                    <Button
                                        variant="light"
                                        className="position-absolute top-0 end-0 m-2 rounded-circle shadow-sm"
                                        size="sm"
                                        onClick={() => removeFromWishlist(product.product_id)}
                                    >
                                        <FiTrash2 className="text-danger" />
                                    </Button>
                                </div>
                                <Card.Body className="d-flex flex-column">
                                    <Card.Title className="h6 mb-1">{product.name}</Card.Title>
                                    <p className="text-muted small mb-2">by {product.store_name}</p>
                                    <div className="mt-auto">
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <span className="h5 mb-0 text-primary">₹{Number(product.price).toLocaleString()}</span>
                                        </div>
                                        <Button
                                            variant="primary"
                                            className="w-100"
                                            onClick={() => handleAddToCart(product)}
                                            disabled={product.stock_quantity <= 0}
                                        >
                                            <FiShoppingCart className="me-2" />
                                            {product.stock_quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            ) : (
                <div className="text-center py-5">
                    <FiHeart size={64} className="text-muted mb-3" />
                    <h5>Your wishlist is empty</h5>
                    <p className="text-muted">Save items you like to see them here</p>
                    <Button variant="primary" onClick={() => navigate('/products')}>Browse Products</Button>
                </div>
            )}
        </Container>
    );
};

export default Wishlist;
