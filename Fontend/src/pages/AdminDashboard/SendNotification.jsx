import React, { useState, useContext, useEffect } from 'react';
import { FiSend, FiUser, FiUsers, FiMail, FiCheck, FiX, FiArrowLeft, FiLoader } from 'react-icons/fi';
import { AuthContext } from './../../context/AuthContext';
import BASE_URL from './../../BaseUrl/baseUrl';

const SendNotification = () => {
  const { user } = useContext(AuthContext);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isBroadcast, setIsBroadcast] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch users on component mount
  useEffect(() => {
    const fetchUsers = async () => {
      setUsersLoading(true);
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${BASE_URL}/api/users`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch users');
        }

        const data = await response.json();
        console.log('Users API response:', data);

        // Handle different response formats
        let usersArray = [];
        if (Array.isArray(data)) {
          usersArray = data;
        } else if (data.users && Array.isArray(data.users)) {
          usersArray = data.users;
        } else if (data.data && Array.isArray(data.data)) {
          usersArray = data.data;
        }

        setUsers(usersArray);
      } catch (err) {
        console.error('Error fetching users:', err);
        setError('Failed to load users. Please refresh the page.');
      } finally {
        setUsersLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !body.trim()) {
      setError('Please fill in both title and message.');
      return;
    }

    if (!isBroadcast && selectedUsers.length === 0) {
      setError('Please select at least one recipient or enable broadcast mode.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');

      const payload = {
        title: title.trim(),
        body: body.trim(),
        isBroadcast,
        senderId: user.id || user._id,
        recipientIds: isBroadcast ? [] : selectedUsers
      };

      const response = await fetch(`${BASE_URL}/api/notifications`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        let errorMessage = 'Failed to send notification';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          // If we can't parse the error response, use status-based messages
          if (response.status === 401) {
            errorMessage = 'Unauthorized - Please check your login status';
          } else if (response.status === 403) {
            errorMessage = 'Access denied - You may not have permission to send notifications';
          } else if (response.status === 500) {
            errorMessage = 'Server error - Please try again later';
          }
        }
        throw new Error(errorMessage);
      }

      setSuccess(true);
      setTitle('');
      setBody('');
      setSelectedUsers([]);
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      console.error('Error sending notification:', err);
      setError(err.message || 'Failed to send notification. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleUserSelection = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const selectAllUsers = () => {
    const filteredUserIds = filteredUsers.map(user => user.id || user._id);
    setSelectedUsers(filteredUserIds);
  };

  const clearAllUsers = () => {
    setSelectedUsers([]);
  };

  const filteredUsers = Array.isArray(users) ? users.filter(user =>
    user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-6">

            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center mr-3">
                  <FiSend className="w-5 h-5 text-white" />
                </div>
                Send Notification
              </h1>
              <p className="text-gray-600 mt-1">Send important updates to your team members</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {success && (
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-4">
                  <div className="flex items-center text-white">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center mr-3">
                      <FiCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold">Notification sent successfully!</p>
                      <p className="text-green-100 text-sm">
                        {isBroadcast ? 'Sent to all users' : `Sent to ${selectedUsers.length} user(s)`}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-gradient-to-r from-red-500 to-pink-500 p-4">
                  <div className="flex items-center text-white">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center mr-3">
                      <FiX className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold">Error</p>
                      <p className="text-red-100 text-sm">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-8">
                {/* Broadcast Toggle */}
                <div className="mb-8">
                  <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center mr-4">
                        <FiUsers className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Broadcast to Everyone</h3>
                        <p className="text-sm text-gray-600">Send this notification to all users</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isBroadcast}
                        onChange={() => setIsBroadcast(!isBroadcast)}
                        className="sr-only peer"
                      />
                      <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>

                {/* Title Input */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Notification Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter notification title..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    required
                  />
                </div>

                {/* Message Input */}
                <div className="mb-8">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Message Content
                  </label>
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Type your message here..."
                    rows="6"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white resize-none"
                    required
                  />
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-sm text-gray-500">Write a clear and concise message</p>
                    <p className="text-sm text-gray-400">{body.length} characters</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                  <button
                    type="button"
                    className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading || (!isBroadcast && selectedUsers.length === 0)}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <FiLoader className="mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <FiSend className="mr-2" />
                        Send Notification
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recipients Panel */}
          {!isBroadcast && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-4">
                  <FiUser className="mr-3 text-blue-600" />
                  Select Recipients
                  <span className="ml-auto bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    {selectedUsers.length} selected
                  </span>
                </h3>

                {/* Search Input */}
                <div className="relative mb-4">
                  <FiUsers className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search users..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>

                {/* Bulk Actions */}
                <div className="flex gap-2 mb-4">
                  <button
                    type="button"
                    onClick={selectAllUsers}
                    className="flex-1 px-3 py-2 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={clearAllUsers}
                    className="flex-1 px-3 py-2 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {usersLoading ? (
                  <div className="p-6 text-center">
                    <FiLoader className="w-8 h-8 text-gray-400 animate-spin mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">Loading users...</p>
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="p-6 text-center">
                    <FiUser className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">
                      {searchTerm ? 'No users found matching your search' : 'No users available'}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 space-y-2">
                    {filteredUsers.map(user => {
                      const userId = user.id || user._id;
                      return (
                        <div
                          key={userId}
                          onClick={() => toggleUserSelection(userId)}
                          className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${selectedUsers.includes(userId)
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                            }`}
                        >
                          <div className="flex items-center">
                            <div className={`w-5 h-5 rounded border-2 mr-3 flex items-center justify-center ${selectedUsers.includes(userId)
                              ? 'border-blue-500 bg-blue-500'
                              : 'border-gray-300'
                              }`}>
                              {selectedUsers.includes(userId) && (
                                <FiCheck className="w-3 h-3 text-white" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 truncate">{user.name}</p>
                              <p className="text-sm text-gray-500 truncate flex items-center">
                                <FiMail className="w-3 h-3 mr-1" />
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Summary Panel for Broadcast */}
          {isBroadcast && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-4">
                <FiUsers className="mr-3 text-green-600" />
                Broadcast Summary
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-green-800">Recipients</span>
                    <span className="text-lg font-bold text-green-700">All Users</span>
                  </div>
                  <p className="text-xs text-green-600">This notification will be sent to all registered users</p>
                </div>

                <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-800">Total Users</span>
                    <span className="text-lg font-bold text-blue-700">{users.length}</span>
                  </div>
                  <p className="text-xs text-blue-600">Number of users who will receive this notification</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SendNotification;