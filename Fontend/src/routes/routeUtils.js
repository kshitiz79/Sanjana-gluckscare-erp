// src/routes/routeUtils.js
import { ROLE_ROUTES, HIERARCHICAL_ROLES, APPROVAL_ROLES } from "./routeConfig";

/**
 * Get the default route for a user role
 * @param {string} role - User role
 * @returns {string} Default route path
 */
export const getDefaultRouteForRole = (role) => {
  return ROLE_ROUTES[role] || ROLE_ROUTES.User;
};

/**
 * Check if a role has hierarchical access (inherits MR features)
 * @param {string} role - User role
 * @returns {boolean} Whether role has hierarchical access
 */
export const hasHierarchicalAccess = (role) => {
  return HIERARCHICAL_ROLES.includes(role);
};

/**
 * Check if a role has approval management features
 * @param {string} role - User role  
 * @returns {boolean} Whether role has approval features
 */
export const hasApprovalAccess = (role) => {
  return APPROVAL_ROLES.includes(role);
};

/**
 * Generate breadcrumb from route path
 * @param {string} pathname - Current route path
 * @returns {Array} Breadcrumb items
 */
export const generateBreadcrumb = (pathname) => {
  const segments = pathname.split('/').filter(Boolean);
  return segments.map((segment, index) => ({
    label: segment.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    path: '/' + segments.slice(0, index + 1).join('/'),
    isActive: index === segments.length - 1
  }));
};

/**
 * Check if user has access to a specific route
 * @param {string} userRole - User's role
 * @param {string} routePath - Route to check access for
 * @returns {boolean} Whether user has access
 */
export const hasRouteAccess = (userRole, routePath) => {
  // Admin has access to all routes
  if (userRole === 'Admin') return true;
  
  // Check if route belongs to user's role dashboard
  const userDashboard = ROLE_ROUTES[userRole];
  if (routePath.startsWith(userDashboard)) return true;
  
  // Check hierarchical access for MR routes
  if (hasHierarchicalAccess(userRole) && routePath.startsWith('/mr-dashboard')) {
    return true;
  }
  
  return false;
};