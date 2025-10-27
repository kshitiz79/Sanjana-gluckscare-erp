import React from 'react';

const PartnerList = ({ 
  partners, 
  partnerType, 
  onEdit, 
  onView, 
  onDelete,
  gradientFrom,
  gradientTo 
}) => {
  const getPartnerDisplayInfo = (partner) => {
    switch (partnerType) {
      case 'doctor':
        return {
          title: partner.name,
          subtitle: partner.specialization,
          location: partner.location,
          contact: partner.phone,
          email: partner.email
        };
      case 'chemist':
        return {
          title: partner.firmName || partner.firm_name,
          subtitle: partner.contactPersonName || partner.contact_person_name,
          location: partner.address,
          contact: partner.mobileNo || partner.mobile_no,
          email: partner.emailId || partner.email_id,
          designation: partner.designation,
          headOffice: partner.headOffice?.name || partner.head_office?.name || 'N/A'
        };
      case 'stockist':
        return {
          title: partner.firmName,
          subtitle: partner.contactPerson,
          location: partner.registeredOfficeAddress,
          contact: partner.mobileNumber,
          email: partner.emailAddress
        };
      default:
        return {
          title: 'Unknown',
          subtitle: '',
          location: '',
          contact: '',
          email: ''
        };
    }
  };

  if (partners.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
        <div className="text-6xl mb-4">📋</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">No {partnerType}s Found</h3>
        <p className="text-gray-600">Start by adding your first {partnerType} to build your network.</p>
      </div>
    );
  }

  return (
    <div className=" rounded-2xl  overflow-hidden">
      <div className={`bg-gradient-to-r from-${gradientFrom} to-${gradientTo} p-6`}>
        <h3 className="text-2xl text-black font-bold  flex items-center gap-3">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Your {partnerType.charAt(0).toUpperCase() + partnerType.slice(1)} Network ({partners.length})
        </h3>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {partners.map((partner) => {
            const info = getPartnerDisplayInfo(partner);
            return (
              <div
                key={partner._id || partner.id}
                className="bg-gray-50 rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300 hover:scale-105"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-gray-800 mb-1 truncate">
                      {info.title}
                    </h4>
                    {info.subtitle && (
                      <p className="text-sm text-gray-600 mb-2">{info.subtitle}</p>
                    )}
                    {partnerType === 'chemist' && info.designation && (
                      <p className="text-xs text-gray-500 mb-1">
                        <span className="font-medium">Designation:</span> {info.designation}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onView(partner)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      title="View Details"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onEdit(partner)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all"
                      title="Edit"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onDelete(partner._id || partner.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      title="Delete"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  {info.location && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="truncate">{info.location}</span>
                    </div>
                  )}
                  {info.contact && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span>{info.contact}</span>
                    </div>
                  )}
                  {info.email && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span className="truncate">{info.email}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    {partnerType === 'chemist' && (
                      <span>Head Office: {info.headOffice}</span>
                    )}
                    <span>ID: {(partner._id || partner.id)?.slice(-6)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PartnerList;