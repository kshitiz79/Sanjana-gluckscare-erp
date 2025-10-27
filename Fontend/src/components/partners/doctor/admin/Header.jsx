import React from 'react';

const Header = ({ showForm, editingDoctor, setShowForm, resetForm }) => {
  return (
    <div className="flex justify-between items-center mb-8">
      <h2 className="md:text-3xl text-xl font-extrabold text-indigo-800 drop-shadow-lg">
        Doctors
      </h2>
      <button
        onClick={() => {
          if (showForm && editingDoctor) {
            resetForm();
          } else {
            setShowForm(prev => !prev);
          }
        }}
        className="md:px-6 md:py-2 py-1 px-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-full shadow-lg hover:shadow-sm text-xs md:text-base hover:from-indigo-700 hover:to-blue-700 transition-all duration-300 transform hover:-translate-y-1"
      >
        {showForm ? 'Close Form' : '+ Add Doctor'}
      </button>
    </div>
  );
};

export default Header;