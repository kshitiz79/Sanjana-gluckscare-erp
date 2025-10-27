// utils/visitUtils.js - Pure utility functions only
import { useState, useEffect } from 'react';

export const dateFilters = [
  { value: 'all', label: 'All Visits' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' }
];

// Helper functions for date filtering
export const getDateRanges = () => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  
  return {
    today: { start: today, end: new Date(today.getTime() + 24 * 60 * 60 * 1000) },
    yesterday: { start: yesterday, end: today },
    week: { start: weekStart, end: new Date() },
    month: { start: monthStart, end: new Date() }
  };
};

export const filterVisitsByDate = (visits, filter) => {
  if (filter === 'all') return visits;
  
  const ranges = getDateRanges();
  const range = ranges[filter];
  
  return visits.filter(visit => {
    const visitDate = new Date(visit.date);
    return visitDate >= range.start && visitDate < range.end;
  });
};

// Sort visits - current date first, then by date descending
export const sortVisits = (visits) => {
  const today = new Date();
  const todayStr = today.toDateString();
  
  return [...visits].sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    
    // Check if visits are today
    const aIsToday = dateA.toDateString() === todayStr;
    const bIsToday = dateB.toDateString() === todayStr;
    
    // Today's visits come first
    if (aIsToday && !bIsToday) return -1;
    if (!aIsToday && bIsToday) return 1;
    
    // Then sort by date descending (most recent first)
    return dateB.getTime() - dateA.getTime();
  });
};

// Check if a visit is today
export const isVisitToday = (visit) => {
  const today = new Date();
  const visitDate = new Date(visit.date);
  return visitDate.toDateString() === today.toDateString();
};

// Get visit counts for each filter
export const getFilterCounts = (allVisits) => {
  return {
    all: allVisits.length,
    today: filterVisitsByDate(allVisits, 'today').length,
    yesterday: filterVisitsByDate(allVisits, 'yesterday').length,
    week: filterVisitsByDate(allVisits, 'week').length,
    month: filterVisitsByDate(allVisits, 'month').length
  };
};

// Custom hook for visit management
export const useVisitManagement = () => {
  const [allVisits, setAllVisits] = useState([]);
  const [filteredVisits, setFilteredVisits] = useState([]);
  const [selectedDateFilter, setSelectedDateFilter] = useState('all');

  // Handle date filter change
  useEffect(() => {
    const filtered = filterVisitsByDate(allVisits, selectedDateFilter);
    setFilteredVisits(sortVisits(filtered));
  }, [selectedDateFilter, allVisits]);

  const initializeVisits = (visits) => {
    const sortedVisits = sortVisits(visits);
    setAllVisits(sortedVisits);
    setFilteredVisits(sortedVisits);
  };

  const getCurrentFilterCounts = () => getFilterCounts(allVisits);

  return {
    allVisits,
    filteredVisits,
    selectedDateFilter,
    setSelectedDateFilter,
    initializeVisits,
    filterCounts: getCurrentFilterCounts()
  };
};

export default {
  dateFilters,
  getDateRanges,
  filterVisitsByDate,
  sortVisits,
  isVisitToday,
  getFilterCounts,
  useVisitManagement
};