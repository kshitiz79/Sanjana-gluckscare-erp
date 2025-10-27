import React, { useState } from 'react';
import { FiSearch, FiX, FiCheck } from 'react-icons/fi';

const MultiSelectHeadOffice = ({ headOffices, selectedOffices, onSelectionChange, isMultiple }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOffices = headOffices.filter(office =>
    office.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (office) => {
    if (isMultiple) {
      const isSelected = selectedOffices.some(selected => selected._id === office._id);
      if (isSelected) {
        onSelectionChange(selectedOffices.filter(selected => selected._id !== office._id));
      } else {
        onSelectionChange([...selectedOffices, office]);
      }
    } else {
      onSelectionChange([office]);
      setIsOpen(false);
    }
  };

  const removeSelection = (officeId) => {
    onSelectionChange(selectedOffices.filter(selected => selected._id !== officeId));
  };

  return (
    <div className="relative">
      <div
        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all duration-200 cursor-pointer bg-white"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            {selectedOffices.length === 0 ? (
              <span className="text-gray-500">Select head office{isMultiple ? 's' : ''}</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedOffices.map(office => (
                  <span
                    key={office._id}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800"
                  >
                    {office.name}
                    {isMultiple && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSelection(office._id);
                        }}
                        className="ml-2 hover:text-indigo-600"
                      >
                        <FiX size={14} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>
          <FiSearch className="text-gray-400" />
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg max-h-60 overflow-hidden">
          <div className="p-3 border-b border-gray-200">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search head offices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
          <div className="max-h-48 overflow-y-auto">
            {filteredOffices.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No head offices found</div>
            ) : (
              filteredOffices.map(office => {
                const isSelected = selectedOffices.some(selected => selected._id === office._id);
                return (
                  <div
                    key={office._id}
                    className={`p-3 hover:bg-gray-50 cursor-pointer flex items-center justify-between ${isSelected ? 'bg-indigo-50 text-indigo-700' : ''
                      }`}
                    onClick={() => handleSelect(office)}
                  >
                    <span>{office.name}</span>
                    {isSelected && <FiCheck size={16} className="text-indigo-600" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiSelectHeadOffice;