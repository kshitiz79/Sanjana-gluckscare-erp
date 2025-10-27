// src/pages/UserDashboard/HolidayCalendarView.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Calendar from '../../components/ui/Calendar/Calendar';
import { leaveApi } from '../../api/leaveApi';
import {
  FiCalendar,
  FiRefreshCw,
  FiFilter,
  FiChevronLeft,
  FiChevronRight,
  FiGlobe,
  FiMapPin,
  FiUsers,
  FiStar
} from 'react-icons/fi';

const HolidayCalendarView = () => {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [filters, setFilters] = useState({
    type: ''
  });

  useEffect(() => {
    fetchHolidays();
  }, [currentYear, filters]);

  const fetchHolidays = async () => {
    try {
      setLoading(true);
      const params = {
        year: currentYear,
        ...filters
      };
      
      const response = await leaveApi.getHolidaysForCalendar(params);
      setHolidays(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch holidays');
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type) => {
    const icons = {
      'National': FiGlobe,
      'Regional': FiMapPin,
      'Religious': FiStar,
      'Company': FiUsers,
      'Optional': FiCalendar
    };
    return icons[type] || FiCalendar;
  };

  const handleEventClick = (event) => {
    setSelectedEvent(event);
  };

  const handleDateClick = (date) => {
    // Optional: Handle date clicks if needed
    console.log('Date clicked:', date);
  };

  const handleFilterChange = (activeFilters) => {
    // Update filters based on calendar component filter changes
    setFilters({ type: activeFilters.length > 0 ? activeFilters[0] : '' });
  };

  // Convert holidays to calendar events
  const calendarEvents = holidays.map(holiday => ({
    id: holiday.id,
    title: holiday.title,
    date: holiday.date,
    type: holiday.type,
    description: holiday.description,
    color: holiday.color,
    isOptional: holiday.isOptional
  }));

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <FiCalendar className="mr-3 text-blue-600" />
            Holiday Calendar
          </h1>
          <p className="text-gray-600 mt-1">View company holidays and important dates</p>
        </div>
        
        <button
          onClick={fetchHolidays}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiRefreshCw className="mr-2 w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Year Filter */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <FiFilter className="text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filter by year:</span>
            </div>
            
            <select
              value={currentYear}
              onChange={(e) => setCurrentYear(parseInt(e.target.value))}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              {[2024, 2025, 2026, 2027].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div className="text-sm text-gray-600">
            Total holidays: {holidays.length}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading holidays...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Calendar Component */}
          <div className="xl:col-span-3">
            <Calendar
              events={calendarEvents}
              onDateClick={handleDateClick}
              onEventClick={handleEventClick}
              eventTypes={['National', 'Regional', 'Religious', 'Company', 'Optional']}
              onFilterChange={handleFilterChange}
              showAddButton={false}
            />
          </div>

          {/* Holiday Details Sidebar */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Holiday Details
            </h3>
            
            {selectedEvent ? (
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {React.createElement(getTypeIcon(selectedEvent.type), { className: "w-5 h-5 text-gray-500" })}
                      <h4 className="font-medium text-gray-900">{selectedEvent.title}</h4>
                    </div>
                    {selectedEvent.isOptional && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                        Optional
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-medium">
                        {new Date(selectedEvent.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Type:</span>
                      <span className={`px-2 py-1 rounded text-xs text-white`} 
                            style={{ backgroundColor: selectedEvent.color }}>
                        {selectedEvent.type}
                      </span>
                    </div>
                    
                    {selectedEvent.description && (
                      <div className="pt-2 border-t">
                        <span className="text-gray-600 block mb-1">Description:</span>
                        <p className="text-gray-900">{selectedEvent.description}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <FiCalendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Click on a holiday to view details</p>
              </div>
            )}

            {/* Holiday Summary */}
            <div className="mt-6 pt-6 border-t">
              <h4 className="font-medium text-gray-900 mb-3">{currentYear} Summary</h4>
              <div className="space-y-2">
                {['National', 'Regional', 'Religious', 'Company', 'Optional'].map(type => {
                  const count = holidays.filter(h => h.type === type).length;
                  const IconComponent = getTypeIcon(type);
                  return count > 0 ? (
                    <div key={type} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center space-x-2">
                        <IconComponent className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-700">{type}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{count}</span>
                    </div>
                  ) : null;
                })}
              </div>
            </div>

            {/* Upcoming Holidays */}
            <div className="mt-6 pt-6 border-t">
              <h4 className="font-medium text-gray-900 mb-3">Upcoming</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {holidays
                  .filter(holiday => new Date(holiday.date) >= new Date())
                  .slice(0, 5)
                  .map((holiday) => {
                    const IconComponent = getTypeIcon(holiday.type);
                    return (
                      <div 
                        key={holiday.id} 
                        className="p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => setSelectedEvent({
                          id: holiday.id,
                          title: holiday.title,
                          date: holiday.date,
                          type: holiday.type,
                          description: holiday.description,
                          color: holiday.color,
                          isOptional: holiday.isOptional
                        })}
                      >
                        <div className="flex items-center space-x-2 mb-1">
                          <IconComponent className="w-3 h-3 text-gray-500" />
                          <div className="font-medium text-sm text-gray-900 truncate">{holiday.title}</div>
                        </div>
                        <div className="text-xs text-gray-600">
                          {new Date(holiday.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HolidayCalendarView;