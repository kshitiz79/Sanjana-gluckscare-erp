// src/routes/index.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { getDefaultRouteForRole } from "./routeUtils";

// Route modules
import Login from "../pages/Auth/Login";
import AdminRoutes from "./AdminRoutes";
import RoleBasedRoutes from "./RoleBasedRoutes";
import UserRoutes from "./UserRoutes";

// Protected Route Component
const ProtectedRoute = ({ role, children }) => {
    const { user, isAuthenticated } = useContext(AuthContext);
    const [isCheckingAuth, setIsCheckingAuth] = React.useState(true);

    // Give a brief moment for auth state to stabilize after login
    React.useEffect(() => {
        const timer = setTimeout(() => {
            setIsCheckingAuth(false);
        }, 150);

        return () => clearTimeout(timer);
    }, []);

    // Show loading while checking auth state
    if (isCheckingAuth) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-600 text-sm">Loading...</p>
                </div>
            </div>
        );
    }

    // If no user, redirect to login
    if (!user || !isAuthenticated) {
        // Store the attempted URL for redirect after login
        const currentPath = window.location.pathname + window.location.search;
        localStorage.setItem('redirectAfterLogin', currentPath);
        return <Navigate to="/" replace />;
    }

    // If specific role is required and user doesn't have it, redirect to their default route
    if (role && user.role !== role) {
        const defaultRoute = getDefaultRouteForRole(user.role);
        return <Navigate to={`/${defaultRoute}`} replace />;
    }

    // User is authenticated and has required role (if specified)
    return children;
};

// Main Router Component
const AppRouter = () => {
    const { user, isAuthenticated } = useContext(AuthContext);

    return (
        <Routes>
            {/* Root route - redirect to login */}
            
            
            {/* Login base route */}
            <Route path="/" element={<Login />} />


            {/* All authenticated routes under / */}
            <Route path="/*" element={
                <Routes>
                    {/* Admin Routes */}
                    <Route
                        path="admin-dashboard/*"
                        element={
                            <ProtectedRoute role="Admin">
                                <AdminRoutes />
                            </ProtectedRoute>
                        }
                    />

                    {/* Role-based Routes (Super Admin, Opps Team, etc.) */}
                    <Route
                        path="super-admin-dashboard/*"
                        element={
                            <ProtectedRoute role="Super Admin">
                                <RoleBasedRoutes role="Super Admin" />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="opps-team-dashboard/*"
                        element={
                            <ProtectedRoute role="Opps Team">
                                <RoleBasedRoutes role="Opps Team" />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="national-head-dashboard/*"
                        element={
                            <ProtectedRoute role="National Head">
                                <RoleBasedRoutes role="National Head" />
                            </ProtectedRoute>
                        }
                    />

                    {/* Hierarchical Manager Routes (inherit MR features) */}
                    <Route
                        path="state-head-dashboard/*"
                        element={
                            <ProtectedRoute role="State Head">
                                <UserRoutes dashboardType="StateHead" />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="zonal-manager-dashboard/*"
                        element={
                            <ProtectedRoute role="Zonal Manager">
                                <UserRoutes dashboardType="ZonalManager" />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="area-manager-dashboard/*"
                        element={
                            <ProtectedRoute role="Area Manager">
                                <UserRoutes dashboardType="AreaManager" />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="manager-dashboard/*"
                        element={
                            <ProtectedRoute role="Manager">
                                <UserRoutes dashboardType="Manager" />
                            </ProtectedRoute>
                        }
                    />

                    {/* MR Routes */}
                    <Route
                        path="mr-dashboard/*"
                        element={
                            <ProtectedRoute>
                                <UserRoutes dashboardType="MR" />
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            } />

            {/* 404 Route */}
            <Route
                path="*"
                element={<div style={{ padding: 24 }}>404 — Page not found</div>}
            />
        </Routes>
    );
};

export default AppRouter;