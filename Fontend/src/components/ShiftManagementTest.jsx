// Test component for Shift Management fixes
import React, { useState } from 'react';
import { FiUsers, FiPlay, FiX } from 'react-icons/fi';

const ShiftManagementTest = () => {
  const [showModal, setShowModal] = useState(false);
  const [testUsers] = useState([
    {
      id: '1',
      name: 'John Doe',
      employeeCode: 'EMP001',
      department: 'Engineering',
      role: 'Developer',
      isActive: true
    },
    {
      id: '2',
      name: 'Jane Smith',
      employeeCode: 'EMP002',
      department: 'Marketing',
      role: 'Manager',
      isActive: true
    },
    {
      id: '3',
      name: null, // Test null name
      employeeCode: 'EMP003',
      department: 'Sales',
      role: 'Representative',
      isActive: false
    }
  ]);
  const [selectedUsers, setSelectedUsers] = useState([]);

  const handleUserToggle = (userId) => {
    if (!userId) return;
    
    setSelectedUsers(prev => {
      const currentUsers = Array.isArray(prev) ? prev : [];
      return currentUsers.includes(userId)
        ? currentUsers.filter(id => id !== userId)
        : [...currentUsers, userId];
    });
  };

  const TestModal = () => {
    if (!showModal) return null;

    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">
                Test User Assignment Modal
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-3 max-h-96 overflow-y-auto mb-6">
              {testUsers.map(user => {
                // Safety check for each user
                if (!user || !user.id) {
                  console.warn('Invalid user object:', user);
                  return null;
                }
                
                return (
                  <div
                    key={user.id}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedUsers.includes(user.id)
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleUserToggle(user.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center">
                            <span className="text-white font-medium text-sm">
                              {(user.name || 'U').charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.name || 'Unknown User'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.employeeCode || 'N/A'} • {user.department || 'Unassigned'} • {user.role || 'Employee'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center">
                        {user.isActive && (
                          <span className="mr-3 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            Active
                          </span>
                        )}
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleUserToggle(user.id);
                          }}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                );
              }).filter(Boolean)}
            </div>

            <div className="flex justify-between items-center pt-6 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                {selectedUsers.length} users selected
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    alert(`Selected users: ${selectedUsers.join(', ')}`);
                    setShowModal(false);
                  }}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
                >
                  Assign Users
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-md mx-auto">
      <h3 className="text-lg font-bold mb-4 flex items-center">
        <FiUsers className="w-5 h-5 mr-2" />
        Shift Management Test
      </h3>
      
      <div className="mb-4">
        <div className="text-sm text-gray-600 mb-2">
          This tests the fixed user assignment modal with:
        </div>
        <ul className="text-xs text-gray-500 space-y-1">
          <li>• Safe null checks for user properties</li>
          <li>• Proper error handling</li>
          <li>• Fallback values for missing data</li>
          <li>• Event propagation fixes</li>
        </ul>
      </div>

      <button
        onClick={() => setShowModal(true)}
        className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center"
      >
        <FiPlay className="w-4 h-4 mr-2" />
        Test Assign Users Modal
      </button>

      <TestModal />
    </div>
  );
};

export default ShiftManagementTest;