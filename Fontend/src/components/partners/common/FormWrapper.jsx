import React from 'react';
import { motion } from 'framer-motion';

const FormWrapper = ({ 
  show, 
  title, 
  subtitle, 
  onSubmit, 
  children, 
  isValid,
  gradientFrom,
  gradientTo,
  editingItem 
}) => {
  if (!show) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden mb-8"
    >
      <div className={`bg-gradient-to-r from-${gradientFrom} to-${gradientTo} p-6`}>
        <h3 className="text-2xl font-bold text-white flex items-center gap-3">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          {editingItem ? `Edit ${title}` : `Add New ${title}`}
        </h3>
        <p className="text-green-100 mt-2">
          {subtitle}
        </p>
      </div>

      <form onSubmit={onSubmit} className="p-8">
        <div className="space-y-8">
          {children}
        </div>

        <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-gray-200">
          <button
            type="submit"
            disabled={!isValid}
            className={`px-8 py-4 rounded-xl font-semibold transition-all duration-200 ${
              isValid
                ? `bg-gradient-to-r from-${gradientFrom} to-${gradientTo} text-white shadow-lg hover:shadow-sm`
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {editingItem ? `Update ${title}` : `Create ${title}`}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default FormWrapper;