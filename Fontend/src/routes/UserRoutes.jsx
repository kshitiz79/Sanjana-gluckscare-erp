// src/routes/UserRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";

// Dashboard Components
import MrDashboard from "../components/dashboard/MrDashboard";
import StateHeadDashboard from "../components/dashboard/StateHeadDashboard";
import ZonalManagerDashboard from "../components/dashboard/ZonalManagerDashboard";
import AreaManagerDashboard from "../components/dashboard/AreaManagerDashboard";
import ManagerDashboard from "../components/dashboard/ManagerDashboard";

// Home Components
import UserDashboardHome from "../pages/UserDashboard/UserDashboardHome";
import StateHeadHome from "../pages/StateHeadDashboard/StateHeadHome";
import ZonalManagerHome from "../pages/ZonalManagerDashboard/ZonalManagerHome";
import AreaManagerHome from "../pages/AreaManagerDashboard/AreaManagerHome";
import ManagerHome from "../pages/ManagerDashboard/ManagerHome";

// Manager-specific Components
import PendingApprovals from "../pages/ManagerDashboard/PendingApprovals";

// Shared MR Routes
import MRFeatureRoutes from "./MRFeatureRoutes";

const UserRoutes = ({ dashboardType }) => {
  const getDashboardConfig = () => {
    switch (dashboardType) {
      case "StateHead":
        return {
          Dashboard: StateHeadDashboard,
          Home: StateHeadHome,
          hasApprovals: false,
        };
      case "ZonalManager":
        return {
          Dashboard: ZonalManagerDashboard,
          Home: ZonalManagerHome,
          hasApprovals: true,
        };
      case "AreaManager":
        return {
          Dashboard: AreaManagerDashboard,
          Home: AreaManagerHome,
          hasApprovals: true,
        };
      case "Manager":
        return {
          Dashboard: ManagerDashboard,
          Home: ManagerHome,
          hasApprovals: true,
        };
      default: // MR
        return {
          Dashboard: MrDashboard,
          Home: UserDashboardHome,
          hasApprovals: false,
        };
    }
  };

  const { Dashboard, Home, hasApprovals } = getDashboardConfig();

  return (
    <Routes>
      <Route path="/" element={<Dashboard />}>
        <Route index element={<Home />} />
        
        {/* Manager-specific routes */}
        {hasApprovals && (
          <Route path="pending-approvals" element={<PendingApprovals />} />
        )}

        {/* Shared MR Feature Routes */}
        <Route path="*" element={<MRFeatureRoutes />} />
      </Route>
    </Routes>
  );
};

export default UserRoutes;