import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BASE_URL from '../../BaseUrl/baseUrl';
import { FiCalendar, FiFilter } from 'react-icons/fi';

const StockistVisitingAdmin = () => {
  const [visits, setVisits] = useState([]);
  const [error, setError] = useState('');
  const [visitsByUser, setVisitsByUser] = useState({});
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    fetch(`${BASE_URL}/api/stockists/visits`, { headers })
      .then((res) => res.json())
      .then((data) => {
        console.log('Stockist visits API response:', data);
        // The API returns an array directly
        const visitsArray = Array.isArray(data) ? data : [];
        setVisits(visitsArray);
        groupVisitsByUser(visitsArray);
      })
      .catch((err) => {
        console.error('Error fetching stockist visits:', err);
        setError(err.message);
        setVisits([]);
      });
  }, []);

  useEffect(() => {
    if (startDate || endDate) {
      filterVisitsByDate();
    } else {
      groupVisitsByUser(visits);
    }
  }, [startDate, endDate, visits]);

  const filterVisitsByDate = () => {
    let filteredVisits = [...visits];
    
    if (startDate) {
      filteredVisits = filteredVisits.filter(visit => {
        const visitDate = new Date(visit.date || visit.visitDate);
        return visitDate >= new Date(startDate);
      });
    }
    
    if (endDate) {
      filteredVisits = filteredVisits.filter(visit => {
        const visitDate = new Date(visit.date || visit.visitDate);
        return visitDate <= new Date(endDate);
      });
    }
    
    groupVisitsByUser(filteredVisits);
  };

  const groupVisitsByUser = (allVisits) => {
    const groups = {};
    
    // Ensure allVisits is an array
    if (!Array.isArray(allVisits)) {
      console.error('Expected array but received:', typeof allVisits, allVisits);
      setVisitsByUser({});
      return;
    }

    allVisits.forEach((visit) => {
      if (visit.user && visit.user._id) {
        const userId = visit.user._id;
        const userName = visit.user.name || 'Unknown User';
        if (!groups[userId]) {
          groups[userId] = { userId, userName, visits: [] };
        }
        groups[userId].visits.push(visit);
      }
    });
    setVisitsByUser(groups);
  };

  const getTodayVisitsCount = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return visits.filter(visit => {
      const visitDate = new Date(visit.date || visit.visitDate);
      visitDate.setHours(0, 0, 0, 0);
      return visitDate.getTime() === today.getTime();
    }).length;
  };

  const getTotalScheduledVisits = () => {
    return visits.length;
  };

  const handleUserCardClick = (userId) => {
    navigate(`/admin-dashboard/stockist-visits/${userId}`);
  };

  const clearFilters = () => {
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 flex items-center justify-center gap-3">
            <span className="text-indigo-600">🏪</span> Stockist Visits Dashboard
          </h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-indigo-100 rounded-lg">
                <FiCalendar className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Scheduled Visits</p>
                <p className="text-2xl font-bold text-gray-900">{getTotalScheduledVisits()}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <FiCalendar className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Today's Visits</p>
                <p className="text-2xl font-bold text-gray-900">{getTodayVisitsCount()}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FiCalendar className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Users</p>
                <p className="text-2xl font-bold text-gray-900">{Object.keys(visitsByUser).length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Date Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <FiFilter className="w-5 h-5 mr-2 text-indigo-600" />
              Filter Visits by Date
            </h2>
            
            <div className="flex flex-col sm:flex-row gap-4 flex-1 max-w-2xl">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-lg mb-8 shadow-md">
            <div className="flex items-center">
              <span className="font-semibold mr-2">Error:</span> {error}
            </div>
          </div>
        )}

        {/* User Cards */}
        {Object.keys(visitsByUser).length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <div className="text-4xl mb-4">📅</div>
            <p className="text-gray-600 text-lg">No visits scheduled</p>
            <p className="text-gray-500 mt-2">Check back later for new requests</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Object.values(visitsByUser).map((userGroup) => {
              const { userId, userName, visits } = userGroup;
              const confirmedCount = visits.filter((v) => v.confirmed).length;
              const totalCount = visits.length;
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const todayVisitsCount = visits.filter(visit => {
                const visitDate = new Date(visit.date || visit.visitDate);
                visitDate.setHours(0, 0, 0, 0);
                return visitDate.getTime() === today.getTime();
              }).length;

              return (
                <div
                  key={userId}
                  onClick={() => handleUserCardClick(userId)}
                  className="group bg-white rounded-xl shadow-md p-6 cursor-pointer 
                           transform transition-all duration-300 hover:shadow-sm hover:-translate-y-1 
                           border border-gray-100"
                >
                  {/* User Avatar */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                      <span className="text-xl font-semibold text-indigo-600">
                        {userName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                        {userName}
                      </h2>
                      <p className="text-sm text-gray-500">ID: {userId.slice(-6)}</p>
                    </div>
                  </div>

                  {/* Visit Stats */}
                  <div className="space-y-2 pt-4 border-t border-gray-100">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Scheduled Visits</span>
                      <span className="text-lg font-semibold text-indigo-600">{totalCount}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Confirmed</span>
                      <span className="text-lg font-semibold text-green-600">{confirmedCount}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Pending</span>
                      <span className="text-lg font-semibold text-yellow-600">
                        {totalCount - confirmedCount}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-gray-50">
                      <span className="text-sm text-gray-600">Today's Visits</span>
                      <span className="text-lg font-semibold text-blue-600">{todayVisitsCount}</span>
                    </div>
                  </div>

                  {/* Action Indicator */}
                  <div className="mt-4 text-sm text-gray-500 flex items-center justify-end">
                    <span className="inline-block w-2 h-2 rounded-full bg-indigo-400 mr-2 animate-pulse"></span>
                    Click to view details
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StockistVisitingAdmin;