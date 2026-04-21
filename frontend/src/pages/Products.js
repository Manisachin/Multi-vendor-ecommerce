import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Spinner, Badge } from 'react-bootstrap';
import { FiSearch, FiFilter, FiShoppingCart, FiStar, FiHeart } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProductImageUrl } from '../utils/imageHelper';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('');
    const { addToCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [productRes, categoryRes] = await Promise.all([
                    axios.get('/api/products'),
                    axios.get('/api/products/categories')
                ]);

                setProducts(productRes.data.products || []);

                // Flatten categories for dropdown
                const flattenCategories = (cats) => {
                    let flat = [];
                    cats.forEach(cat => {
                        flat.push(cat);
                        if (cat.children) {
                            flat = [...flat, ...flattenCategories(cat.children)];
                        }
                    });
                    return flat;
                };
                setCategories(flattenCategories(categoryRes.data.categories || []));

            } catch (error) {
                console.error('Failed to fetch data:', error);
                toast.error('Failed to load products');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = !category || product.category_id === Number(category);
        return matchesSearch && matchesCategory;
    });


    const handleAddToCart = async (e, productId) => {
        if (e) e.preventDefault();

        if (!user) {
            toast.error('Please login to add to cart');
            navigate('/login');
            return { success: false };
        }

        if (user.role !== 'customer') {
            toast.error('Only customers can add items to cart');
            return { success: false };
        }

        return await addToCart(productId, 1);
    };

    const handleBuyNow = (e, product) => {
        if (e) e.preventDefault();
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
                    quantity: 1,
                    vendor_id: product.vendor_id,
                    store_name: product.store_name
                }
            }
        });
    };

    const handleAddToWishlist = async (productId) => {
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
            const response = await axios.post('/api/wishlist', { product_id: productId });
            toast.success(response.data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add to wishlist');
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" />
                <p className="mt-3">Loading products...</p>
            </Container>
        );
    }

    return (
        <Container className="py-4">
            {/* Search and Filter Section */}
            <Row className="mb-4">
                <Col md={8}>
                    <div className="input-group">
                        <span className="input-group-text">
                            <FiSearch />
                        </span>
                        <Form.Control
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </Col>
                <Col md={4}>
                    <div className="input-group">
                        <span className="input-group-text">
                            <FiFilter />
                        </span>
                        <Form.Select value={category} onChange={(e) => setCategory(e.target.value)}>
                            <option value="">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat.category_id} value={cat.category_id}>
                                    {cat.name}
                                </option>
                            ))}
                        </Form.Select>
                    </div>
                </Col>
            </Row>

            {/* Products Grid */}
            <Row>
                {filteredProducts.map((product) => (
                    <Col key={product.product_id} lg={3} md={4} sm={6} className="mb-4">
                        <Card className="h-100 shadow-sm product-card border-0">
                            <div
                                className="product-image-container"
                                style={{
                                    height: '200px',
                                    overflow: 'hidden',
                                    position: 'relative'
                                }}
                            >
                                <img
                                    src={getProductImageUrl(product.images)}
                                    alt={product.name}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                />
                                <Button
                                    variant="light"
                                    className="position-absolute top-0 end-0 m-2 rounded-circle shadow-sm p-2"
                                    onClick={() => handleAddToWishlist(product.product_id)}
                                    style={{ lineHeight: 1 }}
                                >
                                    <FiHeart className="text-danger" />
                                </Button>
                            </div>
                            <Card.Body onClick={() => navigate(`/products/${product.product_id}`)} style={{ cursor: 'pointer' }}>
                                <Card.Title className="h6 mb-2 text-truncate" title={product.name}>
                                    {product.name}
                                </Card.Title>
                                <div className="d-flex align-items-center mb-2">
                                    <FiStar className="text-warning me-1" />
                                    <small className="text-muted">
                                        {product.avg_rating || 0} ({product.review_count || 0} reviews)
                                    </small>
                                </div>
                                <Card.Text className="text-muted small mb-2 text-truncate" title={product.description}>
                                    {product.description}
                                </Card.Text>
                                <div className="d-flex justify-content-between align-items-center mt-3">
                                    <div>
                                        <h5 className="mb-0 text-primary">₹{Number(product.price).toLocaleString()}</h5>
                                        {product.discount_price > 0 && (
                                            <small className="text-muted text-decoration-line-through">
                                                ₹{Number(product.discount_price).toLocaleString()}
                                            </small>
                                        )}
                                    </div>
                                    <Badge bg={product.stock_quantity > 0 ? 'success' : 'danger'}>
                                        {product.stock_quantity > 0 ? 'In Stock' : 'Out of Stock'}
                                    </Badge>
                                </div>
                            </Card.Body>
                            <Card.Footer className="bg-white border-0 pt-0 pb-3">
                                <div className="d-grid gap-2">
                                    <Button
                                        variant="primary"
                                        size="sm"
                                        disabled={product.stock_quantity === 0}
                                        onClick={(e) => handleAddToCart(e, product.product_id)}
                                    >
                                        <FiShoppingCart className="me-2" />
                                        Add to Cart
                                    </Button>
                                    <Button
                                        variant="outline-primary"
                                        size="sm"
                                        disabled={product.stock_quantity === 0}
                                        onClick={(e) => handleBuyNow(e, product)}
                                    >
                                        Buy Now
                                    </Button>
                                </div>
                            </Card.Footer>
                        </Card>
                    </Col>
                ))}
            </Row>

            {filteredProducts.length === 0 && (
                <div className="text-center py-5">
                    <h5>No products found</h5>
                    <p className="text-muted">Try adjusting your search or filter</p>
                </div>
            )}
        </Container>
    );

};

export default Products;
