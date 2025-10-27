import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import BASE_URL from '../../BaseUrl/baseUrl';

const RaiseTicket = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: null,
    status: 'IN PROGRESS',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [fetchError, setFetchError] = useState('');
  const [fetchLoading, setFetchLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('create');

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  // Fetch tickets on mount
  useEffect(() => {
    if (user) {
      fetchUserTickets();
    }
  }, [user]);

  // Fetch user's tickets with timeout
  const fetchUserTickets = async () => {
    try {
      setFetchLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${BASE_URL}/api/tickets`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || `HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();

      // Handle both array response and object with data property
      const ticketsArray = Array.isArray(data) ? data : (data.data || []);

      if (Array.isArray(ticketsArray)) {
        const sanitizedTickets = ticketsArray.map((ticket) => ({
          ...ticket,
          userId: ticket.user_id || ticket.userId || 'Unknown',
        }));
        setTickets(sanitizedTickets);
      } else {
        setTickets([]);
      }

      setFetchError('');
    } catch (err) {
      const errorMsg = err.name === 'AbortError' ? 'Request timed out' : err.message || 'Failed to fetch tickets';
      setFetchError(errorMsg);
      console.error('Fetch error:', errorMsg);
      setTickets([]); // Set empty array on error
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    setFormData({ ...formData, image: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // For now, send as JSON. Image upload can be added later with proper file handling
    const ticketData = {
      title: formData.title,
      description: formData.description,
      image: formData.image ? 'Image uploaded' : null // Placeholder for now
    };

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

      const response = await fetch(`${BASE_URL}/api/tickets`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(ticketData),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || 'Failed to raise ticket');
      }

      await response.json();
      toast.success('Support ticket submitted successfully! Our team will review and respond shortly.');
      setFormData({ title: '', description: '', image: null, status: 'IN PROGRESS' });
      document.querySelector('input[type="file"]').value = '';
      await fetchUserTickets();
      setActiveTab('tickets'); // Switch to tickets tab after successful submission
    } catch (err) {
      setError(err.name === 'AbortError' ? 'Request timed out' : err.message || 'Failed to raise ticket');
    } finally {
      setLoading(false);
    }
  };

  const renderCreateTicketTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-xl shadow-sm p-8 border border-gray-200"
    >
      {error && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-red-500 mb-4 text-center font-medium"
        >
          {error}
        </motion.p>
      )}

      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Create New Ticket</h2>
        <p className="text-gray-600">Please provide detailed information about your request or issue.</p>
      </div>

      <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Subject <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              required
              placeholder="Brief summary of your issue or request"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors resize-y"
              required
              placeholder="Please provide detailed information about your issue, including steps to reproduce if applicable"
              rows="5"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Attachment
            </label>
            <div className="relative">
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
              <p className="mt-2 text-sm text-gray-500">
                Upload screenshots or relevant images to help us understand your issue better.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold transition-all duration-200 ${loading
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-indigo-700 hover:shadow-sm'
              }`}
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting Ticket...
              </div>
            ) : (
              'Submit Support Ticket'
            )}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );

  const renderTicketsTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Your Tickets</h2>
          <p className="text-gray-600 mt-1">Track and manage your support requests</p>
        </div>

      </div>

      {fetchLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center space-x-3">
            <svg className="animate-spin h-6 w-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-lg font-medium text-gray-700">Loading tickets...</span>
          </div>
        </div>
      ) : fetchError ? (
        <motion.div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <svg className="w-12 h-12 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-red-700 font-medium mb-2">Unable to load tickets</p>
          <p className="text-red-600 text-sm">{fetchError}</p>
        </motion.div>
      ) : tickets.length === 0 ? (
        <motion.div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-200">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No tickets found</h3>
          <p className="text-gray-600 mb-4">You haven't submitted any support tickets yet.</p>
          <button
            onClick={() => setActiveTab('create')}
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Create Your First Ticket
          </button>
        </motion.div>
      ) : (
        <motion.div layout className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {tickets.map((ticket) => {
            const getStatusColor = (status) => {
              switch (status?.toUpperCase()) {
                case 'IN PROGRESS': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
                case 'RESOLVED': return 'bg-green-100 text-green-800 border-green-200';
                case 'CLOSED': return 'bg-gray-100 text-gray-800 border-gray-200';
                case 'PENDING': return 'bg-orange-100 text-orange-800 border-orange-200';
                default: return 'bg-blue-100 text-blue-800 border-blue-200';
              }
            };

            return (
              <motion.div
                key={ticket.id || ticket._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-sm transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900 flex-1 pr-2">{ticket.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(ticket.status)}`}>
                    {ticket.status}
                  </span>
                </div>

                <p className="text-gray-600 mb-4 text-sm leading-relaxed line-clamp-3">{ticket.description}</p>

                {ticket.image && (
                  <div className="mb-4">
                    <img
                      src={ticket.image}
                      alt={ticket.title}
                      className="w-full h-32 object-cover rounded-lg border border-gray-200"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                )}

                <div className="flex items-center justify-between text-sm text-gray-500 pt-3 border-t border-gray-100">
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4h3a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2h3z" />
                    </svg>
                    Ticket #{(ticket.id || ticket._id || 'unknown').toString().slice(-6)}
                  </div>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {new Date(ticket.created_at || ticket.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h1 className="text-4xl font-bold text-gray-900 flex items-center justify-center gap-3">
            <svg className="w-10 h-10 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
            Support Ticket System
          </h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Submit your technical issues, feature requests, or general inquiries through our streamlined support system.
          </p>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg max-w-md mx-auto">
            <button
              onClick={() => setActiveTab('create')}
              className={`flex-1 py-3 px-4 rounded-md text-sm font-medium transition-all duration-200 ${activeTab === 'create'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              <div className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Ticket
              </div>
            </button>
            <button
              onClick={() => setActiveTab('tickets')}
              className={`flex-1 py-3 px-4 rounded-md text-sm font-medium transition-all duration-200 ${activeTab === 'tickets'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              <div className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                My Tickets
                {tickets.length > 0 && (
                  <span className="bg-indigo-100 text-indigo-600 text-xs px-2 py-1 rounded-full">
                    {tickets.length}
                  </span>
                )}
              </div>
            </button>
          </div>
        </motion.div>

        {/* Tab Content */}
        <div className="max-w-7xl mx-auto">
          {activeTab === 'create' ? renderCreateTicketTab() : renderTicketsTab()}
        </div>

        {/* Tickets Section */}

      </div>
    </div>
  );
};

export default RaiseTicket;