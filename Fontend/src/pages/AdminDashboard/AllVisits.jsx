import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import BASE_URL from '../../BaseUrl/baseUrl';
import ExcelJS from 'exceljs';
import FileSaver from 'file-saver';
import {
  FiCalendar,
  FiUser,
  FiMapPin,
  FiEye,
  FiCheck,
  FiX,
  FiClock,
  FiSearch,
  FiFilter,
  FiRefreshCw,
  FiAlertCircle,
  FiUsers,
  FiTrendingUp,
  FiFileText,
  FiDownload
} from 'react-icons/fi';

const AllVisits = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [userNameFilter, setUserNameFilter] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [filteredVisits, setFilteredVisits] = useState([]);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [stats, setStats] = useState({
    totalVisits: 0,
    submittedVisits: 0,
    approvedVisits: 0,
    rejectedVisits: 0
  });

  // Fetch visits from API
  const fetchVisits = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${BASE_URL}/api/visits`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch visits');
      }

      const data = await response.json();
      setVisits(data.visits || []);
      setFilteredVisits(data.visits || []);
    } catch (err) {
      console.error('Error fetching visits:', err);
      setError(err.message || 'Failed to load visits');
    } finally {
      setLoading(false);
    }
  };

  // Fetch visit statistics
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${BASE_URL}/api/visits/stats/overview`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  // Update visit status
  const updateVisitStatus = async (visitId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${BASE_URL}/api/visits/${visitId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error('Failed to update visit status');
      }

      // Update local state
      setVisits(prev => prev.map(visit =>
        visit._id === visitId ? { ...visit, status: newStatus } : visit
      ));
      setFilteredVisits(prev => prev.map(visit =>
        visit._id === visitId ? { ...visit, status: newStatus } : visit
      ));

      alert(`Visit status updated to ${newStatus}`);
    } catch (err) {
      console.error('Error updating visit status:', err);
      alert('Failed to update visit status');
    }
  };

  // Filter visits based on search and filters
  useEffect(() => {
    let filtered = visits;

    // Search filter
    if (searchTerm.trim() !== '') {
      filtered = filtered.filter(visit =>
        visit.representativeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        visit.doctorChemistName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        visit.areaTerritory?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        visit.specialisation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        visit.purposeOfVisit?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        visit.keyDiscussionPoints?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (Array.isArray(visit.productsPromoted)
          ? visit.productsPromoted.some(product =>
            (typeof product === 'object' ? product.name : product)
              ?.toLowerCase().includes(searchTerm.toLowerCase())
          )
          : visit.productsPromoted?.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(visit => visit.status === statusFilter);
    }

    // User name filter
    if (userNameFilter) {
      filtered = filtered.filter(visit =>
        visit.representativeName?.toLowerCase().includes(userNameFilter.toLowerCase())
      );
    }

    // Area filter
    if (areaFilter) {
      filtered = filtered.filter(visit =>
        visit.areaTerritory?.toLowerCase().includes(areaFilter.toLowerCase())
      );
    }

    // Doctor filter
    if (doctorFilter) {
      filtered = filtered.filter(visit =>
        visit.doctorChemistName?.toLowerCase().includes(doctorFilter.toLowerCase())
      );
    }

    setFilteredVisits(filtered);
  }, [searchTerm, statusFilter, userNameFilter, areaFilter, doctorFilter, visits]);

  // Load data on component mount
  useEffect(() => {
    fetchVisits();
    fetchStats();
  }, []);

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'submitted': return 'text-blue-600 bg-blue-100';
      case 'draft': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  // Export to Excel function
  const exportToExcel = async () => {
    try {
      // Create a new workbook and worksheet
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Visit Reports');
      
      // Define columns
      const columns = [
        { header: 'S.No', key: 'sno', width: 8 },
        { header: 'Representative Name', key: 'representativeName', width: 20 },
        { header: 'Area/Territory', key: 'areaTerritory', width: 20 },
        { header: 'Visited with Coworker', key: 'visitedWithCoworker', width: 20 },
        { header: 'Doctor/Chemist Name', key: 'doctorChemistName', width: 25 },
        { header: 'Specialisation', key: 'specialisation', width: 20 },
        { header: 'Total Number of Visits', key: 'totalNumberOfVisits', width: 15 },
        { header: 'Purpose of Visit', key: 'purposeOfVisit', width: 30 },
        { header: 'Products Promoted', key: 'productsPromoted', width: 30 },
        { header: 'Key Discussion Points', key: 'keyDiscussionPoints', width: 40 },
        { header: 'Doctor Interest Level', key: 'doctorInterestLevel', width: 18 },
        { header: 'Doctor Queries', key: 'doctorQueries', width: 30 },
        { header: 'Expected Monthly Volume', key: 'expectedMonthlyVolume', width: 20 },
        { header: 'Products Agreed to Prescribe', key: 'productsAgreedToPrescribe', width: 30 },
        { header: 'Products Not Agreed to Prescribe', key: 'productsNotAgreedToPrescribe', width: 30 },
        { header: 'Actual Orders/Sales', key: 'actualOrdersSales', width: 20 },
        { header: 'Competitor Brands', key: 'competitorBrands', width: 25 },
        { header: 'Reasons for Preferring Competitor', key: 'reasonsForPreferringCompetitor', width: 35 },
        { header: 'Market Feedback', key: 'marketFeedback', width: 30 },
        { header: 'Challenges Faced', key: 'challengesFaced', width: 30 },
        { header: 'Additional Notes', key: 'additionalNotes', width: 35 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Created Date', key: 'createdDate', width: 15 },
        { header: 'Last Updated', key: 'lastUpdated', width: 15 }
      ];
      
      worksheet.columns = columns;
      
      // Style the header row
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
      
      // Add data rows
      filteredVisits.forEach((visit, index) => {
        worksheet.addRow({
          sno: index + 1,
          representativeName: visit.representativeName || 'N/A',
          areaTerritory: visit.areaTerritory || 'N/A',
          visitedWithCoworker: typeof visit.visitedWithCoworker === 'object'
            ? visit.visitedWithCoworker.name || 'None'
            : visit.visitedWithCoworker || 'None',
          doctorChemistName: visit.doctorChemistName || 'N/A',
          specialisation: visit.specialisation || 'N/A',
          totalNumberOfVisits: visit.totalNumberOfVisits || 1,
          purposeOfVisit: visit.purposeOfVisit || 'N/A',
          productsPromoted: Array.isArray(visit.productsPromoted)
            ? visit.productsPromoted.map(product =>
              typeof product === 'object' ? product.name : product
            ).join(', ')
            : visit.productsPromoted || 'None',
          keyDiscussionPoints: visit.keyDiscussionPoints || 'N/A',
          doctorInterestLevel: visit.doctorInterestLevel || 'N/A',
          doctorQueries: visit.doctorQueries || 'None',
          expectedMonthlyVolume: visit.expectedMonthlyVolume || 'Not specified',
          productsAgreedToPrescribe: Array.isArray(visit.productsAgreedToPrescribe)
            ? visit.productsAgreedToPrescribe.map(product =>
              typeof product === 'object' ? product.name : product
            ).join(', ')
            : visit.productsAgreedToPrescribe || 'None',
          productsNotAgreedToPrescribe: Array.isArray(visit.productsNotAgreedToPrescribe)
            ? visit.productsNotAgreedToPrescribe.map(product =>
              typeof product === 'object' ? product.name : product
            ).join(', ')
            : visit.productsNotAgreedToPrescribe || 'None',
          actualOrdersSales: visit.actualOrdersSales || 'Not specified',
          competitorBrands: visit.competitorBrands || 'None',
          reasonsForPreferringCompetitor: visit.reasonsForPreferringCompetitor || 'None',
          marketFeedback: visit.marketFeedback || 'None',
          challengesFaced: visit.challengesFaced || 'None',
          additionalNotes: visit.additionalNotes || 'None',
          status: visit.status || 'draft',
          createdDate: visit.createdAt ? formatDate(visit.createdAt) : 'Unknown',
          lastUpdated: visit.updatedAt ? formatDate(visit.updatedAt) : 'Unknown'
        });
      });
      
      // Generate buffer and save file
      const currentDate = new Date().toISOString().split('T')[0];
      const filename = `Visit_Reports_${currentDate}.xlsx`;
      
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      FileSaver.saveAs(blob, filename);
      
      // Show success message
      alert(`Excel file "${filename}" has been downloaded successfully!`);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export data to Excel. Please try again.');
    }
  };

  // Download filtered visits as CSV
  const downloadCSV = () => {
    if (filteredVisits.length === 0) {
      alert('No visits to download');
      return;
    }

    const headers = [
      'Representative Name',
      'Area/Territory',
      'Doctor/Chemist Name',
      'Specialisation',
      'Total Number of Visits',
      'Purpose of Visit',
      'Products Promoted',
      'Key Discussion Points',
      'Doctor Interest Level',
      'Expected Monthly Volume',
      'Actual Orders/Sales',
      'Coworker',
      'Doctor Queries',
      'Challenges Faced',
      'Additional Notes',
      'Status',
      'Created Date'
    ];

    const csvContent = [
      headers.join(','),
      ...filteredVisits.map(visit => [
        `"${visit.representativeName || ''}"`,
        `"${visit.areaTerritory || ''}"`,
        `"${visit.doctorChemistName || ''}"`,
        `"${visit.specialisation || ''}"`,
        `"${visit.totalNumberOfVisits || 1}"`,
        `"${visit.purposeOfVisit || ''}"`,
        `"${Array.isArray(visit.productsPromoted)
          ? visit.productsPromoted.map(product =>
            typeof product === 'object' ? product.name : product
          ).join('; ')
          : visit.productsPromoted || ''}"`,
        `"${visit.keyDiscussionPoints || ''}"`,
        `"${visit.doctorInterestLevel || ''}"`,
        `"${visit.expectedMonthlyVolume || ''}"`,
        `"${visit.actualOrdersSales || ''}"`,
        `"${typeof visit.visitedWithCoworker === 'object'
          ? visit.visitedWithCoworker?.name || ''
          : visit.visitedWithCoworker || ''}"`,
        `"${visit.doctorQueries || ''}"`,
        `"${visit.challengesFaced || ''}"`,
        `"${visit.additionalNotes || ''}"`,
        `"${visit.status || ''}"`,
        `"${visit.createdAt ? formatDate(visit.createdAt) : ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `visits_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setUserNameFilter('');
    setAreaFilter('');
    setDoctorFilter('');
  };

  // Visit Detail Modal
  const VisitDetailModal = ({ visit, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Visit Details</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Visit Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Visit Information</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <FiUser className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-sm text-gray-600">Representative:</span>
                  <span className="ml-2 font-medium">{visit.representativeName || 'N/A'}</span>
                </div>
                <div className="flex items-center">
                  <FiMapPin className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-sm text-gray-600">Area:</span>
                  <span className="ml-2 font-medium">{visit.areaTerritory || 'N/A'}</span>
                </div>
                {visit.visitedWithCoworker && (
                  <div className="flex items-center">
                    <FiUsers className="w-4 h-4 text-orange-500 mr-2" />
                    <span className="text-sm text-gray-600">Coworker:</span>
                    <span className="ml-2 font-medium">
                      {typeof visit.visitedWithCoworker === 'object'
                        ? visit.visitedWithCoworker?.name || 'Unknown'
                        : visit.visitedWithCoworker}
                    </span>
                  </div>
                )}
                <div className="flex items-center">
                  <FiCalendar className="w-4 h-4 text-blue-500 mr-2" />
                  <span className="text-sm text-gray-600">Created:</span>
                  <span className="ml-2 font-medium">
                    {visit.createdAt ? formatDate(visit.createdAt) : 'Unknown'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Doctor Information</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <span className="text-sm text-gray-600">Name:</span>
                  <span className="ml-2 font-medium">{visit.doctorChemistName || 'N/A'}</span>
                </div>
                <div className="flex items-center">
                  <span className="text-sm text-gray-600">Specialisation:</span>
                  <span className="ml-2 font-medium">{visit.specialisation || 'N/A'}</span>
                </div>
                <div className="flex items-center">
                  <span className="text-sm text-gray-600">Total Number of Visits:</span>
                  <span className="ml-2 font-medium">{visit.totalNumberOfVisits || 1}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Products and Discussion */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Products & Discussion</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-2">Products Promoted:</p>
                <p className="font-medium">
                  {Array.isArray(visit.productsPromoted)
                    ? visit.productsPromoted.map(product =>
                        typeof product === 'object' ? product.name : product
                      ).join(', ')
                    : visit.productsPromoted || 'None'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Key Discussion Points:</p>
                <p className="font-medium">{visit.keyDiscussionPoints}</p>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          {(visit.doctorQueries || visit.challengesFaced || visit.additionalNotes) && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h3>
              <div className="space-y-4">
                {visit.doctorQueries && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Doctor's Queries:</p>
                    <p className="text-gray-800">{visit.doctorQueries}</p>
                  </div>
                )}
                {visit.challengesFaced && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Challenges Faced:</p>
                    <p className="text-gray-800">{visit.challengesFaced}</p>
                  </div>
                )}
                {visit.additionalNotes && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Additional Notes:</p>
                    <p className="text-gray-800">{visit.additionalNotes}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Status Actions */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Actions</h3>
            <div className="flex space-x-3">
              <button
                onClick={() => updateVisitStatus(visit._id, 'approved')}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                disabled={visit.status === 'approved'}
              >
                <FiCheck className="w-4 h-4 mr-2" />
                Approve
              </button>
              <button
                onClick={() => updateVisitStatus(visit._id, 'rejected')}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                disabled={visit.status === 'rejected'}
              >
                <FiX className="w-4 h-4 mr-2" />
                Reject
              </button>
              <button
                onClick={() => updateVisitStatus(visit._id, 'submitted')}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                disabled={visit.status === 'submitted'}
              >
                <FiClock className="w-4 h-4 mr-2" />
                Mark as Submitted
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <FiRefreshCw className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading visits...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl mb-4">
            <FiFileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">All Visit Reports</h1>
          <p className="text-gray-600">Monitor and manage field visit reports</p>

          {/* Quick Export Button */}
          {filteredVisits.length > 0 && (
            <div className="mt-4">
              <button
                onClick={exportToExcel}
                className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors shadow-lg hover:shadow-sm"
              >
                <FiDownload className="w-5 h-5 mr-2" />
                Quick Export ({filteredVisits.length} records)
              </button>
            </div>
          )}
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FiFileText className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Visits</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalVisits}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FiClock className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Submitted</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.submittedVisits}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <FiCheck className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Approved</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.approvedVisits}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <FiX className="w-6 h-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rejected</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.rejectedVisits}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter & Search Options</h3>

            {/* Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search all fields..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="">All Status</option>
                <option value="submitted">Submitted</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="draft">Draft</option>
              </select>

              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Filter by representative..."
                  value={userNameFilter}
                  onChange={(e) => setUserNameFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="relative">
                <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Filter by area..."
                  value={areaFilter}
                  onChange={(e) => setAreaFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <input
                type="text"
                placeholder="Filter by doctor..."
                value={doctorFilter}
                onChange={(e) => setDoctorFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Action Buttons Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={clearAllFilters}
                className="flex items-center justify-center px-4 py-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors"
              >
                <FiRefreshCw className="w-4 h-4 mr-2" />
                Clear All Filters
              </button>

              <button
                onClick={downloadCSV}
                className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
              >
                <FiDownload className="w-4 h-4 mr-2" />
                Download CSV
              </button>

              <button
                onClick={exportToExcel}
                disabled={filteredVisits.length === 0}
                className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                title={filteredVisits.length === 0 ? "No data to export" : "Export to Excel"}
              >
                <FiDownload className="w-4 h-4 mr-2" />
                Export Excel
              </button>
            </div>


          </div>

          {/* Active Filters Display */}
          {(searchTerm || statusFilter || userNameFilter || areaFilter || doctorFilter) && (
            <div className="border-t border-gray-200 pt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Active Filters:</p>
              <div className="flex flex-wrap gap-2">
                {searchTerm && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                    Search: "{searchTerm}"
                    <button onClick={() => setSearchTerm('')} className="ml-2 text-blue-600 hover:text-blue-800">×</button>
                  </span>
                )}
                {statusFilter && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                    Status: {statusFilter}
                    <button onClick={() => setStatusFilter('')} className="ml-2 text-green-600 hover:text-green-800">×</button>
                  </span>
                )}
                {userNameFilter && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-800">
                    Representative: "{userNameFilter}"
                    <button onClick={() => setUserNameFilter('')} className="ml-2 text-yellow-600 hover:text-yellow-800">×</button>
                  </span>
                )}
                {areaFilter && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800">
                    Area: "{areaFilter}"
                    <button onClick={() => setAreaFilter('')} className="ml-2 text-indigo-600 hover:text-indigo-800">×</button>
                  </span>
                )}
                {doctorFilter && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-pink-100 text-pink-800">
                    Doctor: "{doctorFilter}"
                    <button onClick={() => setDoctorFilter('')} className="ml-2 text-pink-600 hover:text-pink-800">×</button>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center"
          >
            <FiAlertCircle className="w-5 h-5 text-red-600 mr-3" />
            <span className="text-red-800 font-medium">{error}</span>
            <button
              onClick={fetchVisits}
              className="ml-auto text-red-600 hover:text-red-800 transition-colors"
            >
              <FiRefreshCw className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Quick Filter Buttons */}
        <div className="mb-6 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Quick Filters:</h4>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                clearAllFilters();
                setStatusFilter('submitted');
              }}
              className="px-3 py-1 text-sm bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors"
            >
              Pending Review
            </button>
            <button
              onClick={() => {
                clearAllFilters();
                setStatusFilter('approved');
              }}
              className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
            >
              Approved Only
            </button>
            <button
              onClick={() => {
                clearAllFilters();
                setStatusFilter('rejected');
              }}
              className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
            >
              Rejected Only
            </button>
            <button
              onClick={() => {
                clearAllFilters();
                setStatusFilter('draft');
              }}
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Draft Only
            </button>
            <button
              onClick={clearAllFilters}
              className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
            >
              Show All
            </button>
          </div>
        </div>

        {/* Visits Count and Summary */}
        <div className="mb-6 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-lg font-semibold text-gray-900">
                  Showing {filteredVisits.length} of {visits.length} visits
                </p>
                {filteredVisits.length > 0 && (
                  <div className="flex items-center text-sm text-gray-600">
                    <FiDownload className="w-4 h-4 mr-1" />
                    <span>{filteredVisits.length} records ready for export</span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                {filteredVisits.length > 0 && (
                  <>
                    <span>• Approved: {filteredVisits.filter(v => v.status === 'approved').length}</span>
                    <span>• Submitted: {filteredVisits.filter(v => v.status === 'submitted').length}</span>
                    <span>• Rejected: {filteredVisits.filter(v => v.status === 'rejected').length}</span>
                    <span>• Draft: {filteredVisits.filter(v => v.status === 'draft').length}</span>
                  </>
                )}
              </div>
            </div>
            {filteredVisits.length > 0 && (
              <div className="mt-4 md:mt-0">
                <button
                  onClick={downloadCSV}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  <FiDownload className="w-4 h-4 mr-2" />
                  Export Filtered Results
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Visits Table */}
        {filteredVisits.length === 0 ? (
          <div className="text-center py-16">
            <FiFileText className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchTerm || statusFilter || userNameFilter || areaFilter || doctorFilter ? 'No visits found' : 'No visits yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter || userNameFilter || areaFilter || doctorFilter
                ? 'Try adjusting your search terms or filters'
                : 'Visit reports will appear here once submitted by field representatives'
              }
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Representative & Area
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Doctor/Chemist
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Visit Info
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Products
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredVisits.map((visit) => (
                    <tr key={visit._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <FiUser className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {visit.representativeName || 'N/A'}
                            </div>
                            <div className="flex items-center text-sm text-gray-500 mt-1">
                              <FiMapPin className="w-4 h-4 text-purple-500 mr-1" />
                              {visit.areaTerritory || 'N/A'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {visit.doctorChemistName || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {visit.specialisation || 'N/A'}
                        </div>
                        {visit.totalNumberOfVisits && (
                          <div className="text-xs text-blue-600 mt-1">
                            Total Visits: {visit.totalNumberOfVisits}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 mb-1">
                          <strong>Purpose:</strong> {visit.purposeOfVisit || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          <strong>Interest:</strong> {visit.doctorInterestLevel || 'N/A'}
                        </div>
                        {visit.keyDiscussionPoints && (
                          <div className="text-xs text-gray-400 mt-1 truncate max-w-xs">
                            {visit.keyDiscussionPoints}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {Array.isArray(visit.productsPromoted)
                            ? visit.productsPromoted.map(product =>
                              typeof product === 'object' ? product.name : product
                            ).join(', ')
                            : visit.productsPromoted || 'None'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(visit.status)}`}>
                          {visit.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => {
                            setSelectedVisit(visit);
                            setShowModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 flex items-center"
                        >
                          <FiEye className="w-4 h-4 mr-1" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Visit Detail Modal */}
        {showModal && selectedVisit && (
          <VisitDetailModal
            visit={selectedVisit}
            onClose={() => {
              setShowModal(false);
              setSelectedVisit(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default AllVisits;