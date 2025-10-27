// src/routes/RoleBasedRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import RoleDashboard from "../components/dashboard/RoleDashboard";

// Role Home Components
import SuperAdminHome from "../pages/SuperAdminDashboard/SuperAdminHome";
import OppsTeamHome from "../pages/OppsTeamDashboard/OppsTeamHome";
import NationalHeadHome from "../pages/NationalHeadDashboard/NationalHeadHome";

const RoleBasedRoutes = ({ role }) => {
  const getRoleHomeComponent = () => {
    switch (role) {
      case "Super Admin":
        return SuperAdminHome;
      case "Opps Team":
        return OppsTeamHome;
      case "National Head":
        return NationalHeadHome;
      default:
        return SuperAdminHome;
    }
  };

  const HomeComponent = getRoleHomeComponent();

  return (
    <Routes>
      <Route path="/" element={<RoleDashboard />}>
        <Route index element={<HomeComponent />} />
        {/* Add role-specific routes here as needed */}
      </Route>
    </Routes>
  );
};

export default RoleBasedRoutes;