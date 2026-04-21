import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Spinner, Tabs, Tab, Form } from 'react-bootstrap';
import { FiShoppingCart, FiStar, FiShare2, FiHeart, FiTruck, FiShield } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getProductImageUrl } from '../utils/imageHelper';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [activeImage, setActiveImage] = useState(0);
    const { user } = useAuth();
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await axios.get(`/api/products/${id}`);
                setProduct(response.data.product);
            } catch (error) {
                console.error('Failed to fetch product:', error);
                toast.error('Failed to load product details');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);


    const handleAddToCart = async () => {
        if (!user) {
            toast.error('Please login to add to cart');
            navigate('/login');
            return { success: false };
        }
        if (user.role !== 'customer') {
            toast.error('Only customers can add items to cart');
            return { success: false };
        }
        return await addToCart(product.product_id, quantity);
    };

    const handleBuyNow = () => {
        if (!user) {
            toast.error('Please login to buy');
            navigate('/login');
            return;
        }
        if (user.role !== 'customer') {
            toast.error('Only customers can buy products');
            return;
        }

        // Navigate to checkout with the item details instead of adding to cart
        navigate('/checkout', {
            state: {
                buyNowItem: {
                    product_id: product.product_id,
                    name: product.name,
                    price: product.price,
                    images: product.images,
                    quantity: quantity,
                    vendor_id: product.vendor_id,
                    store_name: product.store_name
                }
            }
        });
    };

    const handleAddToWishlist = async () => {
        if (!user) {
            toast.error('Please login to add to wishlist');
            navigate('/login');
            return;
        }
        if (user.role !== 'customer') {
            toast.error('Only customers can manage wishlist');
            return;
        }
        try {
            const response = await axios.post('/api/wishlist', { product_id: product.product_id });
            toast.success(response.data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add to wishlist');
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" />
                <p className="mt-3">Loading product details...</p>
            </Container>
        );
    }

    if (!product) {
        return (
            <Container className="py-5 text-center">
                <h5>Product not found</h5>
            </Container>
        );
    }

    const images = product.images || [];
    const stockStatus = product.stock_quantity > 10 ? 'In Stock' :
        product.stock_quantity > 0 ? 'Low Stock' : 'Out of Stock';
    const stockColor = product.stock_quantity > 10 ? 'success' :
        product.stock_quantity > 0 ? 'warning' : 'danger';

    return (
        <Container className="py-4">
            <Row>
                {/* Product Images */}
                <Col lg={6} className="mb-4">
                    <Card className="shadow-sm border-0">
                        <Card.Body className="text-center p-4">
                            <div className="mb-3" style={{ height: '400px' }}>
                                <img
                                    src={getProductImageUrl(images[activeImage])}
                                    alt={product.name}
                                    className="img-fluid h-100"
                                    style={{ objectFit: 'contain' }}
                                />
                            </div>

                            {images.length > 1 && (
                                <div className="d-flex justify-content-center gap-2 flex-wrap">
                                    {images.map((img, index) => (
                                        <button
                                            key={index}
                                            className={`border ${activeImage === index ? 'border-primary' : 'border-light'} rounded p-1`}
                                            onClick={() => setActiveImage(index)}
                                            style={{
                                                width: '60px',
                                                height: '60px',
                                                backgroundImage: `url(${getProductImageUrl(img)})`,
                                                backgroundSize: 'cover',
                                                backgroundPosition: 'center'
                                            }}
                                        />
                                    ))}
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>

                {/* Product Details */}
                <Col lg={6}>
                    <Card className="shadow-sm border-0 h-100">
                        <Card.Body className="p-4">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <Badge bg="light" text="dark" className="mb-2">
                                        {product.category_name}
                                    </Badge>
                                    <h2 className="h4 fw-bold mb-2">{product.name}</h2>
                                    <div className="d-flex align-items-center mb-2">
                                        <div className="text-warning">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <FiStar
                                                    key={star}
                                                    fill={product.avg_rating >= star ? "currentColor" : "none"}
                                                />
                                            ))}
                                        </div>
                                        <span className="ms-2 text-muted">
                                            {product.avg_rating || 0} ({product.review_count || 0} reviews)
                                        </span>
                                    </div>
                                </div>
                                <div className="d-flex gap-2">
                                    <Button variant="outline-secondary" size="sm">
                                        <FiShare2 />
                                    </Button>
                                    <Button variant="outline-danger" size="sm" onClick={handleAddToWishlist}>
                                        <FiHeart />
                                    </Button>
                                </div>
                            </div>

                            <div className="mb-4">
                                <h3 className="text-primary mb-1">
                                    ₹{Number(product.price).toLocaleString()}
                                </h3>
                                {product.discount_price > 0 && (
                                    <div className="d-flex align-items-center">
                                        <span className="text-muted text-decoration-line-through me-2">
                                            ₹{Number(product.discount_price).toLocaleString()}
                                        </span>
                                        <Badge bg="danger">
                                            Save ₹{(Number(product.discount_price) - Number(product.price)).toLocaleString()}
                                        </Badge>
                                    </div>
                                )}
                            </div>

                            <div className="mb-4">
                                <div className="d-flex align-items-center mb-2">
                                    <Badge bg={stockColor} className="me-2">
                                        {stockStatus}
                                    </Badge>
                                    <span className="text-muted">
                                        {product.stock_quantity} units available
                                    </span>
                                </div>

                                {product.stock_quantity > 0 && (
                                    <div className="d-flex align-items-center mb-4">
                                        <span className="me-3">Quantity:</span>
                                        <div className="d-flex align-items-center">
                                            <Button
                                                variant="outline-secondary"
                                                size="sm"
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            >
                                                -
                                            </Button>
                                            <Form.Control
                                                type="number"
                                                value={quantity}
                                                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                                className="mx-2 text-center"
                                                style={{ width: '60px' }}
                                                min="1"
                                                max={product.stock_quantity}
                                            />
                                            <Button
                                                variant="outline-secondary"
                                                size="sm"
                                                onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                                            >
                                                +
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                <div className="d-grid gap-2 mb-3">
                                    <Button
                                        variant="primary"
                                        size="lg"
                                        disabled={product.stock_quantity === 0}
                                        onClick={handleAddToCart}
                                    >
                                        <FiShoppingCart className="me-2" />
                                        Add to Cart
                                    </Button>
                                    <Button
                                        variant="outline-primary"
                                        size="lg"
                                        disabled={product.stock_quantity === 0}
                                        onClick={handleBuyNow}
                                    >
                                        Buy Now
                                    </Button>
                                </div>
                            </div>

                            <div className="border-top pt-3">
                                <div className="row g-3">
                                    <div className="col-6">
                                        <div className="d-flex align-items-center">
                                            <FiTruck className="text-success me-2" />
                                            <div>
                                                <small className="d-block">Free Delivery</small>
                                                <small className="text-muted">2-3 days</small>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="d-flex align-items-center">
                                            <FiShield className="text-primary me-2" />
                                            <div>
                                                <small className="d-block">Secure Payment</small>
                                                <small className="text-muted">100% secure</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Product Description and Details */}
            <Row className="mt-4">
                <Col>
                    <Card className="shadow-sm border-0">
                        <Card.Body>
                            <Tabs defaultActiveKey="description" className="mb-3">
                                <Tab eventKey="description" title="Description">
                                    <div className="p-3">
                                        <h5>Product Description</h5>
                                        <p>{product.description}</p>

                                        {product.specifications && Object.keys(product.specifications).length > 0 && (
                                            <>
                                                <h6 className="mt-4">Specifications</h6>
                                                <Row>
                                                    {Object.entries(product.specifications).map(([key, value], index) => (
                                                        <Col md={6} key={index}>
                                                            <div className="d-flex justify-content-between py-2 border-bottom">
                                                                <span className="text-muted">{key}:</span>
                                                                <span>{value}</span>
                                                            </div>
                                                        </Col>
                                                    ))}
                                                </Row>
                                            </>
                                        )}
                                    </div>
                                </Tab>
                                <Tab eventKey="vendor" title="Vendor">
                                    <div className="p-3">
                                        <h5>Vendor Information</h5>
                                        <div className="d-flex align-items-center">
                                            <div className="bg-light rounded-circle p-3 me-3">
                                                <FiStar size={24} />
                                            </div>
                                            <div>
                                                <h6 className="mb-1">{product.store_name}</h6>
                                                <p className="text-muted mb-0">{product.store_description}</p>
                                                <div className="d-flex align-items-center mt-2">
                                                    <Badge bg="light" text="dark" className="me-2">
                                                        Rating: {product.vendor_rating || 0}/5
                                                    </Badge>
                                                    <Badge bg="light" text="dark">
                                                        Trusted Seller
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Tab>
                                <Tab eventKey="reviews" title="Reviews">
                                    <div className="p-3">
                                        <h5>Customer Reviews</h5>
                                        <p className="text-muted">No reviews yet. Be the first to review this product!</p>
                                    </div>
                                </Tab>
                            </Tabs>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default ProductDetail;