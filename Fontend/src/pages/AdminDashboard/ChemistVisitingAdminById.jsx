import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import BASE_URL from '../../BaseUrl/baseUrl';
import { 
  dateFilters,
  filterVisitsByDate,
  sortVisits,
  isVisitToday,
  getFilterCounts
} from './../../utils/visitUtils'; 
import { 
  DateFilterTabs, 
  TodayVisitIndicator, 
  VisitLoadingSkeleton, 
  VisitEmptyState
} from './../../components/partners/common/VisitComponents';

const ChemistVisitingAdminById = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [allVisits, setAllVisits] = useState([]);
  const [filteredVisits, setFilteredVisits] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDateFilter, setSelectedDateFilter] = useState('today');

  useEffect(() => {
    fetchUserVisits();
  }, [userId]);

  // Handle date filter change using shared utility
  useEffect(() => {
    const filtered = filterVisitsByDate(allVisits, selectedDateFilter);
    setFilteredVisits(sortVisits(filtered));
  }, [selectedDateFilter, allVisits]);

  const fetchUserVisits = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json'
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Fetch all visits and filter by user
      const response = await fetch(`${BASE_URL}/api/chemists/visits`, { headers });
      if (!response.ok) {
        throw new Error(`Failed to fetch visits: ${response.status} ${response.statusText}`);
      }
      const responseData = await response.json();
      
      // Handle different response formats
      const allVisitsData = Array.isArray(responseData) ? responseData : 
                           (responseData.data && Array.isArray(responseData.data)) ? responseData.data : 
                           [];
      
      // Filter visits for this specific user
      const userVisits = allVisitsData.filter(visit => visit.user && visit.user._id === userId);
      const sortedVisits = sortVisits(userVisits);
      
      setAllVisits(sortedVisits);
      setFilteredVisits(sortedVisits);
      
      if (userVisits.length > 0) {
        setUser(userVisits[0].user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Get filter counts using shared utility
  const filterCounts = getFilterCounts(allVisits);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <VisitLoadingSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/admin-dashboard/chemist-visiting')}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Back to Chemist Visits
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
     
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent uppercase">
            Chemist Visits History  {user ? `${user.name} ` : 'User Details'}
          </h1>
          <p className="text-gray-600 mb-6">
           
          </p>

          {/* Use shared DateFilterTabs component */}
          <DateFilterTabs 
            selectedDateFilter={selectedDateFilter}
            setSelectedDateFilter={setSelectedDateFilter}
            filterCounts={filterCounts}
            colorScheme="purple"
          />
        </div>

        {/* Visits List */}
        {filteredVisits.length === 0 ? (
          <VisitEmptyState 
            selectedDateFilter={selectedDateFilter}
            visitType="chemist visits"
            icon="💊"
          />
        ) : (
          <div className="grid gap-6">
            {filteredVisits.map((visit) => (
              <div
                key={visit._id}
                className={`bg-white rounded-xl shadow-lg p-6 transform transition-all duration-300 hover:shadow-sm ${
                  isVisitToday(visit) 
                    ? 'border-2 border-purple-200 bg-purple-50/30 ring-2 ring-purple-100' 
                    : 'border border-gray-100'
                }`}
              >
                {/* Use shared TodayVisitIndicator component */}
                {isVisitToday(visit) && (
                  <TodayVisitIndicator colorScheme="purple" />
                )}

                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className={`text-xl font-semibold mb-2 ${isVisitToday(visit) ? 'text-purple-900' : 'text-gray-900'}`}>
                      {visit.chemist?.firmName || 'Unknown Chemist'}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Contact Person:</span> {visit.chemist?.contactPersonName || 'N/A'}
                      </div>
                      <div>
                        <span className="font-medium">Mobile:</span> {visit.chemist?.mobileNo || 'N/A'}
                      </div>
                      <div>
                        <span className="font-medium">Address:</span> {visit.chemist?.address || 'N/A'}
                      </div>
                      <div>
                        <span className="font-medium">Drug License:</span> {visit.chemist?.drugLicenseNumber || 'N/A'}
                      </div>
                    </div>
                  </div>
                  <div className="ml-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      visit.confirmed 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {visit.confirmed ? 'Confirmed' : 'Pending'}
                    </span>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Scheduled Date:</span>
                      <p className={`${isVisitToday(visit) ? 'text-purple-900 font-medium' : 'text-gray-900'}`}>
                        {new Date(visit.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Visit Notes:</span>
                      <p className="text-gray-900">{visit.notes || 'No notes provided'}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Created:</span>
                      <p className="text-gray-900">
                        {new Date(visit.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {visit.confirmed && visit.latitude && visit.longitude && (
                    <div className="mt-4 p-3 bg-green-50 rounded-lg">
                      <h4 className="font-medium text-green-800 mb-2">Visit Confirmation Details</h4>
                      <div className="text-sm text-green-700">
                        <p>Confirmed at coordinates: {visit.latitude.toFixed(6)}, {visit.longitude.toFixed(6)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChemistVisitingAdminById;