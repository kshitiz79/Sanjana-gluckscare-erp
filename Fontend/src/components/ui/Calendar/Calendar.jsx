// src/components/Calendar/Calendar.jsx
import React, { useState, useEffect } from 'react';
import { 
  FiChevronLeft, 
  FiChevronRight, 
  FiCalendar,
  FiPlus,
  FiFilter
} from 'react-icons/fi';

const Calendar = ({ 
  events = [], 
  onDateClick, 
  onEventClick,
  onAddEvent,
  showAddButton = false,
  highlightToday = true,
  eventTypes = [],
  onFilterChange
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [activeFilters, setActiveFilters] = useState([]);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const today = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Get first day of month and number of days
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
  const firstDayWeekday = firstDayOfMonth.getDay();
  const daysInMonth = lastDayOfMonth.getDate();

  // Get previous month's last days
  const prevMonth = new Date(currentYear, currentMonth - 1, 0);
  const daysInPrevMonth = prevMonth.getDate();

  // Generate calendar days
  const calendarDays = [];

  // Previous month's days
  for (let i = firstDayWeekday - 1; i >= 0; i--) {
    calendarDays.push({
      day: daysInPrevMonth - i,
      isCurrentMonth: false,
      isPrevMonth: true,
      date: new Date(currentYear, currentMonth - 1, daysInPrevMonth - i)
    });
  }

  // Current month's days
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push({
      day,
      isCurrentMonth: true,
      isPrevMonth: false,
      date: new Date(currentYear, currentMonth, day)
    });
  }

  // Next month's days to fill the grid
  const remainingDays = 42 - calendarDays.length; // 6 rows × 7 days
  for (let day = 1; day <= remainingDays; day++) {
    calendarDays.push({
      day,
      isCurrentMonth: false,
      isPrevMonth: false,
      date: new Date(currentYear, currentMonth + 1, day)
    });
  }

  // Filter events based on active filters
  const filteredEvents = events.filter(event => {
    if (activeFilters.length === 0) return true;
    return activeFilters.includes(event.type);
  });

  // Get events for a specific date
  const getEventsForDate = (date) => {
    return filteredEvents.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  // Check if date is today
  const isToday = (date) => {
    return date.toDateString() === today.toDateString();
  };

  // Check if date is selected
  const isSelected = (date) => {
    return selectedDate && date.toDateString() === selectedDate.toDateString();
  };

  // Check if date is weekend
  const isWeekend = (date) => {
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
  };

  // Navigate months
  const goToPrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  // Handle date click
  const handleDateClick = (date, dayInfo) => {
    setSelectedDate(date);
    if (onDateClick) {
      onDateClick(date, dayInfo, getEventsForDate(date));
    }
  };

  // Handle filter toggle
  const toggleFilter = (type) => {
    const newFilters = activeFilters.includes(type)
      ? activeFilters.filter(f => f !== type)
      : [...activeFilters, type];
    
    setActiveFilters(newFilters);
    if (onFilterChange) {
      onFilterChange(newFilters);
    }
  };

  // Get event type colors
  const getEventTypeColor = (type) => {
    const colors = {
      'National': 'bg-red-500',
      'Regional': 'bg-orange-500',
      'Religious': 'bg-purple-500',
      'Company': 'bg-blue-500',
      'Optional': 'bg-yellow-500',
      'Leave': 'bg-green-500',
      'Meeting': 'bg-indigo-500',
      'Birthday': 'bg-pink-500'
    };
    return colors[type] || 'bg-gray-500';
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* Calendar Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={goToPrevMonth}
              className="p-2 hover:bg-blue-500 rounded-lg transition-colors"
            >
              <FiChevronLeft className="w-5 h-5" />
            </button>
            
            <h2 className="text-xl font-semibold">
              {months[currentMonth]} {currentYear}
            </h2>
            
            <button
              onClick={goToNextMonth}
              className="p-2 hover:bg-blue-500 rounded-lg transition-colors"
            >
              <FiChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={goToToday}
              className="px-3 py-1 bg-blue-500 hover:bg-blue-400 rounded-lg text-sm transition-colors"
            >
              Today
            </button>
            
            {showAddButton && (
              <button
                onClick={onAddEvent}
                className="flex items-center px-3 py-1 bg-green-500 hover:bg-green-400 rounded-lg text-sm transition-colors"
              >
                <FiPlus className="w-4 h-4 mr-1" />
                Add Event
              </button>
            )}
          </div>
        </div>

        {/* Event Type Filters */}
        {eventTypes.length > 0 && (
          <div className="flex items-center space-x-2 flex-wrap">
            <FiFilter className="w-4 h-4" />
            <span className="text-sm">Filters:</span>
            {eventTypes.map(type => (
              <button
                key={type}
                onClick={() => toggleFilter(type)}
                className={`px-2 py-1 rounded text-xs transition-colors ${
                  activeFilters.includes(type)
                    ? 'bg-white text-blue-600'
                    : 'bg-blue-500 hover:bg-blue-400 text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 bg-gray-50 border-b">
        {daysOfWeek.map(day => (
          <div key={day} className="p-3 text-center text-sm font-medium text-gray-600">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7">
        {calendarDays.map((dayInfo, index) => {
          const dayEvents = getEventsForDate(dayInfo.date);
          const isTodayDate = highlightToday && isToday(dayInfo.date);
          const isSelectedDate = isSelected(dayInfo.date);
          const isWeekendDate = isWeekend(dayInfo.date);

          return (
            <div
              key={index}
              onClick={() => handleDateClick(dayInfo.date, dayInfo)}
              className={`
                min-h-[100px] p-2 border-b border-r border-gray-200 cursor-pointer transition-colors
                ${!dayInfo.isCurrentMonth ? 'bg-gray-50 text-gray-400' : 'bg-white hover:bg-gray-50'}
                ${isTodayDate ? 'bg-blue-50 border-blue-200' : ''}
                ${isSelectedDate ? 'bg-blue-100 border-blue-300' : ''}
                ${isWeekendDate && dayInfo.isCurrentMonth ? 'bg-red-50' : ''}
              `}
            >
              {/* Day Number */}
              <div className="flex items-center justify-between mb-1">
                <span className={`
                  text-sm font-medium
                  ${!dayInfo.isCurrentMonth ? 'text-gray-400' : 'text-gray-900'}
                  ${isTodayDate ? 'text-blue-600 font-bold' : ''}
                  ${isWeekendDate && dayInfo.isCurrentMonth ? 'text-red-600' : ''}
                `}>
                  {dayInfo.day}
                </span>
                
                {/* Weekend indicator */}
                {isWeekendDate && dayInfo.isCurrentMonth && (
                  <span className="text-xs text-red-500 font-medium">
                    {dayInfo.date.getDay() === 0 ? 'Sun' : 'Sat'}
                  </span>
                )}
              </div>

              {/* Events */}
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((event, eventIndex) => (
                  <div
                    key={eventIndex}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onEventClick) onEventClick(event);
                    }}
                    className={`
                      px-2 py-1 rounded text-xs text-white cursor-pointer hover:opacity-80 transition-opacity
                      ${getEventTypeColor(event.type)}
                    `}
                    title={event.title}
                  >
                    <div className="truncate font-medium">{event.title}</div>
                    {event.time && (
                      <div className="text-xs opacity-90">{event.time}</div>
                    )}
                  </div>
                ))}
                
                {/* More events indicator */}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-gray-500 font-medium">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Calendar Footer */}
      <div className="bg-gray-50 p-3 border-t">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-red-100 rounded"></div>
              <span>Weekend</span>
            </div>
            {highlightToday && (
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-blue-100 rounded"></div>
                <span>Today</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-1">
            <FiCalendar className="w-4 h-4" />
            <span>{filteredEvents.length} events this month</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calendar;