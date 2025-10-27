// Fontend/src/pages/debug/AuthDebugPage.jsx
import React from 'react';
import TokenDebugger from '../../components/debug/TokenDebugger';

const AuthDebugPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <TokenDebugger />
      </div>
    </div>
  );
};

export default AuthDebugPage;