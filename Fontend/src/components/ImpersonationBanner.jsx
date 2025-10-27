import React from 'react';
import { useAuthStore } from '../store/authStore';
import { FiArrowLeft, FiUser, FiShield } from 'react-icons/fi';
import { toast } from 'react-toastify';

const ImpersonationBanner = () => {
  const { isImpersonating, impersonatedUser, stopImpersonation } = useAuthStore();

  if (!isImpersonating) return null;

  const handleReturnToAdmin = () => {
    const success = stopImpersonation();
    if (success) {
      toast.success('Returned to admin account');
      // Redirect to admin dashboard
      window.location.href = '/admin-dashboard';
    } else {
      toast.error('Failed to return to admin account');
    }
  };

  return (
    <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-3 shadow-lg border-b-2 border-orange-600">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <FiShield className="text-white" size={20} />
            <span className="font-semibold">Admin Mode</span>
          </div>
          <div className="hidden sm:block w-px h-6 bg-white/30"></div>
          <div className="flex items-center space-x-2">
            <FiUser className="text-white/80" size={16} />
            <span className="text-sm">
              Viewing as: <strong>{impersonatedUser?.name}</strong>
            </span>
          </div>
          {impersonatedUser?.email && (
            <>
              <div className="hidden md:block w-px h-4 bg-white/30"></div>
              <span className="hidden md:inline text-sm text-white/80">
                {impersonatedUser.email}
              </span>
            </>
          )}
        </div>
        
        <button
          onClick={handleReturnToAdmin}
          className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors duration-200 text-sm font-medium"
        >
          <FiArrowLeft size={16} />
          <span>Return to Admin</span>
        </button>
      </div>
    </div>
  );
};

export default ImpersonationBanner;