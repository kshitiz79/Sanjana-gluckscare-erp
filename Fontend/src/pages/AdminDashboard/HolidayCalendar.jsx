// src/pages/AdminDashboard/HolidayCalendar.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Calendar from '../../components/ui/Calendar/Calendar';
import { leaveApi } from '../../api/leaveApi';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiCalendar,
  FiGlobe,
  FiMapPin,
  FiUsers,
  FiStar
} from 'react-icons/fi';

const HolidayCalendar = () => {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const [formData, setFormData] = useState({
    name: '',
    date: '',
    type: 'Company',
    description: '',
    isRecurring: false,
    recurringType: null,
    isOptional: false,
    color: '#EF4444'
  });

  const holidayTypes = ['National', 'Regional', 'Religious', 'Company', 'Optional'];
  const recurringTypes = ['Yearly', 'Monthly', 'Weekly'];

  useEffect(() => {
    fetchHolidays();
  }, [currentYear]);

  const fetchHolidays = async () => {
    try {
      setLoading(true);
      const response = await leaveApi.getHolidaysForCalendar({ year: currentYear });
      setHolidays(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch holidays');
      console.error('Error fetching holidays:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Clean up form data before sending
      const cleanedFormData = {
        ...formData,
        recurringType: formData.recurringType === '' ? null : formData.recurringType
      };
      
      if (editingHoliday) {
        await leaveApi.updateHoliday(editingHoliday.id, cleanedFormData);
        toast.success('Holiday updated successfully');
      } else {
        await leaveApi.createHoliday(cleanedFormData);
        toast.success('Holiday created successfully');
      }
      
      setShowModal(false);
      setEditingHoliday(null);
      resetForm();
      fetchHolidays();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save holiday');
    }
  };

  const handleEdit = (holiday) => {
    setEditingHoliday(holiday);
    setFormData({
      name: holiday.title,
      date: new Date(holiday.date).toISOString().split('T')[0],
      type: holiday.type,
      description: holiday.description || '',
      isRecurring: holiday.isRecurring || false,
      recurringType: holiday.recurringType || null,
      isOptional: holiday.isOptional || false,
      color: holiday.color || '#EF4444'
    });
    setShowModal(true);
  };

  const handleDelete = async (holidayId) => {
    if (window.confirm('Are you sure you want to delete this holiday?')) {
      try {
        await leaveApi.deleteHoliday(holidayId);
        toast.success('Holiday deleted successfully');
        fetchHolidays();
      } catch (error) {
        toast.error('Failed to delete holiday');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      date: '',
      type: 'Company',
      description: '',
      isRecurring: false,
      recurringType: null,
      isOptional: false,
      color: '#EF4444'
    });
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setFormData(prev => ({
      ...prev,
      date: date.toISOString().split('T')[0]
    }));
    setShowModal(true);
  };

  const handleEventClick = (event) => {
    handleEdit(event);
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

  // Convert holidays to calendar events
  const calendarEvents = holidays.map(holiday => ({
    id: holiday.id,
    title: holiday.title,
    date: holiday.date,
    type: holiday.type,
    description: holiday.description,
    color: holiday.color,
    isOptional: holiday.isOptional,
    isRecurring: holiday.isRecurring
  }));

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <FiCalendar className="mr-3 text-blue-600" />
            Holiday Calendar Management
          </h1>
          <p className="text-gray-600 mt-1">Manage company holidays and events</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={currentYear}
            onChange={(e) => setCurrentYear(parseInt(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            {[2024, 2025, 2026, 2027].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FiPlus className="mr-2 w-4 h-4" />
            Add Holiday
          </button>
        </div>
      </div>

      {/* Calendar */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3">
          <Calendar
            events={calendarEvents}
            onDateClick={handleDateClick}
            onEventClick={handleEventClick}
            eventTypes={holidayTypes}
            showAddButton={false}
          />
        </div>

        {/* Holiday List Sidebar */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Holidays {currentYear}
          </h3>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {holidays.map((holiday) => {
              const IconComponent = getTypeIcon(holiday.type);
              return (
                <div
                  key={holiday.id}
                  className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <IconComponent className="w-4 h-4 text-gray-500" />
                        <h4 className="font-medium text-gray-900">{holiday.title}</h4>
                        {holiday.isOptional && (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                            Optional
                          </span>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-1">
                        {new Date(holiday.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded text-xs text-white`} 
                              style={{ backgroundColor: holiday.color }}>
                          {holiday.type}
                        </span>
                        {holiday.isRecurring && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            Recurring
                          </span>
                        )}
                      </div>
                      
                      {holiday.description && (
                        <p className="text-xs text-gray-500 mt-1">{holiday.description}</p>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-1 ml-2">
                      <button
                        onClick={() => handleEdit(holiday)}
                        className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                        title="Edit Holiday"
                      >
                        <FiEdit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(holiday.id)}
                        className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                        title="Delete Holiday"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add/Edit Holiday Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingHoliday ? 'Edit Holiday' : 'Add New Holiday'}
              </h3>
              
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Holiday Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="Enter holiday name"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    {holidayTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Color
                  </label>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({...formData, color: e.target.value})}
                    className="w-full h-10 border border-gray-300 rounded-md"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows="3"
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="Optional description"
                  />
                </div>

                <div className="mb-4 space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isOptional}
                      onChange={(e) => setFormData({...formData, isOptional: e.target.checked})}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Optional Holiday</span>
                  </label>
                  
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isRecurring}
                      onChange={(e) => setFormData({
                        ...formData, 
                        isRecurring: e.target.checked,
                        recurringType: e.target.checked ? formData.recurringType : null
                      })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Recurring Holiday</span>
                  </label>
                </div>

                {formData.isRecurring && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Recurring Type
                    </label>
                    <select
                      value={formData.recurringType || ''}
                      onChange={(e) => setFormData({...formData, recurringType: e.target.value || null})}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="">Select recurring type</option>
                      {recurringTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingHoliday(null);
                      resetForm();
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    {editingHoliday ? 'Update Holiday' : 'Add Holiday'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HolidayCalendar;