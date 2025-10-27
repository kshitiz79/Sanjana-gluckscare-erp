import React from 'react';
import { FiUser, FiMail, FiLock, FiPhone, FiUserCheck, FiEye, FiEyeOff, FiMapPin , FiBriefcase} from 'react-icons/fi';
import { BsFillBuildingFill } from 'react-icons/bs';
import MultiSelectHeadOffice from './MultiSelectHeadOffice';

const BasicInfoForm = ({
  formData,
  branches,
  departments,
  designations,
  employmentTypes,
  states,
  managers,
  areaManagers,
  allRoles,
  multiHeadOfficeRoles,
  headOffices,
  selectedBranch,
  setSelectedBranch,
  selectedDepartment,
  setSelectedDepartment,
  selectedDesignation,
  setSelectedDesignation,
  selectedEmploymentType,
  setSelectedEmploymentType,
  selectedHeadOffices,
  setSelectedHeadOffices,
  selectedState,
  setSelectedState,
  selectedManagers,
  setSelectedManagers,
  selectedAreaManagers,
  setSelectedAreaManagers,
  errors,
  showPassword,
  setShowPassword,
  handleChange
}) => {
  const isMultipleHeadOfficeRole = multiHeadOfficeRoles.includes(formData.role);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Employee Code */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiUserCheck className="inline mr-2" />
          Employee Code *
        </label>
        <input
          name="employeeCode"
          type="text"
          value={formData.employeeCode}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.employeeCode ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="Enter employee code"
        />
        {errors.employeeCode && <p className="mt-1 text-sm text-red-600">{errors.employeeCode}</p>}
      </div>

      {/* Name */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiUser className="inline mr-2" />
          Full Name *
        </label>
        <input
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="Enter full name"
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiMail className="inline mr-2" />
          Email Address *
        </label>
        <input
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="user@company.com"
        />
        {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiPhone className="inline mr-2" />
          Mobile Number *
        </label>
        <input
          name="mobileNumber"
          type="tel"
          value={formData.mobileNumber}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.mobileNumber ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          placeholder="10-digit mobile number"
        />
        {errors.mobileNumber && <p className="mt-1 text-sm text-red-600">{errors.mobileNumber}</p>}
      </div>

      {/* Password */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiLock className="inline mr-2" />
          Password *
        </label>
        <div className="relative">
          <input
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleChange}
            className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.password ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
            placeholder="Enter secure password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
          </button>
        </div>
        {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
      </div>

      {/* Gender */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiUser className="inline mr-2" />
          Gender *
        </label>
        <div className="flex space-x-4">
          <label className="inline-flex items-center">
            <input
              type="radio"
              name="gender"
              value="Male"
              checked={formData.gender === 'Male'}
              onChange={handleChange}
              className="form-radio h-5 w-5 text-indigo-600"
            />
            <span className="ml-2 text-gray-700">Male</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              name="gender"
              value="Female"
              checked={formData.gender === 'Female'}
              onChange={handleChange}
              className="form-radio h-5 w-5 text-indigo-600"
            />
            <span className="ml-2 text-gray-700">Female</span>
          </label>
        </div>
      </div>

      {/* Role */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiUserCheck className="inline mr-2" />
          Role *
        </label>
        <select
          name="role"
          value={formData.role}
          onChange={handleChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.role ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
        >
          {allRoles.map(role => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
        {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
      </div>

      {/* Branch */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <BsFillBuildingFill className="inline mr-2" />
          Branch <span className="text-gray-500 text-xs">(Optional - Admin can fill later)</span>
        </label>
        <select
          value={selectedBranch}
          onChange={(e) => setSelectedBranch(e.target.value)}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.branch ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
        >
          <option value="">Select Branch</option>
          {branches.map((branch) => (
            <option key={branch._id} value={branch._id}>
              {branch.name} ({branch.code})
            </option>
          ))}
        </select>
        {errors.branch && <p className="mt-1 text-sm text-red-600">{errors.branch}</p>}
      </div>

      {/* Department */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiBriefcase className="inline mr-2" />
          Department <span className="text-gray-500 text-xs">(Optional - Admin can fill later)</span>
        </label>
        <select
          value={selectedDepartment}
          onChange={(e) => setSelectedDepartment(e.target.value)}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.department ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
        >
          <option value="">Select Department</option>
          {departments.map((department) => (
            <option key={department._id} value={department._id}>
              {department.name} ({department.code})
            </option>
          ))}
        </select>
        {errors.department && <p className="mt-1 text-sm text-red-600">{errors.department}</p>}
      </div>

      {/* Designation */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiBriefcase className="inline mr-2" />
          Designation <span className="text-gray-500 text-xs">(Optional - Admin can fill later)</span>
        </label>
        <select
          value={selectedDesignation}
          onChange={(e) => setSelectedDesignation(e.target.value)}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.designation ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
        >
          <option value="">Select Designation</option>
          {designations.map((designation) => (
            <option key={designation._id} value={designation._id}>
              {designation.name}
            </option>
          ))}
        </select>
        {errors.designation && <p className="mt-1 text-sm text-red-600">{errors.designation}</p>}
      </div>

      {/* Employment Type */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiBriefcase className="inline mr-2" />
          Employment Type <span className="text-gray-500 text-xs">(Optional - Admin can fill later)</span>
        </label>
        <select
          value={selectedEmploymentType}
          onChange={(e) => setSelectedEmploymentType(e.target.value)}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.employmentType ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
        >
          <option value="">Select Employment Type</option>
          {employmentTypes.map((type) => (
            <option key={type._id} value={type._id}>
              {type.name} ({type.code})
            </option>
          ))}
        </select>
        {errors.employmentType && <p className="mt-1 text-sm text-red-600">{errors.employmentType}</p>}
      </div>

      {/* Role-specific fields */}
      {formData.role === 'State Head' ? (
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiMapPin className="inline mr-2" />
            State *
          </label>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.state ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
          >
            <option value="">Select State</option>
            {states.map((state) => (
              <option key={state._id} value={state._id}>
                {state.name} ({state.code})
              </option>
            ))}
          </select>
          {errors.state && <p className="mt-1 text-sm text-red-600">{errors.state}</p>}
          <p className="mt-1 text-xs text-gray-500">
            State Head role requires state assignment instead of head office.
          </p>
        </div>
      ) : ['National Head', 'Opps Team', 'Super Admin', 'Admin'].includes(formData.role) ? (
        /* No head office selection for National Head, Opps Team, Super Admin, Admin - these are organization-level roles */
        <div className="md:col-span-2">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>{formData.role}</strong> is an organization-level role and does not require head office assignment.
            </p>
          </div>
        </div>
      ) : formData.role === 'Area Manager' ? (
        /* Manager Selection for Area Manager - MULTIPLE SELECT */
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiUserCheck className="inline mr-2" />
            Managers *
            <span className="ml-2 text-xs text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
              Multiple selection available
            </span>
          </label>
          <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3">
            {managers.length === 0 ? (
              <p className="text-gray-500 text-sm">No Managers available. Create Managers first.</p>
            ) : (
              managers.map((manager) => (
                <label key={manager._id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedManagers.some(selected => selected._id === manager._id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedManagers([...selectedManagers, manager]);
                      } else {
                        setSelectedManagers(selectedManagers.filter(selected => selected._id !== manager._id));
                      }
                    }}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{manager.name}</p>
                    <p className="text-xs text-gray-500">{manager.email}</p>
                  </div>
                </label>
              ))
            )}
          </div>
          {errors.managers && <p className="mt-1 text-sm text-red-600">{errors.managers}</p>}
          <p className="mt-1 text-xs text-gray-500">
            Area Manager role can report to multiple managers. Select all applicable managers.
          </p>
        </div>
      ) : formData.role === 'Zonal Manager' ? (
        /* Area Manager Selection for Zonal Manager */
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiUserCheck className="inline mr-2" />
            Area Managers *
            <span className="ml-2 text-xs text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
              Multiple selection available
            </span>
          </label>
          <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3">
            {areaManagers.length === 0 ? (
              <p className="text-gray-500 text-sm">No Area Managers available. Create Area Managers first.</p>
            ) : (
              areaManagers.map((areaManager) => (
                <label key={areaManager._id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedAreaManagers.some(selected => selected._id === areaManager._id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedAreaManagers([...selectedAreaManagers, areaManager]);
                      } else {
                        setSelectedAreaManagers(selectedAreaManagers.filter(selected => selected._id !== areaManager._id));
                      }
                    }}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{areaManager.name}</p>
                    <p className="text-xs text-gray-500">{areaManager.email}</p>
                  </div>
                </label>
              ))
            )}
          </div>
          {errors.areaManagers && <p className="mt-1 text-sm text-red-600">{errors.areaManagers}</p>}
          <p className="mt-1 text-xs text-gray-500">
            Zonal Manager role requires Area Manager assignments. Select multiple Area Managers to manage.
          </p>
        </div>
      ) : (
        /* Head Office for Manager and User roles */
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <BsFillBuildingFill className="inline mr-2" />
            Head Office{isMultipleHeadOfficeRole ? 's' : ''} <span className="text-gray-500 text-xs">(Optional - Admin can assign later)</span>
            {isMultipleHeadOfficeRole && (
              <span className="ml-2 text-xs text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
                Multiple selection available
              </span>
            )}
          </label>
          <MultiSelectHeadOffice
            headOffices={headOffices}
            selectedOffices={selectedHeadOffices}
            onSelectionChange={setSelectedHeadOffices}
            isMultiple={isMultipleHeadOfficeRole}
          />
          {errors.headOffice && <p className="mt-1 text-sm text-red-600">{errors.headOffice}</p>}
          <p className="mt-1 text-xs text-gray-500">
            Admin can assign multiple head offices to any role. This is optional and can be completed later.
          </p>
        </div>
      )}
    </div>
  );
};

export default BasicInfoForm;