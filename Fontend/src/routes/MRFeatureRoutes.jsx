// src/routes/MRFeatureRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";

// Profile & Settings
import UserProfile from "../pages/UserDashboard/Profile";

// Content & Resources
import PdfAndFiles from "../pages/UserDashboard/PdfAndFiles";
import ProductList from "../pages/UserDashboard/Product";
import SingleProduct from "../pages/UserDashboard/SingleProduct";
import Broucher from "../pages/UserDashboard/Broucher";
import DailyPost from "../pages/UserDashboard/DailyPost";
import PromotionImg from "../pages/UserDashboard/PromotionImg";

// Partner Management
import AddDoctor from "../pages/UserDashboard/AddDoctor";
import AddChemist from "../pages/UserDashboard/AddChemist";
import AddStockist from "../pages/UserDashboard/AddStockist";

// Activities & Visits

import DoctorVisitingNew from "../pages/UserDashboard/DoctorVisitingNew";
import ChemistVisitingNew from "../pages/UserDashboard/ChemistVisitingNew";
import StockistVisitingNew from "../pages/UserDashboard/StockistVisitingNew";

// Orders & Expenses

import Expences from "../pages/UserDashboard/Expences";

// Communication & Support
import RaiseTicket from "../pages/UserDashboard/RaiseTicket";
import GetNotification from "../pages/UserDashboard/GetNotification";

// Reports & Analytics
import Report from "../pages/UserDashboard/Report";
import MyTargets from "../pages/UserDashboard/MyTargets";

// HR & Attendance
import Attendance from "../pages/UserDashboard/Attendance";
import LeaveApplication from "../pages/UserDashboard/LeaveApplication";
import MyLeaves from "../pages/UserDashboard/MyLeaves";
import HolidayCalendarView from "../pages/UserDashboard/HolidayCalendarView";

const MRFeatureRoutes = () => {
  return (
    <Routes>
      {/* Profile */}
      <Route path="profile" element={<UserProfile />} />

      {/* Content & Resources */}
      <Route path="pdf-files" element={<PdfAndFiles />} />
      <Route path="add-products" element={<ProductList />} />
      <Route path="product/:productId" element={<SingleProduct />} />
      <Route path="brochers-img" element={<Broucher />} />
      <Route path="daily-img" element={<DailyPost />} />
      <Route path="promotional-img" element={<PromotionImg />} />

      {/* Partner Management */}
      <Route path="add-doctor" element={<AddDoctor />} />
      <Route path="add-chemist" element={<AddChemist />} />
      <Route path="add-stockist" element={<AddStockist />} />

      {/* Activities & Visits */}

      <Route path="doctor-visiting" element={<DoctorVisitingNew />} />
      <Route path="chemist-visit" element={<ChemistVisitingNew />} />
      <Route path="stockist-visit" element={<StockistVisitingNew />} />

      {/* Orders & Financial */}
      
      <Route path="expences" element={<Expences />} />

      {/* Communication & Support */}
      <Route path="raise-ticket" element={<RaiseTicket />} />
      <Route path="get-notification" element={<GetNotification />} />

      {/* Reports & Performance */}
      <Route path="reports/*" element={<Report />} />
      <Route path="my-targets" element={<MyTargets />} />

      {/* HR & Attendance */}
      <Route path="attendance" element={<Attendance />} />
      <Route path="leave-application" element={<LeaveApplication />} />
      <Route path="my-leaves" element={<MyLeaves />} />
      <Route path="holiday-calendar" element={<HolidayCalendarView />} />
    </Routes>
  );
};

export default MRFeatureRoutes;