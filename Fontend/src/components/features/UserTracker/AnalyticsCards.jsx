// src/components/UserTracker/AnalyticsCards.jsx
import React from 'react';

const AnalyticsCards = ({ locationHistory, locationAnalytics }) => {
  const formatDistance = (distance) => {
    return distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(2)}km`;
  };

  if (!locationAnalytics) return null;

  const statsCards = [
    {
      value: locationHistory.locations?.length || 0,
      label: 'Location Points',
      color: 'blue',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      borderColor: 'border-blue-100'
    },
    {
      value: formatDistance(locationAnalytics.totalDistance),
      label: 'Distance',
      color: 'green',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      borderColor: 'border-green-100'
    },
    {
      value: `${locationAnalytics.averageSpeed.toFixed(1)} km/h`,
      label: 'Avg Speed',
      color: 'purple',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      borderColor: 'border-purple-100'
    },
    {
      value: `${locationAnalytics.maxSpeed.toFixed(1)} km/h`,
      label: 'Max Speed',
      color: 'orange',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
      borderColor: 'border-orange-100'
    },
    {
      value: `${locationAnalytics.timeActive.toFixed(1)}h`,
      label: 'Active Time',
      color: 'indigo',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-600',
      borderColor: 'border-indigo-100'
    },
    {
      value: locationAnalytics.visitedAreas.length,
      label: 'Areas Visited',
      color: 'gray',
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-600',
      borderColor: 'border-gray-100'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {statsCards.map((card, index) => (
        <div key={index} className={`${card.bgColor} p-3 rounded-lg border ${card.borderColor}`}>
          <div className={`text-lg font-bold ${card.textColor}`}>
            {card.value}
          </div>
          <div className={`text-xs ${card.textColor.replace('600', '800')}`}>
            {card.label}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AnalyticsCards;