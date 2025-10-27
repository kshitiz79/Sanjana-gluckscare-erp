// src/routes/AdminRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import AdminDashboard from "../components/dashboard/AdminDashboard";

// Admin Pages
import DashboardHome from "../pages/AdminDashboard/DashboardHome";
import UserTracker from "../pages/AdminDashboard/UserTracker";
// import UserLocationMap from "../pages/AdminDashboard/UserLocationMap";
import CreateUser from "../pages/AdminDashboard/CreateUser";
import AllUser from "../pages/AdminDashboard/AllUser";
import SingleUser from "../pages/AdminDashboard/SingleUser";
import RoleManagement from "../pages/AdminDashboard/RoleManagement";
import AddPdf from "../pages/AdminDashboard/AddPdf";
import AllPdf from "../pages/AdminDashboard/AllPdf";
import VersionManagement from "../pages/AdminDashboard/VersionManagement";
import LiveGPSTracking from "../pages/AdminDashboard/LiveGPSTracking";
import LiveGPSTrackingEnhanced from "../pages/AdminDashboard/LiveGPSTrackingEnhanced";
import LiveLocation from "../pages/AdminDashboard/LiveLocation";
import GoogleMapsTest from "../pages/AdminDashboard/GoogleMapsTest";



// Sales & Activities
import AdminSalesActivity from "../pages/AdminDashboard/AdminSalesActivity";
import DoctorVisiteAdmin from "../pages/AdminDashboard/DoctorVisiteAdmin";
import DoctorVisiteAdminById from "../pages/AdminDashboard/DoctorVisiteAdminById";
import ExpencesAdmin from "../pages/AdminDashboard/ExpencesAdmin";
import ExpencesAdminById from "../pages/AdminDashboard/ExpencesAdminById";


// Products & Inventory
import AddProduct from "../pages/AdminDashboard/AddProduct";
import AllProducts from "../pages/AdminDashboard/AllProducts";
import EditProduct from "../pages/AdminDashboard/EditProduct";

// Visits & Partners
import AllVisits from "../pages/AdminDashboard/AllVisits";
import DoctorDetail from "../pages/AdminDashboard/DoctorDetail";
import AdminAddDoctor from "../pages/AdminDashboard/AdminAddDoctor";
import AdminAddStockist from "../pages/AdminDashboard/AdminAddStockist";
import AdminAddChemist from "../pages/AdminDashboard/AdminAddChemist";
import StockistDetail from "../pages/AdminDashboard/StockistDetail";
import ChemistDetail from "../pages/AdminDashboard/ChemistDetail";

// Management Lists
import SuperAdminList from "../pages/AdminDashboard/SuperAdminList";
import AdminList from "../pages/AdminDashboard/AdminList";
import OppsTeamList from "../pages/AdminDashboard/OppsTeamList";
import NationalHeadList from "../pages/AdminDashboard/NationalHeadList";
import StateHeadList from "../pages/AdminDashboard/StateHeadList";
import ManagerList from "../pages/AdminDashboard/ManagerList";
import AreaManagerList from "../pages/AdminDashboard/AreaManagerList";
import ZonalManagerList from "../pages/AdminDashboard/ZonalManagerList";
import UserList from "../pages/AdminDashboard/UserList";

// Visiting Management
import ChemistVistingAdmin from "../pages/AdminDashboard/ChemistVistingAdmin";
import ChemistVisitingAdminById from "../pages/AdminDashboard/ChemistVisitingAdminById";
import StockistVisitingAdmin from "../pages/AdminDashboard/StockistVisitingAdmin";
import StockistVisitingAdminById from "../pages/AdminDashboard/StockistVisitingAdminById";

// Communication & Support
import SendNotification from "../pages/AdminDashboard/SendNotification";
import GetRaisedTicket from "../pages/AdminDashboard/GetRaisedTicket";

// Targets & Performance
import SalesTargets from "../pages/AdminDashboard/SalesTargets";

// HR Management
import HolidayCalendar from "../pages/AdminDashboard/HolidayCalendar";
import LeaveManagement from "../pages/AdminDashboard/LeaveManagement";
import ApprovalManagement from "../pages/AdminDashboard/ApprovalManagement";
import AttendanceOverview from "../pages/AdminDashboard/AttendanceOverview";
import ShiftManagement from "../pages/AdminDashboard/ShiftManagement";
import ShiftAssignment from "../pages/AdminDashboard/ShiftAssignment";
import PayrollReports from "../pages/AdminDashboard/PayrollReports";
import AttendanceReport from "../pages/AdminDashboard/AttendanceReport";

// Profile & Settings
import Profile from "../pages/AdminDashboard/Profile";
import Settings from "../pages/AdminDashboard/Settings";

// Master Data
import MasterDataRoutes from "./MasterDataRoutes";
import MasterDataTabs from "../pages/AdminDashboard/MasterData/MasterDataTabs";
import DesignationManagement from "../pages/AdminDashboard/DesignationManagement";

// Organization Management
import OrganizationTabs from "../pages/AdminDashboard/OrganizationTabs";

// Field Operations Management
import FieldOperationsTabs from "../pages/AdminDashboard/FieldOperationsTabs";

// Import PayrollSettings directly
import PayrollSettings from "../pages/AdminDashboard/PayrollSettings";

const AdminRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<AdminDashboard />}>
        <Route index element={<DashboardHome />} />

        {/* User Management */}
        <Route path="version-management" element={<VersionManagement />} />
        <Route path="create-user" element={<CreateUser />} />
        <Route path="all-user" element={<AllUser />} />
        <Route path="all-user/:id" element={<SingleUser />} />
        <Route path="role-management" element={<RoleManagement />} />


        {/* <Route path="user-tracker" element={<UserTracker />} /> */}



        <Route path="live-location" element={<LiveLocation />} />
        <Route path="live-gps-tracking" element={<LiveGPSTrackingEnhanced />} />
        <Route path="live-gps-tracking-old" element={<LiveGPSTracking />} />
        <Route path="google-maps-test" element={<GoogleMapsTest />} />


        {/* <Route path="interactive-gps-map" element={<InteractiveGPSMap />} />
        <Route path="user-location/:userId/:type" element={<UserLocationMap />} />
        <Route path="location-history/:userId" element={<LocationHistory />} /> */}

        {/* Organization Management */}
        <Route path="organization-tabs" element={<OrganizationTabs />} />
        
        {/* Field Operations Management */}
        <Route path="field-operations-tabs" element={<FieldOperationsTabs />} />
        
        {/* Partner Management */}
        <Route path="add-doctor" element={<AdminAddDoctor />} />
        <Route path="doctor-detail/:id" element={<DoctorDetail />} />
        <Route path="add-stockist" element={<AdminAddStockist />} />
        <Route path="stockist-detail/:id" element={<StockistDetail />} />
        <Route path="add-chemist" element={<AdminAddChemist />} />
        <Route path="chemist-detail/:id" element={<ChemistDetail />} />

        {/* Content Management */}
        <Route path="add-pdf" element={<AddPdf />} />
        <Route path="all-pdf" element={<AllPdf />} />

        {/* Sales & Activities */}

        <Route path="doctor-visiting" element={<DoctorVisiteAdmin />} />
        <Route path="admin/visits/:userId" element={<DoctorVisiteAdminById />} />

        {/* Visiting Management */}
        <Route path="chemist-visiting" element={<ChemistVistingAdmin />} />
        <Route path="chemist-visits/:userId" element={<ChemistVisitingAdminById />} />
        <Route path="stockist-visiting" element={<StockistVisitingAdmin />} />
        <Route path="stockist-visits/:userId" element={<StockistVisitingAdminById />} />

        {/* Financial Management */}
        <Route path="admin-expenses" element={<ExpencesAdmin />} />
        <Route path="admin-expences/:expenseId" element={<ExpencesAdminById />} />
   
        {/* Product Management */}
        <Route path="add-products" element={<AddProduct />} />
        <Route path="all-products" element={<AllProducts />} />
        <Route path="edit-product/:id" element={<EditProduct />} />

        {/* Reporting & Analytics */}
        <Route path="all-visits" element={<AllVisits />} />
        <Route path="sales-targets" element={<SalesTargets />} />

        {/* Team Management */}
        <Route path="super-admins" element={<SuperAdminList />} />
        <Route path="admins" element={<AdminList />} />
        <Route path="opps-team" element={<OppsTeamList />} />
        <Route path="national-heads" element={<NationalHeadList />} />
        <Route path="state-heads" element={<StateHeadList />} />
        <Route path="managers" element={<ManagerList />} />
        <Route path="area-managers" element={<AreaManagerList />} />
        <Route path="zonal-managers" element={<ZonalManagerList />} />
        <Route path="users" element={<UserList />} />

        {/* Communication */}
        <Route path="raised-tickets" element={<GetRaisedTicket />} />
        <Route path="send-notification" element={<SendNotification />} />

        {/* HR Management */}
        <Route path="holiday-calendar" element={<HolidayCalendar />} />
        <Route path="leave-management" element={<LeaveManagement />} />
        <Route path="approval-management" element={<ApprovalManagement />} />
        <Route path="attendance-overview" element={<AttendanceOverview />} />
        <Route path="attendance-report" element={<AttendanceReport />} />
        <Route path="shift-management" element={<ShiftManagement />} />
        <Route path="shift-assignment" element={<ShiftAssignment />} />
        <Route path="shift-assignment/:shiftId" element={<ShiftAssignment />} />
        <Route path="payroll-settings" element={<PayrollSettings />} />
        <Route path="payroll-reports" element={<PayrollReports />} />

        {/* Profile & Settings */}
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />

        {/* Master Data Routes */}
        <Route path="master-data-tabs" element={<MasterDataTabs />} />
      </Route>
    </Routes>
  );
};

export default AdminRoutes;