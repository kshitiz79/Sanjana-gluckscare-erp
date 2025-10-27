// Export functionality for user data
import React, { useState } from 'react';
import { FiDownload, FiLoader } from 'react-icons/fi';
import { toast } from 'react-toastify';
import BASE_URL from '../../BaseUrl/baseUrl';

const ExportButton = ({ filters, searchTerm, totalUsers }) => {
  const [exporting, setExporting] = useState(false);

  const exportToCSV = async () => {
    try {
      setExporting(true);
      
      // Build query parameters for export
      const params = new URLSearchParams({
        export: 'csv',
        limit: totalUsers.toString(), // Export all filtered results
        ...filters
      });
      
      if (searchTerm) {
        params.append('search', searchTerm);
      }

      const response = await fetch(`${BASE_URL}/api/users?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const data = await response.json();
      
      if (data.success && data.data) {
        // Convert to CSV
        const csvContent = convertToCSV(data.data);
        downloadCSV(csvContent, 'users-export.csv');
        toast.success(`Exported ${data.data.length} users successfully`);
      } else {
        throw new Error('No data to export');
      }
    } catch (error) {
      // Export error
      toast.error('Failed to export users: ' + error.message);
    } finally {
      setExporting(false);
    }
  };

  const convertToCSV = (users) => {
    const headers = [
      'Name',
      'Email', 
      'Employee Code',
      'Role',
      'Mobile Number',
      'Status',
      'Department',
      'Branch',
      'Head Office',
      'Created At'
    ];

    const rows = users.map(user => [
      user.name || '',
      user.email || '',
      user.employeeCode || '',
      user.role || '',
      user.mobileNumber || '',
      user.isActive ? 'Active' : 'Inactive',
      user.department?.name || '',
      user.branch?.name || '',
      user.headOffice?.name || '',
      new Date(user.createdAt).toLocaleDateString()
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    return csvContent;
  };

  const downloadCSV = (csvContent, filename) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <button
      onClick={exportToCSV}
      disabled={exporting || totalUsers === 0}
      className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {exporting ? (
        <FiLoader className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <FiDownload className="w-4 h-4 mr-2" />
      )}
      {exporting ? 'Exporting...' : 'Export CSV'}
    </button>
  );
};

export default ExportButton;