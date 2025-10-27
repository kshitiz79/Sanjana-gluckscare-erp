import React from 'react';

const HeadOfficeSelector = ({ 
  userHeadOffices, 
  headOffices, 
  selectedHeadOffice, 
  onHeadOfficeChange
}) => {
  // Show loading state if head offices are still being fetched
  if (!userHeadOffices || userHeadOffices.length === 0) {
    return (
      <div>
        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
          Head Office Assignment
        </h4>
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label htmlFor="headOffice" className="block text-sm font-semibold text-gray-700 mb-2">
              Head Office <span className="text-red-500">*</span>
            </label>
            <div className="w-full p-4 border border-gray-300 rounded-xl bg-gray-50 text-gray-500">
              Loading head offices... (userHeadOffices: {userHeadOffices?.length || 0})
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Function to safely get office name with improved ID matching
  const getOfficeName = (officeId) => {
    // Ensure officeId is a string
    const officeIdStr = String(officeId);
    
    // Handle case where officeId might be an object
    if (typeof officeId === 'object' && officeId !== null) {
      return officeId.name || officeId.Name || `Head Office (${officeIdStr.substring(0, 8)}...)`;
    }
    
    // Find the office in the headOffices array with more robust ID matching
    const office = headOffices.find(ho => {
      if (!ho) return false;
      
      // Try multiple ID formats for matching
      const hoId = String(ho._id || ho.id || ho);
      const normalizedOfficeId = officeIdStr.replace(/['"]+/g, ''); // Remove any quotes
      const normalizedHoId = hoId.replace(/['"]+/g, ''); // Remove any quotes
      
      // Direct match
      if (normalizedOfficeId === normalizedHoId) return true;
      
      // Partial match for UUID-like IDs (first 8 characters)
      if (normalizedOfficeId.length >= 8 && normalizedHoId.length >= 8) {
        return normalizedOfficeId.substring(0, 8) === normalizedHoId.substring(0, 8);
      }
      
      return false;
    });
    
    // Display the office name if found, otherwise show a fallback
    if (office && typeof office === 'object' && office !== null) {
      return office.name || office.Name || `Head Office (${officeIdStr.substring(0, 8)}...)`;
    }
    
    // If officeId is already a name string (not a UUID-like ID)
    if (typeof officeId === 'string' && officeId.length > 0 && !/^[0-9a-f\-]{8,}/.test(officeId)) {
      return officeId;
    }
    
    // Fallback with cleaner display
    const displayId = officeIdStr.length > 8 ? officeIdStr.substring(0, 8) + '...' : officeIdStr;
    return `Head Office (${displayId})`;
  };

  return (
    <div>
      <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
        Head Office Assignment
      </h4>
      <div className="grid grid-cols-1 gap-6">
        <div className={userHeadOffices.length > 1 ? "" : "md:col-span-2"}>
          <label htmlFor="headOffice" className="block text-sm font-semibold text-gray-700 mb-2">
            {userHeadOffices.length > 1 ? 'Select Head Office to Assign Partner' : 'Assigned Head Office'} <span className="text-red-500">*</span>
          </label>
          <select
            id="headOffice"
            value={selectedHeadOffice}
            onChange={(e) => onHeadOfficeChange(e.target.value)}
            required
            className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white relative z-10"
            style={{ minHeight: '56px' }}
          >
            {userHeadOffices.length > 1 && <option value="">-- Select Head Office --</option>}
            {userHeadOffices.map((officeId, index) => {
              // Use index as key fallback
              const key = typeof officeId === 'object' && officeId !== null ? 
                (officeId._id || officeId.id || index) : 
                (officeId || index);
                
              const value = typeof officeId === 'object' && officeId !== null ? 
                (officeId._id || officeId.id || officeId) : 
                officeId;
                
              const displayName = getOfficeName(officeId);
              
              return (
                <option key={key} value={value}>
                  {displayName}
                </option>
              );
            })}
          </select>
          <p className="text-sm text-gray-500 mt-2">
            {userHeadOffices.length > 1 
              ? 'You are assigned to multiple head offices. Select which one to assign this partner to.'
              : 'This partner will be assigned to your head office.'
            }
          </p>
        </div>
      </div>
    </div>
  );
};

export default HeadOfficeSelector;