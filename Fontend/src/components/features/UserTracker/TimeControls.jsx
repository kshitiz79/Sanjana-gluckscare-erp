// src/components/UserTracker/TimeControls.jsx
import React from 'react';
import { FiClock, FiCalendar, FiWatch, FiFilter } from 'react-icons/fi';

const TimeControls = ({
  timePeriod,
  setTimePeriod,
  selectedDate,
  setSelectedDate,
  customStartDate,
  setCustomStartDate,
  customEndDate,
  setCustomEndDate
}) => {
  const timePeriodOptions = [
    { value: 'today', label: 'Today', icon: FiCalendar },
    { value: '12h', label: 'Last 12h', icon: FiWatch },
    { value: '24h', label: 'Last 24h', icon: FiClock },
    { value: 'custom', label: 'Custom', icon: FiFilter }
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center space-x-2">
        <FiClock className="text-gray-500" />
        <span className="text-sm font-medium text-gray-700">Time Period:</span>
        
        <div className="flex items-center space-x-1">
          {timePeriodOptions.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setTimePeriod(value)}
              className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                timePeriod === value
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-3 h-3 mr-1" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Date Controls */}
      <div className="flex items-center space-x-3">
        {timePeriod === 'today' && (
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        )}
        
        {timePeriod === 'custom' && (
          <div className="flex items-center space-x-2">
            <input
              type="datetime-local"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Start"
            />
            <span className="text-gray-400">to</span>
            <input
              type="datetime-local"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="End"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default TimeControls;