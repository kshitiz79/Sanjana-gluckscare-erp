// src/App.jsx
import React, { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import AppRouter from "./routes/index";
import ErrorBoundary from "./components/ErrorBoundary";
import GoogleMapsProvider from "./context/GoogleMapsContext";
import { debugAuthState, testApiCall, validateTokenFormat, analyzeToken } from "./utils/authDebug";
import { fixAuthIssues, clearAuthAndReload, forceLogin } from "./utils/authFix";
import { authRecovery, attemptAuthRecovery, getRecoveryStatus } from "./utils/authRecovery";

export default function App() {
  useEffect(() => {
    // Make debug functions available globally for console testing
    window.debugAuth = debugAuthState;
    window.testApi = testApiCall;
    window.validateToken = validateTokenFormat;
    window.analyzeToken = analyzeToken;
    window.fixAuth = fixAuthIssues;
    window.clearAuth = clearAuthAndReload;
    window.forceLogin = forceLogin;

    window.authRecovery = authRecovery;
    window.attemptRecovery = attemptAuthRecovery;
    window.getRecoveryStatus = getRecoveryStatus;

    // Enhanced debug functions available in development
    // - window.debugAuth() - Check comprehensive auth state
    // - window.testApi("/api/users") - Test API call with analysis
    // - window.validateToken() - Validate token format
    // - window.analyzeToken(token) - Analyze specific token
    // - window.fixAuth() - Try to fix auth issues
    // - window.clearAuth() - Clear auth and reload
    // - window.forceLogin(email, password) - Force login
    // - window.attemptRecovery(errorType, context) - Attempt auth recovery
    // - window.getRecoveryStatus() - Get recovery system status

    // Auto-fix auth issues on app start
    setTimeout(() => {
      fixAuthIssues();
    }, 1000);
  }, []);

  return (
    <ErrorBoundary>
      <GoogleMapsProvider>
           <BrowserRouter basename="/login">
          <AppRouter />
        </BrowserRouter>
      </GoogleMapsProvider>
    </ErrorBoundary>
  );
}