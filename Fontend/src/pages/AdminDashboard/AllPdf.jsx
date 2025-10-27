import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FiFileText, 
  FiSearch, 
  FiFilter, 
  FiDownload, 
  FiEdit3, 
  FiTrash2, 
  FiEye, 
  FiRefreshCw,
  FiGrid,
  FiList,
  FiCalendar,
  FiUser,
  FiTag,
  FiMoreVertical,
  FiCheck,
  FiX,
  FiPaperclip,
  FiInfo
} from 'react-icons/fi';
import { getPdfs, deletePdf, updatePdf, getPdfSignedUrl } from './../../api/pdfApi';

const AllPdf = () => {
  const [pdfs, setPdfs] = useState([]);
  const [filteredPdfs, setFilteredPdfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingPdfId, setEditingPdfId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'name'
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pdfToDelete, setPdfToDelete] = useState(null);

  useEffect(() => {
    fetchPdfs();
  }, []);

  useEffect(() => {
    filterAndSortPdfs();
  }, [pdfs, searchTerm, selectedType, sortBy]);

  const fetchPdfs = async () => {
    try {
      setLoading(true);
      const data = await getPdfs();
      setPdfs(data);
    } catch (err) {
      console.error(err);
      setError('Unable to load PDFs. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortPdfs = () => {
    let filtered = [...pdfs];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(pdf => 
        pdf.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pdf.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by type
    if (selectedType) {
      filtered = filtered.filter(pdf => pdf.type === selectedType);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt || b.uploadDate) - new Date(a.createdAt || a.uploadDate);
        case 'oldest':
          return new Date(a.createdAt || a.uploadDate) - new Date(b.createdAt || b.uploadDate);
        case 'name':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    setFilteredPdfs(filtered);
  };

  const getUniqueTypes = () => {
    return [...new Set(pdfs.map(pdf => pdf.type).filter(Boolean))];
  };

  // Handle Delete
  const handleDeleteClick = (pdf) => {
    setPdfToDelete(pdf);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!pdfToDelete) return;
    
    try {
      await deletePdf(pdfToDelete._id);
      setPdfs((prev) => prev.filter((pdf) => pdf._id !== pdfToDelete._id));
      setShowDeleteModal(false);
      setPdfToDelete(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to delete PDF. Please try again.');
    }
  };

  // Handle Edit
  const handleEdit = (id, currentTitle) => {
    setEditingPdfId(id);
    setEditingTitle(currentTitle);
  };

  const handleCancelEdit = () => {
    setEditingPdfId(null);
    setEditingTitle('');
  };

  const handleSaveEdit = async (id) => {
    try {
      await updatePdf(id, { title: editingTitle });
      // Update local state
      setPdfs((prev) =>
        prev.map((pdf) =>
          pdf._id === id ? { ...pdf, title: editingTitle } : pdf
        )
      );
      setEditingPdfId(null);
      setEditingTitle('');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Server error. Please try again.');
    }
  };

  // Handle View with signed URL
  const handleView = async (id) => {
    try {
      const signedUrl = await getPdfSignedUrl(id);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.error(err);
      setError('Unable to open document. Please try again later.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-600 text-lg">Loading PDF documents...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center">
                <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                  <FiFileText className="w-6 h-6 text-indigo-600" />
                </div>
                PDF Document Library
              </h1>
              <p className="text-gray-600 mt-2">Manage and organize your PDF documents</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={fetchPdfs}
                className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg"
              >
                <FiRefreshCw className="mr-2 w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <motion.div 
              className="bg-white rounded-xl shadow-sm p-5 border border-gray-100"
              whileHover={{ y: -2, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}
            >
              <div className="flex items-center">
                <div className="p-3 bg-indigo-100 rounded-lg">
                  <FiFileText className="w-6 h-6 text-indigo-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Documents</p>
                  <p className="text-2xl font-bold text-gray-900">{pdfs.length}</p>
                </div>
              </div>
            </motion.div>
            <motion.div 
              className="bg-white rounded-xl shadow-sm p-5 border border-gray-100"
              whileHover={{ y: -2, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}
            >
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <FiTag className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Document Types</p>
                  <p className="text-2xl font-bold text-gray-900">{getUniqueTypes().length}</p>
                </div>
              </div>
            </motion.div>
            <motion.div 
              className="bg-white rounded-xl shadow-sm p-5 border border-gray-100"
              whileHover={{ y: -2, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}
            >
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <FiSearch className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Filtered Results</p>
                  <p className="text-2xl font-bold text-gray-900">{filteredPdfs.length}</p>
                </div>
              </div>
            </motion.div>
            <motion.div 
              className="bg-white rounded-xl shadow-sm p-5 border border-gray-100"
              whileHover={{ y: -2, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}
            >
              <div className="flex items-center">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <FiCalendar className="w-6 h-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Last Updated</p>
                  <p className="text-sm font-bold text-gray-900">
                    {pdfs.length > 0 ? formatDate(Math.max(...pdfs.map(p => new Date(p.createdAt || p.uploadDate)))) : 'N/A'}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Filters and Controls */}
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              {/* Search and Filters */}
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 flex-1">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search documents..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm"
                  />
                </div>

                {/* Type Filter */}
                <div className="relative">
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="appearance-none bg-white border border-gray-200 rounded-lg px-4 py-2.5 pr-8 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm"
                  >
                    <option value="">All Types</option>
                    {getUniqueTypes().map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <FiFilter className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                </div>

                {/* Sort */}
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none bg-white border border-gray-200 rounded-lg px-4 py-2.5 pr-8 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="name">Name A-Z</option>
                  </select>
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-all ${
                    viewMode === 'grid' 
                      ? 'bg-white text-indigo-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <FiGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-all ${
                    viewMode === 'list' 
                      ? 'bg-white text-indigo-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <FiList className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <FiX className="w-5 h-5 text-red-600 mr-2" />
              <p className="text-red-800">{error}</p>
              <button
                onClick={() => setError(null)}
                className="ml-auto text-red-600 hover:text-red-800"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Content */}
        {filteredPdfs.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
            <div className="mx-auto w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
              <FiFileText className="w-12 h-12 text-indigo-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {pdfs.length === 0 ? 'No PDF documents found' : 'No documents match your search'}
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {pdfs.length === 0 
                ? 'Upload your first PDF document to get started.' 
                : 'Try adjusting your search terms or filters.'}
            </p>
            {searchTerm || selectedType ? (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedType('');
                }}
                className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all shadow-md"
              >
                Clear Filters
              </button>
            ) : null}
          </div>
        ) : (
          <>
            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredPdfs.map((pdf) => (
                  <motion.div
                    key={pdf._id}
                    className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col h-full border border-gray-100"
                    whileHover={{ y: -3 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* PDF Icon Header */}
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-5 text-center relative">
                      <div className="absolute top-3 right-3 bg-white bg-opacity-20 rounded-full p-1.5">
                        <FiPaperclip className="w-4 h-4 text-white" />
                      </div>
                      <FiFileText className="w-12 h-12 text-white mx-auto mb-3" />
                      <div className="text-white text-xs font-medium bg-white bg-opacity-20 rounded-full px-3 py-1 inline-block">
                        PDF Document
                      </div>
                    </div>

                    <div className="p-5 flex flex-col flex-1">
                      {/* Title / Editing */}
                      {editingPdfId === pdf._id ? (
                        <div className="mb-4">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent mb-3 shadow-sm"
                            placeholder="Enter document title..."
                          />
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleSaveEdit(pdf._id)}
                              className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all text-sm shadow-sm"
                            >
                              <FiCheck className="w-4 h-4 mr-1" />
                              Save
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="flex items-center px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all text-sm shadow-sm"
                            >
                              <FiX className="w-4 h-4 mr-1" />
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2" title={pdf.title}>
                          {pdf.title}
                        </h3>
                      )}

                      {/* Description */}
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1" title={pdf.description}>
                        {pdf.description || 'No description provided.'}
                      </p>

                      {/* Metadata */}
                      <div className="space-y-3 mb-5 pb-5 border-b border-gray-100">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center text-gray-500">
                            <FiTag className="w-4 h-4 mr-2" />
                            <span>Type</span>
                          </div>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                            {pdf.type}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center text-gray-500">
                            <FiInfo className="w-4 h-4 mr-2" />
                            <span>Size</span>
                          </div>
                          <span className="text-gray-900 font-medium">{formatFileSize(pdf.fileSize)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center text-gray-500">
                            <FiCalendar className="w-4 h-4 mr-2" />
                            <span>Uploaded</span>
                          </div>
                          <span className="text-gray-900 font-medium">{formatDate(pdf.createdAt || pdf.uploadDate)}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex space-x-2 mt-auto">
                        <button
                          onClick={() => handleView(pdf._id)}
                          className="flex-1 flex items-center justify-center px-3 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all text-sm font-medium shadow-sm"
                        >
                          <FiEye className="w-4 h-4 mr-1" />
                          View
                        </button>
                        {editingPdfId !== pdf._id && (
                          <button
                            onClick={() => handleEdit(pdf._id, pdf.title)}
                            className="flex items-center justify-center px-3 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all"
                            title="Edit Title"
                          >
                            <FiEdit3 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteClick(pdf)}
                          className="flex items-center justify-center px-3 py-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all"
                          title="Delete Document"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
              <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Document
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Type
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Size
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Upload Date
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {filteredPdfs.map((pdf) => (
                        <motion.tr
                          key={pdf._id}
                          className="hover:bg-gray-50 transition-colors"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.2 }}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10">
                                <div className="h-10 w-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                                  <FiFileText className="h-5 w-5 text-indigo-600" />
                                </div>
                              </div>
                              <div className="ml-4">
                                {editingPdfId === pdf._id ? (
                                  <div className="flex items-center space-x-2">
                                    <input
                                      type="text"
                                      value={editingTitle}
                                      onChange={(e) => setEditingTitle(e.target.value)}
                                      className="border border-gray-200 rounded px-2 py-1 text-sm shadow-sm"
                                    />
                                    <button
                                      onClick={() => handleSaveEdit(pdf._id)}
                                      className="text-green-600 hover:text-green-800"
                                    >
                                      <FiCheck className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={handleCancelEdit}
                                      className="text-gray-600 hover:text-gray-800"
                                    >
                                      <FiX className="w-4 h-4" />
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <div className="text-sm font-medium text-gray-900 line-clamp-1">
                                      {pdf.title}
                                    </div>
                                    <div className="text-sm text-gray-500 line-clamp-1">
                                      {pdf.description || 'No description'}
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                              {pdf.type}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                            {formatFileSize(pdf.fileSize)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {formatDate(pdf.createdAt || pdf.uploadDate)}
                          </td>
                          <td className="px-6 py-4 text-right text-sm font-medium">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleView(pdf._id)}
                                className="text-indigo-600 hover:text-indigo-900 p-2 rounded-lg hover:bg-indigo-50 transition-all"
                                title="View Document"
                              >
                                <FiEye className="w-4 h-4" />
                              </button>
                              {editingPdfId !== pdf._id && (
                                <button
                                  onClick={() => handleEdit(pdf._id, pdf.title)}
                                  className="text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100 transition-all"
                                  title="Edit Title"
                                >
                                  <FiEdit3 className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteClick(pdf)}
                                className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-all"
                                title="Delete Document"
                              >
                                <FiTrash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && pdfToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
            <motion.div
              className="relative bg-white rounded-xl shadow-2xl p-6 max-w-md w-full"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
                  <FiTrash2 className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Delete Document</h3>
                <p className="text-gray-600 mb-6">
                  Are you sure you want to delete "<span className="font-medium">{pdfToDelete.title}</span>"? This action cannot be undone.
                </p>
                <div className="flex space-x-3 justify-center">
                  <button
                    onClick={() => {
                      setShowDeleteModal(false);
                      setPdfToDelete(null);
                    }}
                    className="px-5 py-2.5 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-all font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteConfirm}
                    className="px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all font-medium shadow-md"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllPdf;