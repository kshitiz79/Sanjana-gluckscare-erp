import React from 'react';
import { motion } from 'framer-motion';

const ErrorModal = ({ show, message, onClose }) => {
  if (!show) return null;

  const isSuccess = message.includes('successfully');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`bg-white rounded-xl p-6 w-full max-w-md shadow-2xl border-2 ${
          isSuccess ? 'border-green-500' : 'border-red-500'
        }`}
      >
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
          {isSuccess ? 'Success' : 'Alert'}
        </h2>
        <p className="text-gray-700 mb-6">{message}</p>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all shadow-md"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ErrorModal;