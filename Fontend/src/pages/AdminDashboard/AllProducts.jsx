import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import BASE_URL from '../../BaseUrl/baseUrl';
import {
    FiPackage,
    FiImage,
    FiFileText,
    FiPieChart,
    FiPrinter,
    FiPlus,
    FiSearch,
    FiFilter,
    FiGrid,
    FiList,
    FiRefreshCw,
    FiAlertCircle,
    FiCalendar,
    FiEdit,
    FiTrash2
} from 'react-icons/fi';

const AllProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [filteredProducts, setFilteredProducts] = useState([]);

    // Fetch products from API
    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${BASE_URL}/api/products`);

            if (!response.ok) {
                throw new Error('Failed to fetch products');
            }

            const data = await response.json();
            setProducts(data);
            setFilteredProducts(data);
        } catch (err) {
            console.error('Error fetching products:', err);
            setError(err.message || 'Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    // Filter products based on search term
    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredProducts(products);
        } else {
            const filtered = products.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (product.salt && product.salt.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase()))
            );
            setFilteredProducts(filtered);
        }
    }, [searchTerm, products]);

    // Load products on component mount
    useEffect(() => {
        fetchProducts();
    }, []);

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Delete product function
    const handleDeleteProduct = async (productId, productName) => {
        if (window.confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`)) {
            try {
                const response = await fetch(`${BASE_URL}/api/products/${productId}`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete product');
                }

                // Remove product from local state
                setProducts(prev => prev.filter(p => p.id !== productId));
                setFilteredProducts(prev => prev.filter(p => p.id !== productId));
                
                // Show success message (you can add a toast notification here)
                alert(`Product "${productName}" deleted successfully!`);
            } catch (err) {
                console.error('Error deleting product:', err);
                alert('Failed to delete product. Please try again.');
            }
        }
    };

    // Product Card Component
    const ProductCard = ({ product }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-sm transition-all duration-300 hover:-translate-y-1"
        >
            {/* Product Image */}
            <div className="h-48 bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center relative overflow-hidden">
                {product.image ? (
                    <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="text-center">
                        <FiPackage className="w-16 h-16 text-blue-300 mx-auto mb-2" />
                        <span className="text-blue-400 text-sm">No Image</span>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="absolute top-3 right-3 flex space-x-2">
                    <Link
                        to={`/admin-dashboard/edit-product/${product.id}`}
                        className="bg-white/90 backdrop-blur-sm p-2 rounded-lg hover:bg-white transition-colors"
                        title="Edit Product"
                    >
                        <FiEdit className="w-4 h-4 text-blue-600" />
                    </Link>
                    <button 
                        onClick={() => handleDeleteProduct(product.id, product.name)}
                        className="bg-white/90 backdrop-blur-sm p-2 rounded-lg hover:bg-white transition-colors"
                        title="Delete Product"
                    >
                        <FiTrash2 className="w-4 h-4 text-red-600" />
                    </button>
                </div>
            </div>

            {/* Product Info */}
            <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">
                    {product.name}
                </h3>

                {product.salt && (
                    <div className="flex items-center text-sm text-gray-600 mb-2">
                        <FiPieChart className="w-4 h-4 mr-2 text-blue-500" />
                        <span className="truncate">{product.salt}</span>
                    </div>
                )}

                {product.dosage && (
                    <div className="flex items-center text-sm text-gray-600 mb-2">
                        <FiPrinter className="w-4 h-4 mr-2 text-green-500" />
                        <span className="truncate">{product.dosage}</span>
                    </div>
                )}

                {product.description && (
                    <div className="flex items-start text-sm text-gray-600 mb-4">
                        <FiFileText className="w-4 h-4 mr-2 mt-0.5 text-purple-500 flex-shrink-0" />
                        <p className="overflow-hidden" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{product.description}</p>
                    </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center text-xs text-gray-500">
                        <FiCalendar className="w-3 h-3 mr-1" />
                        <span>Added {formatDate(product.created_at)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        <span className="text-xs text-green-600 font-medium">Active</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );

    // Product List Item Component
    const ProductListItem = ({ product }) => (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-200"
        >
            <div className="flex items-center space-x-6">
                {/* Product Image */}
                <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    {product.image ? (
                        <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover rounded-xl"
                        />
                    ) : (
                        <FiPackage className="w-8 h-8 text-blue-300" />
                    )}
                </div>

                {/* Product Details */}
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate">
                        {product.name}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-600">
                        {product.salt && (
                            <div className="flex items-center">
                                <FiPieChart className="w-4 h-4 mr-2 text-blue-500" />
                                <span className="truncate">{product.salt}</span>
                            </div>
                        )}

                        {product.dosage && (
                            <div className="flex items-center">
                                <FiPrinter className="w-4 h-4 mr-2 text-green-500" />
                                <span className="truncate">{product.dosage}</span>
                            </div>
                        )}

                        <div className="flex items-center">
                            <FiCalendar className="w-4 h-4 mr-2 text-purple-500" />
                            <span>{formatDate(product.created_at)}</span>
                        </div>
                    </div>

                    {product.description && (
                        <p className="text-sm text-gray-600 mt-2 overflow-hidden" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                            {product.description}
                        </p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2 flex-shrink-0">
                    <Link
                        to={`/admin-dashboard/edit-product/${product.id}`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Product"
                    >
                        <FiEdit className="w-4 h-4" />
                    </Link>
                    <button 
                        onClick={() => handleDeleteProduct(product.id, product.name)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Product"
                    >
                        <FiTrash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </motion.div>
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
                <div className="text-center">
                    <FiRefreshCw className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600">Loading products...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                    <div>
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl mb-4">
                            <FiPackage className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">All Products</h1>
                        <p className="text-gray-600">Manage your pharmaceutical product catalog</p>
                    </div>

                    <div className="mt-6 md:mt-0">
                        <Link
                            to="/admin-dashboard/add-products"
                            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-sm"
                        >
                            <FiPlus className="w-5 h-5 mr-2" />
                            Add New Product
                        </Link>
                    </div>
                </div>

                {/* Controls */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                        {/* Search */}
                        <div className="relative flex-1 max-w-md">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center bg-gray-100 rounded-lg p-1">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-2 rounded-md transition-colors ${viewMode === 'grid'
                                        ? 'bg-white text-blue-600 shadow-sm'
                                        : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                >
                                    <FiGrid className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-2 rounded-md transition-colors ${viewMode === 'list'
                                        ? 'bg-white text-blue-600 shadow-sm'
                                        : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                >
                                    <FiList className="w-4 h-4" />
                                </button>
                            </div>

                            <button className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors">
                                <FiFilter className="w-4 h-4 mr-2" />
                                Filter
                            </button>
                        </div>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center"
                    >
                        <FiAlertCircle className="w-5 h-5 text-red-600 mr-3" />
                        <span className="text-red-800 font-medium">{error}</span>
                        <button
                            onClick={fetchProducts}
                            className="ml-auto text-red-600 hover:text-red-800 transition-colors"
                        >
                            <FiRefreshCw className="w-4 h-4" />
                        </button>
                    </motion.div>
                )}

                {/* Products Count */}
                <div className="mb-6">
                    <p className="text-gray-600">
                        Showing {filteredProducts.length} of {products.length} products
                        {searchTerm && (
                            <span className="ml-2 text-blue-600 font-medium">
                                for "{searchTerm}"
                            </span>
                        )}
                    </p>
                </div>

                {/* Products Grid/List */}
                {filteredProducts.length === 0 ? (
                    <div className="text-center py-16">
                        <FiPackage className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            {searchTerm ? 'No products found' : 'No products yet'}
                        </h3>
                        <p className="text-gray-600 mb-6">
                            {searchTerm
                                ? 'Try adjusting your search terms'
                                : 'Start by adding your first product to the catalog'
                            }
                        </p>
                        {!searchTerm && (
                            <Link
                                to="/admin-dashboard/add-products"
                                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
                            >
                                <FiPlus className="w-5 h-5 mr-2" />
                                Add Your First Product
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className={
                        viewMode === 'grid'
                            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                            : 'space-y-4'
                    }>
                        {filteredProducts.map((product) => (
                            viewMode === 'grid' ? (
                                <ProductCard key={product.id} product={product} />
                            ) : (
                                <ProductListItem key={product.id} product={product} />
                            )
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AllProducts;