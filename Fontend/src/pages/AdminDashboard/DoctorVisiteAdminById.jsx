import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import BASE_URL from '../../BaseUrl/baseUrl';
import {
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
import { 
  getUserName, 
  getDoctorName, 
  getDoctorSpecialization, 
  getVisitDate, 
  getVisitConfirmed, 
  getVisitNotes,
  getVisitId 
} from '../../utils/dataUtils';

const DoctorVisiteAdminById = () => {
  const { userId } = useParams();
  const [allUserVisits, setAllUserVisits] = useState([]);
  const [filteredVisits, setFilteredVisits] = useState([]);
  const [userName, setUserName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDateFilter, setSelectedDateFilter] = useState('today');

  useEffect(() => {
    if (userId) {
      fetch(`${BASE_URL}/api/doctor-visits/user/${userId}`)
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch visits');
          return res.json();
        })
        .then((data) => {
          const sortedData = sortVisits(data);
          setAllUserVisits(sortedData);
          setFilteredVisits(sortedData);
          setUserName(data.length > 0 ? getUserName(data[0]) : 'Unknown User');
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
    }
  }, [userId]);

  // Handle date filter change using shared utility
  useEffect(() => {
    const filtered = filterVisitsByDate(allUserVisits, selectedDateFilter);
    setFilteredVisits(sortVisits(filtered));
  }, [selectedDateFilter, allUserVisits]);

  // Get filter counts using shared utility
  const filterCounts = getFilterCounts(allUserVisits);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <VisitLoadingSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-center bg-red-50 p-4 rounded-lg">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-red-600 font-medium">Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent uppercase">
          Doctor Visits History of {userName}
        </h1>

        {/* Use shared DateFilterTabs component */}
        <DateFilterTabs
          selectedDateFilter={selectedDateFilter}
          setSelectedDateFilter={setSelectedDateFilter}
          filterCounts={filterCounts}
          colorScheme="blue"
        />
      </div>

      {filteredVisits.length === 0 ? (
        <VisitEmptyState
          selectedDateFilter={selectedDateFilter}
          visitType="doctor visits"
          icon="🩺"
        />
      ) : (
        <div className="grid gap-4">
          {filteredVisits.map((visit) => {
            const visitId = getVisitId(visit);
            const visitDate = getVisitDate(visit);
            const isConfirmed = getVisitConfirmed(visit);
            const doctorName = getDoctorName(visit);
            const doctorSpecialization = getDoctorSpecialization(visit);
            const notes = getVisitNotes(visit);
            
            return (
              <div
                key={visitId}
                className={`group bg-white p-5 rounded-xl shadow-sm hover:shadow-md transition-all border ${isVisitToday(visit)
                  ? 'border-blue-200 bg-blue-50/30 ring-2 ring-blue-100'
                  : 'border-gray-100'
                  }`}
              >
                {/* Use shared TodayVisitIndicator component */}
                {isVisitToday(visit) && (
                  <TodayVisitIndicator colorScheme="blue" />
                )}

                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className={`font-medium ${isVisitToday(visit) ? 'text-blue-700' : 'text-gray-700'}`}>
                      {new Date(visitDate).toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${isConfirmed
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                    }`}>
                    {isConfirmed ? 'Confirmed' : 'Pending Confirmation'}
                  </span>
                </div>

                <div className="mb-4">
                  <div className="flex items-center mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="font-semibold text-gray-900">{doctorName}</span>
                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {doctorSpecialization}
                    </span>
                  </div>
                  {notes && (
                    <div className="flex items-start mt-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-gray-600 text-sm leading-relaxed">{notes}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DoctorVisiteAdminById;