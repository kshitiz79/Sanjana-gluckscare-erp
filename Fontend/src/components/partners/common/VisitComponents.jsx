// components/shared/VisitComponents.jsx - Shared React components
import React from 'react';
import { dateFilters } from './../../../utils/visitUtils';

// Shared Date Filter Component
export const DateFilterTabs = ({ 
  selectedDateFilter, 
  setSelectedDateFilter, 
  filterCounts,
  colorScheme = 'blue' 
}) => {
  const getColorClasses = (isSelected) => {
    const colorMap = {
      blue: isSelected 
        ? 'bg-blue-600 text-white' 
        : 'text-gray-600 hover:bg-gray-100',
      indigo: isSelected 
        ? 'bg-indigo-600 text-white' 
        : 'text-gray-600 hover:bg-gray-100',
      purple: isSelected 
        ? 'bg-purple-600 text-white' 
        : 'text-gray-600 hover:bg-gray-100'
    };
    return colorMap[colorScheme] || colorMap.blue;
  };

  const getBadgeClasses = (isSelected) => {
    const colorMap = {
      blue: isSelected 
        ? 'bg-blue-700 text-blue-100' 
        : 'bg-gray-200 text-gray-700',
      indigo: isSelected 
        ? 'bg-indigo-700 text-indigo-100' 
        : 'bg-gray-200 text-gray-700',
      purple: isSelected 
        ? 'bg-purple-700 text-purple-100' 
        : 'bg-gray-200 text-gray-700'
    };
    return colorMap[colorScheme] || colorMap.blue;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-2">
      <div className="flex flex-wrap gap-2">
        {dateFilters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setSelectedDateFilter(filter.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center ${
              getColorClasses(selectedDateFilter === filter.value)
            }`}
          >
            {filter.label}
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
              getBadgeClasses(selectedDateFilter === filter.value)
            }`}>
              {filterCounts[filter.value]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

// Shared Today's Visit Indicator Component
export const TodayVisitIndicator = ({ colorScheme = 'blue' }) => {
  const getColorClasses = () => {
    const colorMap = {
      blue: 'bg-blue-500 text-blue-600',
      indigo: 'bg-indigo-500 text-indigo-600',
      purple: 'bg-purple-500 text-purple-600'
    };
    return colorMap[colorScheme] || colorMap.blue;
  };

  const [bgColor, textColor] = getColorClasses().split(' ');

  return (
    <div className="flex items-center mb-3">
      <div className={`h-2 w-2 ${bgColor} rounded-full mr-2 animate-pulse`}></div>
      <span className={`${textColor} font-medium text-sm uppercase tracking-wide`}>
        Today's Visit
      </span>
    </div>
  );
};

// Shared Loading Skeleton Component
export const VisitLoadingSkeleton = () => (
  <div className="animate-pulse">
    <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
    <div className="h-12 bg-gray-200 rounded w-full mb-4"></div>
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded-xl shadow-lg p-6">
          <div className="h-6 bg-gray-100 rounded w-1/3 mb-4"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-100 rounded w-full"></div>
            <div className="h-4 bg-gray-100 rounded w-2/3"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Shared Empty State Component
export const VisitEmptyState = ({ 
  selectedDateFilter, 
  visitType = 'visits',
  icon = '📅'
}) => (
  <div className="text-center py-12 bg-white rounded-xl shadow-md">
    <div className="text-4xl mb-4">{icon}</div>
    <p className="text-gray-600 text-lg">No {visitType} found</p>
    <p className="text-gray-500 mt-2">
      {selectedDateFilter === 'all' 
        ? `This user hasn't scheduled any ${visitType} yet`
        : `No visits found for the selected time period: ${dateFilters.find(f => f.value === selectedDateFilter)?.label}.`
      }
    </p>
  </div>
);