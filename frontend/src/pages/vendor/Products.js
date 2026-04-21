import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Form, InputGroup, Modal, Spinner } from 'react-bootstrap';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiEye, FiFilter, FiUpload, FiRefreshCw } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { getProductImageUrl } from '../../utils/imageHelper';

const VendorProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState([]);
    const [showFormModal, setShowFormModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [viewingProduct, setViewingProduct] = useState(null);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [filters, setFilters] = useState({
        search: '',
        category: ''
    });

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        discount_price: '',
        category_id: '',
        stock_quantity: '',
        sku: '',
        images: []
    });

    // Fetch products and categories on mount
    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/products/vendor/my-products', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProducts(response.data.products || []);
        } catch (error) {
            console.error('Error fetching products:', error);
            if (error.response?.status === 403) {
                toast.error('Store access restricted. Pending approval.');
            } else if (error.response?.status !== 404) {
                toast.error('Failed to load products');
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get('/api/products/categories');

            // Helper to recursively flatten categories if nested
            const flattenCategories = (cats) => {
                let flat = [];
                if (!Array.isArray(cats)) return [];
                cats.forEach(cat => {
                    flat.push(cat);
                    if (cat.children && Array.isArray(cat.children)) {
                        flat = [...flat, ...flattenCategories(cat.children)];
                    }
                });
                return flat;
            };

            const allCats = flattenCategories(response.data.categories || []);
            setCategories(allCats);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileChange = (e) => {
        setFormData(prev => ({
            ...prev,
            images: Array.from(e.target.files)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.category_id) {
            toast.error('Please select a category');
            return;
        }

        setSubmitLoading(true);
        const token = localStorage.getItem('token');

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => {
                if (key === 'images') {
                    formData[key].forEach(file => {
                        data.append('images', file);
                    });
                } else if (formData[key] !== null && formData[key] !== '') {
                    data.append(key, formData[key]);
                }
            });

            if (editingProduct) {
                await axios.put(`/api/products/${editingProduct.product_id}`, data, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${token}`
                    }
                });
                toast.success('Product updated successfully!');
            } else {
                await axios.post('/api/products', data, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${token}`
                    }
                });
                toast.success('Product added successfully!');
            }

            setShowFormModal(false);
            resetForm();
            fetchProducts();
        } catch (error) {
            console.error('Error saving product:', error);
            toast.error(error.response?.data?.message || 'Failed to save product');
        } finally {
            setSubmitLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            price: '',
            discount_price: '',
            category_id: '',
            stock_quantity: '',
            sku: '',
            images: []
        });
        setEditingProduct(null);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name || '',
            description: product.description || '',
            price: product.price || '',
            discount_price: product.discount_price || '',
            category_id: product.category_id || '',
            stock_quantity: product.stock_quantity || '',
            sku: product.sku || '',
            images: [] // Don't pre-populate files for security/size reasons
        });
        setShowFormModal(true);
    };

    const handleDelete = async (productId) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/products/${productId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Product deleted successfully');
            fetchProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            toast.error('Failed to delete product');
        }
    };

    const handleView = (product) => {
        setViewingProduct(product);
        setShowViewModal(true);
    };

    const handleCategorySubmit = async (e) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('/api/products/categories',
                { name: newCategoryName },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success('Category added successfully!');
            setShowCategoryModal(false);
            setNewCategoryName('');

            // Refresh categories and automatically select the new one
            await fetchCategories();

            if (response.data.category) {
                setFormData(prev => ({
                    ...prev,
                    category_id: response.data.category.category_id
                }));
            }
        } catch (error) {
            console.error('Error adding category:', error);
            toast.error(error.response?.data?.message || 'Failed to add category');
        }
    };


    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(filters.search.toLowerCase()) ||
            (p.sku && p.sku.toLowerCase().includes(filters.search.toLowerCase()));
        const matchesCategory = !filters.category || p.category_id === parseInt(filters.category);
        return matchesSearch && matchesCategory;
    });

    return (
        <Container fluid className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2>My Product Catalog</h2>
                    <p className="text-muted">Manage your store inventory and categories</p>
                </div>
                <div className="d-flex gap-2">
                    <Button variant="outline-primary" onClick={() => { fetchProducts(); fetchCategories(); }}>
                        <FiRefreshCw className="me-2" /> Refresh
                    </Button>
                    <Button variant="primary" onClick={() => { resetForm(); setShowFormModal(true); }}>
                        <FiPlus className="me-2" /> Add New Product
                    </Button>
                </div>
            </div>

            {/* Filters Row */}
            <Card className="border-0 shadow-sm mb-4">
                <Card.Body>
                    <Row className="g-3">
                        <Col md={6}>
                            <InputGroup>
                                <InputGroup.Text><FiSearch /></InputGroup.Text>
                                <Form.Control
                                    placeholder="Search by name or SKU..."
                                    value={filters.search}
                                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                                />
                            </InputGroup>
                        </Col>
                        <Col md={4}>
                            <InputGroup>
                                <InputGroup.Text><FiFilter /></InputGroup.Text>
                                <Form.Select
                                    value={filters.category}
                                    onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                                >
                                    <option value="">All Categories</option>
                                    {categories.map(cat => (
                                        <option key={cat.category_id} value={cat.category_id}>{cat.name}</option>
                                    ))}
                                </Form.Select>
                            </InputGroup>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* Products List */}
            <Card className="border-0 shadow-sm">
                <Card.Body className="p-0">
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                        </div>
                    ) : (
                        <Table hover responsive className="mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="px-4">Product</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Status</th>
                                    <th className="text-end px-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.length > 0 ? (
                                    filteredProducts.map((product) => (
                                        <tr key={product.product_id} className="align-middle">
                                            <td className="px-4">
                                                <div className="d-flex align-items-center">
                                                    <div className="bg-light rounded me-3" style={{ width: '50px', height: '50px', overflow: 'hidden' }}>
                                                        {product.images && product.images.length > 0 ? (
                                                            <img
                                                                src={getProductImageUrl(product.images)}
                                                                alt={product.name}
                                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                            />
                                                        ) : (
                                                            <div className="d-flex h-100 align-items-center justify-content-center text-muted"><FiUpload /></div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="fw-bold">{product.name}</div>
                                                        <small className="text-muted">{product.sku || 'No SKU'}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td><Badge bg="info" text="dark">{product.category_name}</Badge></td>
                                            <td>
                                                <div className="fw-bold">₹{Number(product.price).toLocaleString()}</div>
                                                {product.discount_price > 0 && (
                                                    <small className="text-muted text-decoration-line-through">₹{Number(product.discount_price).toLocaleString()}</small>
                                                )}
                                            </td>
                                            <td>
                                                <div className={product.stock_quantity <= 5 ? 'text-danger fw-bold' : ''}>
                                                    {product.stock_quantity} units
                                                </div>
                                            </td>
                                            <td>
                                                <Badge bg={product.is_active ? 'success' : 'secondary'}>
                                                    {product.is_active ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </td>
                                            <td className="text-end px-4">
                                                <div className="d-flex justify-content-end gap-2">
                                                    <Button variant="light" size="sm" title="View" onClick={() => handleView(product)}><FiEye /></Button>
                                                    <Button variant="light" size="sm" className="text-primary" title="Edit" onClick={() => handleEdit(product)}><FiEdit2 /></Button>
                                                    <Button variant="light" size="sm" className="text-danger" title="Delete" onClick={() => handleDelete(product.product_id)}><FiTrash2 /></Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5 text-muted">
                                            No products found matching filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    )}
                </Card.Body>
            </Card>

            {/* Product Form Modal (Add/Edit) */}
            <Modal show={showFormModal} onHide={() => setShowFormModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>{editingProduct ? 'Edit Product' : 'Add New Product'}</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Row className="g-3">
                            <Col md={6}>
                                <Form.Label>Product Name*</Form.Label>
                                <Form.Control name="name" required value={formData.name} onChange={handleInputChange} />
                            </Col>
                            <Col md={6}>
                                <Form.Label>Category*</Form.Label>
                                <div className="d-flex gap-2">
                                    <Form.Select name="category_id" required value={formData.category_id} onChange={handleInputChange}>
                                        <option value="">Select Category</option>
                                        {categories.map(cat => <option key={cat.category_id} value={cat.category_id}>{cat.name}</option>)}
                                    </Form.Select>
                                    <Button variant="outline-secondary" onClick={() => setShowCategoryModal(true)} title="Add New Category"><FiPlus /></Button>
                                </div>
                            </Col>
                            <Col md={6}>
                                <Form.Label>Price (₹)*</Form.Label>
                                <Form.Control type="number" name="price" required min="0" value={formData.price} onChange={handleInputChange} />
                            </Col>
                            <Col md={6}>
                                <Form.Label>Stock Quantity*</Form.Label>
                                <Form.Control type="number" name="stock_quantity" required min="0" value={formData.stock_quantity} onChange={handleInputChange} />
                            </Col>
                            <Col md={6}>
                                <Form.Label>SKU (Optional)</Form.Label>
                                <Form.Control name="sku" value={formData.sku} onChange={handleInputChange} />
                            </Col>
                            <Col md={6}>
                                <Form.Label>Discount Price (₹)</Form.Label>
                                <Form.Control type="number" name="discount_price" min="0" value={formData.discount_price} onChange={handleInputChange} />
                            </Col>
                            <Col md={12}>
                                <Form.Label>Description</Form.Label>
                                <Form.Control as="textarea" rows={3} name="description" value={formData.description} onChange={handleInputChange} />
                            </Col>
                            <Col md={12}>
                                <Form.Label>Images {editingProduct && '(Adding new images will append to existing ones)'}</Form.Label>
                                <Form.Control type="file" multiple accept="image/*" onChange={handleFileChange} />
                            </Col>
                        </Row>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowFormModal(false)}>Cancel</Button>
                        <Button variant="primary" type="submit" disabled={submitLoading}>
                            {submitLoading ? 'Saving...' : (editingProduct ? 'Update Product' : 'Create Product')}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* View Product Modal */}
            <Modal show={showViewModal} onHide={() => setShowViewModal(false)} size="lg">
                <Modal.Header closeButton><Modal.Title>Product Details</Modal.Title></Modal.Header>
                <Modal.Body>
                    {viewingProduct && (
                        <Row>
                            <Col md={5}>
                                <div className="bg-light rounded p-2 mb-3">
                                    {viewingProduct.images && viewingProduct.images.length > 0 ? (
                                        <img
                                            src={getProductImageUrl(viewingProduct.images)}
                                            alt={viewingProduct.name}
                                            className="img-fluid rounded shadow-sm"
                                        />
                                    ) : (
                                        <div className="text-center py-5 text-muted">No images</div>
                                    )}
                                </div>
                                <div className="d-flex gap-2 overflow-auto pb-2">
                                    {(() => {
                                        try {
                                            const images = typeof viewingProduct.images === 'string' ? JSON.parse(viewingProduct.images) : viewingProduct.images;
                                            return Array.isArray(images) && images.slice(1).map((img, idx) => (
                                                <img key={idx} src={getProductImageUrl(img)} alt="" style={{ width: '60px', height: '60px', objectFit: 'cover' }} className="rounded border" />
                                            ));
                                        } catch (e) { return null; }
                                    })()}
                                </div>
                            </Col>
                            <Col md={7}>
                                <h3 className="mb-1">{viewingProduct.name}</h3>
                                <div className="mb-3">
                                    <Badge bg="info" text="dark" className="me-2">{viewingProduct.category_name}</Badge>
                                    <Badge bg={viewingProduct.is_active ? 'success' : 'secondary'}>{viewingProduct.is_active ? 'Active' : 'Inactive'}</Badge>
                                </div>
                                <div className="mb-3">
                                    <h4 className="text-primary mb-0">₹{Number(viewingProduct.price).toLocaleString()}</h4>
                                    {viewingProduct.discount_price > 0 && (
                                        <small className="text-muted text-decoration-line-through">₹{Number(viewingProduct.discount_price).toLocaleString()}</small>
                                    )}
                                </div>
                                <Row className="mb-3">
                                    <Col xs={6}>
                                        <div className="text-muted small">Stock Status</div>
                                        <div className={viewingProduct.stock_quantity <= 5 ? 'text-danger fw-bold' : 'fw-bold'}>{viewingProduct.stock_quantity} units</div>
                                    </Col>
                                    <Col xs={6}>
                                        <div className="text-muted small">SKU</div>
                                        <div className="fw-bold">{viewingProduct.sku || 'N/A'}</div>
                                    </Col>
                                </Row>
                                <h5>Description</h5>
                                <p className="text-muted">{viewingProduct.description || 'No description provided.'}</p>
                            </Col>
                        </Row>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowViewModal(false)}>Close</Button>
                    <Button variant="primary" onClick={() => { setShowViewModal(false); handleEdit(viewingProduct); }}>Edit Product</Button>
                </Modal.Footer>
            </Modal>

            {/* Add Category Modal */}
            <Modal show={showCategoryModal} onHide={() => setShowCategoryModal(false)} size="sm">
                <Modal.Header closeButton><Modal.Title>New Category</Modal.Title></Modal.Header>
                <Form onSubmit={handleCategorySubmit}>
                    <Modal.Body>
                        <Form.Label>Category Name</Form.Label>
                        <Form.Control required value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} />
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowCategoryModal(false)}>Cancel</Button>
                        <Button variant="primary" type="submit">Add</Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </Container>
    );
};

export default VendorProducts;