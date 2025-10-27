// src/routes/MasterDataRoutes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";

// Master Data Components
import MasterDataIndex from "../pages/AdminDashboard/MasterData/index";
import Branches from "../pages/AdminDashboard/MasterData/Branches";
import Departments from "../pages/AdminDashboard/MasterData/Departments";
import EmploymentTypes from "../pages/AdminDashboard/MasterData/EmploymentTypes";
import HeadOffices from "../pages/AdminDashboard/MasterData/HeadOffices";
import States from "../pages/AdminDashboard/MasterData/States";

const MasterDataRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<MasterDataIndex />} />
      <Route path="branches" element={<Branches />} />
      <Route path="departments" element={<Departments />} />
      <Route path="employment-types" element={<EmploymentTypes />} />
      <Route path="head-offices" element={<HeadOffices />} />
      <Route path="states" element={<States />} />
    </Routes>
  );
};

export default MasterDataRoutes;