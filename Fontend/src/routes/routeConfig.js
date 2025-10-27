// src/routes/routeConfig.js
// Centralized route configuration for easy maintenance

export const ROLE_ROUTES = {
  "Super Admin": "/super-admin-dashboard",
  Admin: "/admin-dashboard",
  "Opps Team": "/opps-team-dashboard",
  "National Head": "/national-head-dashboard",
  "State Head": "/state-head-dashboard",
  "Zonal Manager": "/zonal-manager-dashboard",
  "Area Manager": "/area-manager-dashboard",
  Manager: "/manager-dashboard",
  User: "/mr-dashboard",
};

export const DASHBOARD_TYPES = {
  SUPER_ADMIN: "SuperAdmin",
  ADMIN: "Admin",
  OPPS_TEAM: "OppsTeam",
  NATIONAL_HEAD: "NationalHead",
  STATE_HEAD: "StateHead",
  ZONAL_MANAGER: "ZonalManager",
  AREA_MANAGER: "AreaManager",
  MANAGER: "Manager",
  MR: "MR",
};

// Roles that inherit MR features
export const HIERARCHICAL_ROLES = [
  "State Head",
  "Zonal Manager", 
  "Area Manager",
  "Manager"
];

// Roles that have approval management
export const APPROVAL_ROLES = [
  "Zonal Manager",
  "Area Manager", 
  "Manager"
];

// Feature groups for better organization
export const FEATURE_GROUPS = {
  PROFILE: "profile",
  CONTENT: "content",
  PARTNERS: "partners", 
  ACTIVITIES: "activities",
  FINANCIAL: "financial",
  COMMUNICATION: "communication",
  REPORTS: "reports",
  HR: "hr",
  ADMIN: "admin",
  MASTER_DATA: "masterData"
};