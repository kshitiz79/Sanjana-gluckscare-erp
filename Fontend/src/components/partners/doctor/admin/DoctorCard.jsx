import React from 'react';

const DoctorCard = ({ doctor, onEdit, onDelete, onViewDetail }) => {
  return (
    <div
      className="bg-white rounded-xl p-6 transform transition-all duration-300 hover:-translate-y-2 hover:shadow-sm hover:scale-105 relative"
    >
      <div className="absolute top-4 right-4 flex space-x-2">
        <button
          onClick={() => onViewDetail(doctor.id)}
          className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-all"
          title="View Details"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
          </svg>
        </button>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onEdit(doctor);
          }}
          className="p-2 text-green-600 hover:text-green-800 hover:bg-green-100 rounded-full transition-all"
          title="Edit Doctor"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
          </svg>
        </button>
        <button
          onClick={() => onDelete(doctor.id)}
          className="p-2 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition-all"
          title="Delete Doctor"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>
      </div>
      <h3 className="text-xl font-semibold text-gray-800 mb-3 truncate pr-20">
        {doctor.name}
      </h3>
      <p className="text-gray-600 mb-2">
        <strong className="text-indigo-700">Specialization:</strong> {doctor.specialization || 'General Practitioner'}
      </p>
      <p className="text-gray-600 mb-2">
        <strong className="text-indigo-700">Experience:</strong> {doctor.years_of_experience || 'N/A'} years
      </p>
      <p className="text-gray-600">
        <strong className="text-indigo-700">Head Office:</strong> {doctor.headOffice?.name || 'N/A'}
      </p>
    </div>
  );
};

export default DoctorCard;