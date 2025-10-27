import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { fetchUserById, updateUser } from '../../api/userApi';
import { fetchUsersByRole } from '../../api/userApi';
import {
  fetchBranches,
  fetchDepartments,
  fetchEmploymentTypes
} from '../../api/masterApi';
import { fetchHeadOffices } from '../../api/headofficeApi';
import { fetchStates } from '../../api/stateApi';
import { fetchDesignations } from '../../api/designationApi';
import { updateUserPassword } from '../../api/userAdminApi';
import { toast } from 'react-toastify';
import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiUserCheck,
  FiMapPin,
  FiSearch,
  FiArrowLeft,
  FiCheck,
  FiAlertCircle,
  FiEye,
  FiEyeOff,
  FiCalendar,

  FiCreditCard,
  FiBriefcase,
  FiHome,
  FiEdit,
  FiSave,
  FiKey,
  FiCopy,
  FiRefreshCw,

} from 'react-icons/fi';

import IFSCInput from '../../components/IFSCInput';

import { BsFillBuildingFill } from 'react-icons/bs';

// Multi-select searchable component for head offices
const MultiSelectHeadOffice = ({ headOffices, selectedOffices, onSelectionChange, isMultiple }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOffices = headOffices.filter(office =>
    office.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (office) => {
    if (isMultiple) {
      const isSelected = selectedOffices.some(selected => selected._id === office._id);
      if (isSelected) {
        onSelectionChange(selectedOffices.filter(selected => selected._id !== office._id));
      } else {
        onSelectionChange([...selectedOffices, office]);
      }
    } else {
      onSelectionChange([office]);
      setIsOpen(false);
    }
  };

  const removeSelection = (officeId) => {
    onSelectionChange(selectedOffices.filter(selected => selected._id !== officeId));
  };

  return (
    <div className="relative">
      <div
        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all duration-200 cursor-pointer bg-white"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            {selectedOffices.length === 0 ? (
              <span className="text-gray-500">Select head office{isMultiple ? 's' : ''}</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedOffices.map(office => (
                  <span
                    key={office._id}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800"
                  >
                    {office.name}
                    {isMultiple && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSelection(office._id);
                        }}
                        className="ml-2 hover:text-indigo-600"
                      >
                        <FiSearch size={14} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>
          <FiSearch className="text-gray-400" />
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg max-h-60 overflow-hidden">
          <div className="p-3 border-b border-gray-200">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search head offices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
          <div className="max-h-48 overflow-y-auto">
            {filteredOffices.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No head offices found</div>
            ) : (
              filteredOffices.map(office => {
                const isSelected = selectedOffices.some(selected => selected._id === office._id);
                return (
                  <div
                    key={office._id}
                    className={`p-3 hover:bg-gray-50 cursor-pointer flex items-center justify-between ${isSelected ? 'bg-indigo-50 text-indigo-700' : ''
                      }`}
                    onClick={() => handleSelect(office)}
                  >
                    <span>{office.name}</span>
                    {isSelected && <FiCheck size={16} className="text-indigo-600" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const SingleUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isEditMode = location.search.includes('edit=true');

  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'User',
    mobileNumber: '',
    gender: 'Male',
    employeeCode: '',
    salaryType: 'Monthly',
    salaryAmount: '',
    address: '',
    dateOfBirth: '',
    dateOfJoining: '',
    bankDetails: {
      bankName: '',
      branchName: '',
      accountNo: '',
      ifscCode: ''
    },
    emergencyContact: {
      contactNumber: '',
      contactPersonName: '',
      relation: '',
      address: ''
    },
    reference: {
      name: '',
      contactNumber: ''
    }
  });

  const [headOffices, setHeadOffices] = useState([]);
  const [branches, setBranches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [employmentTypes, setEmploymentTypes] = useState([]);
  const [states, setStates] = useState([]);
  const [managers, setManagers] = useState([]);
  const [areaManagers, setAreaManagers] = useState([]);

  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedDesignation, setSelectedDesignation] = useState('');
  const [selectedEmploymentType, setSelectedEmploymentType] = useState('');
  const [selectedHeadOffices, setSelectedHeadOffices] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedManagers, setSelectedManagers] = useState([]);
  const [selectedAreaManagers, setSelectedAreaManagers] = useState([]);

  const [activeTab, setActiveTab] = useState('basic');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // Password reset state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Available roles
  const allRoles = [
    'Super Admin',
    'Admin',
    'Opps Team',
    'National Head',
    'State Head',
    'Zonal Manager',
    'Area Manager',
    'Manager',
    'User'
  ];

  // All roles can have multiple head offices (admin can assign multiple)
  const multiHeadOfficeRoles = ['Super Admin', 'Admin', 'Opps Team', 'National Head', 'State Head', 'Zonal Manager', 'Area Manager', 'Manager', 'User'];

  // Format date for inputs (YYYY-MM-DD)
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // Fetch user details
        const userData = await fetchUserById(id);
        setUser(userData);

        // Prepare form data from user data
        const preparedFormData = {
          name: userData.name || '',
          email: userData.email || '',
          role: userData.role || 'User',
          mobileNumber: userData.mobileNumber || '',
          gender: userData.gender || 'Male',
          employeeCode: userData.employeeCode || '',
          salaryType: userData.salaryType || 'Monthly',
          salaryAmount: userData.salaryAmount || '',
          address: userData.address || '',
          dateOfBirth: formatDateForInput(userData.dateOfBirth) || '',
          dateOfJoining: formatDateForInput(userData.dateOfJoining) || '',
          bankDetails: userData.bankDetails || {
            bankName: '',
            branchName: '',
            accountNo: '',
            ifscCode: ''
          },
          emergencyContact: userData.emergencyContact || {
            contactNumber: '',
            contactPersonName: '',
            relation: '',
            address: ''
          },
          reference: userData.reference || {
            name: '',
            contactNumber: ''
          }
        };

        setFormData(preparedFormData);

        // Fetch reference data first
        const [headOfficesData, statesData, branchesData, departmentsData, designationsData, employmentTypesData] = await Promise.all([
          fetchHeadOffices(),
          fetchStates(),
          fetchBranches(),
          fetchDepartments(),
          fetchDesignations(),
          fetchEmploymentTypes()
        ]);

        // Ensure all data is properly formatted as arrays and handle both id and _id formats
        const formatReferenceData = (data) => {
          if (!data) return [];
          
          // Handle different response formats
          let dataArray = [];
          if (Array.isArray(data)) {
            dataArray = data;
          } else if (data.data && Array.isArray(data.data)) {
            dataArray = data.data;
          } else if (typeof data === 'object') {
            dataArray = [data];
          }
          
          // Ensure each item has _id property (for compatibility with existing code)
          return dataArray.map(item => {
            if (!item._id && item.id) {
              return { ...item, _id: item.id };
            }
            return item;
          });
        };

        const formattedHeadOffices = formatReferenceData(headOfficesData);
        const formattedStates = formatReferenceData(statesData);
        const formattedBranches = formatReferenceData(branchesData);
        const formattedDepartments = formatReferenceData(departmentsData);
        const formattedDesignations = formatReferenceData(designationsData);
        const formattedEmploymentTypes = formatReferenceData(employmentTypesData);

        setHeadOffices(formattedHeadOffices);
        setStates(formattedStates);
        setBranches(formattedBranches);
        setDepartments(formattedDepartments);
        setDesignations(formattedDesignations);
        setEmploymentTypes(formattedEmploymentTypes);

        // NOW set selected references after reference data is available
        // Set selected references - handle both object and ID formats

        // Helper function to extract ID from reference data
        const extractId = (refData) => {
          if (!refData) return '';
          if (typeof refData === 'string') return refData;
          if (typeof refData === 'object') {
            return refData._id || refData.id || '';
          }
          return '';
        };

        if (userData.branch) {
          const branchId = extractId(userData.branch);
          setSelectedBranch(branchId);
        }
        if (userData.department) {
          const departmentId = extractId(userData.department);
          setSelectedDepartment(departmentId);
        }
        if (userData.designation) {
          const designationId = extractId(userData.designation);
          setSelectedDesignation(designationId);
        }
        if (userData.employmentType) {
          const employmentTypeId = extractId(userData.employmentType);
          setSelectedEmploymentType(employmentTypeId);
        }
        if (userData.state) {
          const stateId = extractId(userData.state);
          setSelectedState(stateId);
        }

        // Set head office(s) - now we have the head offices data
        // Use headOffices array field as per project specification
        if (userData.headOffices && Array.isArray(userData.headOffices) && userData.headOffices.length > 0) {
          // For multiple head offices
          setSelectedHeadOffices(userData.headOffices.map(office => {
            if (typeof office === 'object') {
              // Ensure object has _id property for compatibility
              if (!office._id && office.id) {
                return { ...office, _id: office.id };
              }
              return office;
            } else {
              // Find the office in the fetched data
              const foundOffice = formattedHeadOffices.find(ho => ho._id === office || ho.id === office);
              return foundOffice || { _id: office, id: office, name: 'Unknown Office' };
            }
          }));
        } else if (userData.headOffice) {
          // Fallback for single headOffice field (for backward compatibility)
          const headOffice = userData.headOffice;
          if (typeof headOffice === 'object') {
            // Ensure object has _id property for compatibility
            if (!headOffice._id && headOffice.id) {
              setSelectedHeadOffices([{ ...headOffice, _id: headOffice.id }]);
            } else {
              setSelectedHeadOffices([headOffice]);
            }
          } else {
            // Find the office in the fetched data
            const foundOffice = formattedHeadOffices.find(ho => ho._id === headOffice || ho.id === headOffice);
            setSelectedHeadOffices([foundOffice || { _id: headOffice, id: headOffice, name: 'Unknown Office' }]);
          }
        }

        // Fetch role-specific data if needed
        let managersData = [];
        let areaManagersData = [];

        if (userData.role === 'Area Manager') {
          managersData = await fetchUsersByRole('Manager');
          setManagers(managersData);
        }

        if (userData.role === 'Zonal Manager') {
          areaManagersData = await fetchUsersByRole('Area Manager');
          setAreaManagers(areaManagersData);
        }

        // Set managers for Area Manager - now we have the managers data
        if (userData.role === 'Area Manager' && userData.managers) {
          setSelectedManagers(userData.managers.map(manager => {
            if (typeof manager === 'object') {
              return manager;
            } else {
              // Find the manager in the fetched data
              const foundManager = managersData.find(m => m._id === manager);
              return foundManager || { _id: manager, name: 'Unknown Manager', email: '' };
            }
          }));
        }

        // Set area managers for Zonal Manager - now we have the area managers data
        if (userData.role === 'Zonal Manager' && userData.areaManagers) {
          setSelectedAreaManagers(userData.areaManagers.map(manager => {
            if (typeof manager === 'object') {
              return manager;
            } else {
              // Find the area manager in the fetched data
              const foundManager = areaManagersData.find(am => am._id === manager);
              return foundManager || { _id: manager, name: 'Unknown Area Manager', email: '' };
            }
          }));
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load user data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  // Fetch managers when Area Manager role is selected
  useEffect(() => {
    if (formData.role === 'Area Manager' && managers.length === 0) {
      fetchUsersByRole('Manager')
        .then((data) => setManagers(data))
        .catch((err) => {
          console.error(err);
          toast.error('Failed to load manager data');
        });
    }
  }, [formData.role, managers.length]);

  // Fetch area managers when Zonal Manager role is selected
  useEffect(() => {
    if (formData.role === 'Zonal Manager' && areaManagers.length === 0) {
      fetchUsersByRole('Area Manager')
        .then((data) => setAreaManagers(data))
        .catch((err) => {
          console.error(err);
          toast.error('Failed to load area manager data');
        });
    }
  }, [formData.role, areaManagers.length]);

  // Real API functions imported from masterApi

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.includes('.')) {
      // Handle nested objects (e.g., bankDetails.bankName)
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // ONLY VALIDATE REQUIRED BASIC FIELDS
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.role) {
      newErrors.role = 'Role is required';
    }

    if (!formData.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobileNumber.replace(/\D/g, ''))) {
      newErrors.mobileNumber = 'Mobile number must be 10 digits';
    }

    // OPTIONAL FIELDS - Only validate if filled
    if (selectedBranch && !selectedBranch.trim()) {
      newErrors.branch = 'Please select a valid branch';
    }

    if (selectedDepartment && !selectedDepartment.trim()) {
      newErrors.department = 'Please select a valid department';
    }

    if (selectedDesignation && !selectedDesignation.trim()) {
      newErrors.designation = 'Please select a valid designation';
    }

    if (selectedEmploymentType && !selectedEmploymentType.trim()) {
      newErrors.employmentType = 'Please select a valid employment type';
    }

    // Role-specific validation - Only if fields are filled
    if (formData.role === 'State Head' && selectedState && !selectedState.trim()) {
      newErrors.state = 'Please select a valid state for State Head role';
    }

    if (formData.role === 'Area Manager' && selectedManagers.length > 0) {
      const invalidManagers = selectedManagers.filter(m => !m._id);
      if (invalidManagers.length > 0) {
        newErrors.managers = 'Please select valid managers';
      }
    }

    if (formData.role === 'Zonal Manager' && selectedAreaManagers.length > 0) {
      const invalidAreaManagers = selectedAreaManagers.filter(am => !am._id);
      if (invalidAreaManagers.length > 0) {
        newErrors.areaManagers = 'Please select valid area managers';
      }
    }

    if (['Manager', 'User'].includes(formData.role) && selectedHeadOffices.length > 0) {
      const invalidHeadOffices = selectedHeadOffices.filter(ho => !ho._id);
      if (invalidHeadOffices.length > 0) {
        newErrors.headOffice = 'Please select valid head offices';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    try {
      setSaving(true);

      // Prepare update data
      const updateData = {
        ...formData,
        branch: selectedBranch || undefined,
        department: selectedDepartment || undefined,
        designation: selectedDesignation || undefined,
        employmentType: selectedEmploymentType || undefined
      };

      // Add role-specific data
      if (formData.role === 'State Head') {
        updateData.state = selectedState || undefined;
      } else if (formData.role === 'Area Manager') {
        updateData.managers = selectedManagers.length > 0 ? selectedManagers.map(m => m._id) : undefined;
      } else if (formData.role === 'Zonal Manager') {
        updateData.areaManagers = selectedAreaManagers.length > 0 ? selectedAreaManagers.map(am => am._id) : undefined;
      } else if (selectedHeadOffices.length > 0) {
        // For roles that use head offices
        updateData.headOffice = selectedHeadOffices[0]._id;
        if (selectedHeadOffices.length > 1) {
          // For roles that can have multiple head offices
          updateData.headOffices = selectedHeadOffices.map(h => h._id);
        }
      }

      // Clean up empty strings and convert to undefined
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === '' || updateData[key] === null) {
          updateData[key] = undefined;
        }
      });

      await updateUser(id, updateData);
      toast.success('User updated successfully!');

      // Refresh user data
      const updatedUser = await fetchUserById(id);
      setUser(updatedUser);

      // If in edit mode, navigate back to details view
      if (isEditMode) {
        navigate(`/admin-dashboard/all-user/${id}`);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Server error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (!newPassword || newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    try {
      setIsUpdatingPassword(true);
      await updateUserPassword(id, newPassword);
      toast.success('Password updated successfully!');
      setNewPassword('');
      setConfirmPassword('');
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to update password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const generateRandomPassword = (length = 12) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()_-+=';
    let pwd = '';
    for (let i = 0; i < length; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  };

  const handleGenerateTempPassword = async () => {
    const temp = generateRandomPassword();
    setNewPassword(temp);
    setConfirmPassword(temp);
    try {
      await navigator.clipboard.writeText(temp);
      toast.success('Temporary password generated and copied to clipboard');
    } catch {
      toast.info('Temporary password generated. Please copy it manually');
    }
    setShowNewPassword(true);
    setShowConfirmPassword(true);
  };

  const isMultipleHeadOfficeRole = multiHeadOfficeRoles.includes(formData.role);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'basic':
        return renderBasicInfoTab();
      case 'employment':
        return renderEmploymentInfoTab();
      case 'bank':
        return renderBankDetailsTab();
      case 'emergency':
        return renderEmergencyContactTab();
      case 'password':
        return renderPasswordTab();
      default:
        return renderBasicInfoTab();
    }
  };

  const renderBasicInfoTab = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Employee Code */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiUserCheck className="inline mr-2" />
            Employee Code
          </label>
          <input
            name="employeeCode"
            type="text"
            value={formData.employeeCode}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.employeeCode ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors.employeeCode && <p className="mt-1 text-sm text-red-600">{errors.employeeCode}</p>}
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiUser className="inline mr-2" />
            Full Name
          </label>
          <input
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiMail className="inline mr-2" />
            Email Address
          </label>
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
        </div>

        {/* Mobile Number */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiPhone className="inline mr-2" />
            Mobile Number
          </label>
          <input
            name="mobileNumber"
            type="tel"
            value={formData.mobileNumber}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.mobileNumber ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors.mobileNumber && <p className="mt-1 text-sm text-red-600">{errors.mobileNumber}</p>}
        </div>

        {/* Gender */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiUser className="inline mr-2" />
            Gender
          </label>
          <div className="flex space-x-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="gender"
                value="Male"
                checked={formData.gender === 'Male'}
                onChange={handleChange}
                disabled={!isEditMode}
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
                disabled={!isEditMode}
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
            Role
          </label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.role ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
            Branch
          </label>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.branch ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
            Department
          </label>
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.department ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
            Designation
          </label>
          <select
            value={selectedDesignation}
            onChange={(e) => setSelectedDesignation(e.target.value)}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.designation ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
            Employment Type
          </label>
          <select
            value={selectedEmploymentType}
            onChange={(e) => setSelectedEmploymentType(e.target.value)}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.employmentType ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
              State
            </label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              disabled={!isEditMode}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.state ? 'border-red-300 bg-red-50' : 'border-gray-300'
                } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
        ) : formData.role === 'Area Manager' ? (
          /* Manager Selection for Area Manager - MULTIPLE SELECT */
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <FiUserCheck className="inline mr-2" />
              Managers
              <span className="ml-2 text-xs text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
                Multiple selection available
              </span>
            </label>
            <div className={`space-y-2 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3 ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}>
              {managers.length === 0 ? (
                <p className="text-gray-500 text-sm">No Managers available. Create Managers first.</p>
              ) : (
                managers.map((manager) => (
                  <label key={manager._id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedManagers.some(selected => selected._id === manager._id)}
                      onChange={(e) => {
                        if (!isEditMode) return;
                        if (e.target.checked) {
                          setSelectedManagers([...selectedManagers, manager]);
                        } else {
                          setSelectedManagers(selectedManagers.filter(selected => selected._id !== manager._id));
                        }
                      }}
                      disabled={!isEditMode}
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
              Area Managers
              <span className="ml-2 text-xs text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
                Multiple selection available
              </span>
            </label>
            <div className={`space-y-2 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3 ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}>
              {areaManagers.length === 0 ? (
                <p className="text-gray-500 text-sm">No Area Managers available. Create Area Managers first.</p>
              ) : (
                areaManagers.map((areaManager) => (
                  <label key={areaManager._id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedAreaManagers.some(selected => selected._id === areaManager._id)}
                      onChange={(e) => {
                        if (!isEditMode) return;
                        if (e.target.checked) {
                          setSelectedAreaManagers([...selectedAreaManagers, areaManager]);
                        } else {
                          setSelectedAreaManagers(selectedAreaManagers.filter(selected => selected._id !== areaManager._id));
                        }
                      }}
                      disabled={!isEditMode}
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
        ) : ['Super Admin', 'Admin', 'Opps Team', 'National Head'].includes(formData.role) ? (
          /* No assignment needed for high-level roles */
          <div className="md:col-span-2">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-center">
                <FiUserCheck className="w-5 h-5 text-blue-600 mr-3" />
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    {formData.role} Role - No Assignment Required
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    This role operates at the organizational level and doesn't require head office assignment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Head Office for Manager and User roles */
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <BsFillBuildingFill className="inline mr-2" />
              Head Office{isMultipleHeadOfficeRole ? 's' : ''}
              {isMultipleHeadOfficeRole && (
                <span className="ml-2 text-xs text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
                  Multiple selection available
                </span>
              )}
            </label>
            {isEditMode ? (
              <MultiSelectHeadOffice
                headOffices={headOffices}
                selectedOffices={selectedHeadOffices}
                onSelectionChange={setSelectedHeadOffices}
                isMultiple={isMultipleHeadOfficeRole}
              />
            ) : (
              <div className="flex flex-wrap gap-2 p-3 border border-gray-300 rounded-lg bg-gray-100">
                {selectedHeadOffices.length === 0 ? (
                  <span className="text-gray-500">No head office assigned</span>
                ) : (
                  selectedHeadOffices.map(office => (
                    <span
                      key={office._id}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800"
                    >
                      {office.name}
                    </span>
                  ))
                )}
              </div>
            )}
            {errors.headOffice && <p className="mt-1 text-sm text-red-600">{errors.headOffice}</p>}
            <p className="mt-1 text-xs text-gray-500">
              {isMultipleHeadOfficeRole
                ? 'This role can be assigned to multiple head offices.'
                : 'Select the head office this user is assigned to.'
              }
            </p>
          </div>
        )}
      </div>
    );
  };

  const renderEmploymentInfoTab = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Salary Type */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">

            Salary Type
          </label>
          <div className="flex space-x-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="salaryType"
                value="Monthly"
                checked={formData.salaryType === 'Monthly'}
                onChange={handleChange}
                disabled={!isEditMode}
                className="form-radio h-5 w-5 text-indigo-600"
              />
              <span className="ml-2 text-gray-700">Monthly</span>
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="salaryType"
                value="Yearly"
                checked={formData.salaryType === 'Yearly'}
                onChange={handleChange}
                disabled={!isEditMode}
                className="form-radio h-5 w-5 text-indigo-600"
              />
              <span className="ml-2 text-gray-700">Yearly</span>
            </label>
          </div>
        </div>

        {/* Salary Amount */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">

            Salary Amount
          </label>
          <input
            name="salaryAmount"
            type="number"
            value={formData.salaryAmount}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.salaryAmount ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors.salaryAmount && <p className="mt-1 text-sm text-red-600">{errors.salaryAmount}</p>}
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiHome className="inline mr-2" />
            Address
          </label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.address ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            rows={3}
          />
          {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
        </div>

        {/* Date of Birth */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiCalendar className="inline mr-2" />
            Date of Birth
          </label>
          <input
            name="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.dateOfBirth ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors.dateOfBirth && <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth}</p>}
        </div>

        {/* Date of Joining */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiCalendar className="inline mr-2" />
            Date of Joining
          </label>
          <input
            name="dateOfJoining"
            type="date"
            value={formData.dateOfJoining}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors.dateOfJoining ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors.dateOfJoining && <p className="mt-1 text-sm text-red-600">{errors.dateOfJoining}</p>}
        </div>

        {/* Reference Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiUser className="inline mr-2" />
            Reference Name (Optional)
          </label>
          <input
            name="reference.name"
            type="text"
            value={formData.reference.name || ''}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 border-gray-300 ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
        </div>

        {/* Reference Contact */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiPhone className="inline mr-2" />
            Reference Contact (Optional)
          </label>
          <input
            name="reference.contactNumber"
            type="tel"
            value={formData.reference.contactNumber || ''}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 border-gray-300 ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
        </div>
      </div>
    );
  };

  const renderBankDetailsTab = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Bank Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiCreditCard className="inline mr-2" />
            Bank Name
          </label>
          <input
            name="bankDetails.bankName"
            type="text"
            value={formData.bankDetails.bankName || ''}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['bankDetails.bankName'] ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors['bankDetails.bankName'] && <p className="mt-1 text-sm text-red-600">{errors['bankDetails.bankName']}</p>}
        </div>

        {/* Branch Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiCreditCard className="inline mr-2" />
            Branch Name
          </label>
          <input
            name="bankDetails.branchName"
            type="text"
            value={formData.bankDetails.branchName || ''}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['bankDetails.branchName'] ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors['bankDetails.branchName'] && <p className="mt-1 text-sm text-red-600">{errors['bankDetails.branchName']}</p>}
        </div>

        {/* Account Number */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiCreditCard className="inline mr-2" />
            Account Number
          </label>
          <input
            name="bankDetails.accountNo"
            type="text"
            value={formData.bankDetails.accountNo || ''}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['bankDetails.accountNo'] ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors['bankDetails.accountNo'] && <p className="mt-1 text-sm text-red-600">{errors['bankDetails.accountNo']}</p>}
        </div>

        {/* IFSC Code */}
        <div className="md:col-span-2">
          <IFSCInput
            value={formData.bankDetails.ifscCode || ''}
            onChange={(ifscCode) => setFormData(prev => ({
              ...prev,
              bankDetails: { ...prev.bankDetails, ifscCode }
            }))}
            onBankDetailsChange={(bankDetails) => {
              if (bankDetails) {
                setFormData(prev => ({
                  ...prev,
                  bankDetails: {
                    ...prev.bankDetails,
                    bankName: bankDetails.bankName,
                    branchName: bankDetails.branchName,
                    ifscCode: bankDetails.ifscCode
                  }
                }));
              }
            }}
            label="IFSC Code"
            required={false}
            disabled={!isEditMode}
            error={errors['bankDetails.ifscCode']}
          />
        </div>
      </div>
    );
  };

  const renderEmergencyContactTab = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Contact Person Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiUser className="inline mr-2" />
            Contact Person Name
          </label>
          <input
            name="emergencyContact.contactPersonName"
            type="text"
            value={formData.emergencyContact.contactPersonName || ''}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['emergencyContact.contactPersonName'] ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors['emergencyContact.contactPersonName'] && <p className="mt-1 text-sm text-red-600">{errors['emergencyContact.contactPersonName']}</p>}
        </div>

        {/* Contact Number */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiPhone className="inline mr-2" />
            Contact Number
          </label>
          <input
            name="emergencyContact.contactNumber"
            type="tel"
            value={formData.emergencyContact.contactNumber || ''}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['emergencyContact.contactNumber'] ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors['emergencyContact.contactNumber'] && <p className="mt-1 text-sm text-red-600">{errors['emergencyContact.contactNumber']}</p>}
        </div>

        {/* Relation */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiUser className="inline mr-2" />
            Relation
          </label>
          <input
            name="emergencyContact.relation"
            type="text"
            value={formData.emergencyContact.relation || ''}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['emergencyContact.relation'] ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
          {errors['emergencyContact.relation'] && <p className="mt-1 text-sm text-red-600">{errors['emergencyContact.relation']}</p>}
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FiHome className="inline mr-2" />
            Address
          </label>
          <textarea
            name="emergencyContact.address"
            value={formData.emergencyContact.address || ''}
            onChange={handleChange}
            disabled={!isEditMode}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${errors['emergencyContact.address'] ? 'border-red-300 bg-red-50' : 'border-gray-300'
              } ${!isEditMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            rows={3}
          />
          {errors['emergencyContact.address'] && <p className="mt-1 text-sm text-red-600">{errors['emergencyContact.address']}</p>}
        </div>
      </div>
    );
  };

  const renderPasswordTab = () => {
    return (
      <div className="space-y-6 mt-6">
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start">
            <FiAlertCircle className="w-5 h-5 text-yellow-600 mr-3 mt-0.5" />
            <div className="text-sm text-yellow-800">
              <p className="font-semibold mb-1">Password Management</p>
              <p>This section allows administrators to reset the user's password. The user will need to use this password for their next login.</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <FiLock className="inline mr-2" />
              New Password
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 pr-10"
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showNewPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <FiLock className="inline mr-2" />
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 pr-10"
                placeholder="Confirm new password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={handleGenerateTempPassword}
              type="button"
              className="flex-1 bg-yellow-100 text-yellow-800 px-4 py-3 rounded-lg hover:bg-yellow-200 transition-all font-medium flex items-center justify-center"
            >
              <FiRefreshCw className="mr-2" /> Generate Secure Password</button>
            <button
              onClick={handlePasswordUpdate}
              disabled={isUpdatingPassword}
              className="flex-1 bg-indigo-600 text-white px-4 py-3 rounded-lg hover:bg-indigo-700 transition-all font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUpdatingPassword ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Updating...
                </>
              ) : (
                <>
                  <FiKey className="mr-2" /> Update Password
                </>
              )}
            </button>
          </div>

          {newPassword && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg mt-4">
              <div className="flex items-start">
                <FiCheck className="w-5 h-5 text-green-600 mr-3 mt-0.5" />
                <div className="text-sm text-green-800">
                  <p className="font-semibold mb-1">Password Generated</p>
                  <p>A secure password has been generated. Click "Update Password" to apply it.</p>
                  <div className="mt-2 p-2 bg-white border border-green-200 rounded-md flex items-center justify-between">
                    <code className="text-green-700 font-mono">{showNewPassword ? newPassword : '••••••••••••'}</code>
                    <button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(newPassword);
                          toast.success('Password copied to clipboard');
                        } catch {
                          toast.error('Failed to copy password');
                        }
                      }}
                      className="text-green-700 hover:text-green-900"
                    >
                      <FiCopy />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mb-3"></div>
          <p className="text-gray-600">Loading user details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Simplified Process Notice */}
        {isEditMode && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start">
              <FiAlertCircle className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">Flexible Profile Editing:</p>
                <p className="text-xs">
                  Only basic fields marked with * are required. All other fields are optional and can be left empty.
                  Admin can complete user profiles gradually as information becomes available.
                </p>
              </div>
            </div>
          </div>
        )}
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/admin-dashboard/all-user')}
            className="flex items-center text-gray-600 hover:text-indigo-600 transition-colors"
          >
            <FiArrowLeft className="mr-2" /> Back to All Users
          </button>
        </div>

        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-2xl shadow-sm">
              {formData.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{formData.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${formData.role === 'Super Admin' ? 'bg-purple-100 text-purple-800' :
                  formData.role === 'Admin' ? 'bg-red-100 text-red-800' :
                    formData.role === 'Opps Team' ? 'bg-blue-100 text-blue-800' :
                      formData.role === 'National Head' ? 'bg-orange-100 text-orange-800' :
                        formData.role === 'State Head' ? 'bg-yellow-100 text-yellow-800' :
                          formData.role === 'Zonal Manager' ? 'bg-pink-100 text-pink-800' :
                            formData.role === 'Area Manager' ? 'bg-green-100 text-green-800' :
                              formData.role === 'Manager' ? 'bg-indigo-100 text-indigo-800' :
                                'bg-gray-100 text-gray-800'
                  }`}>
                  {formData.role}
                </span>
                {user && user.isActive === false && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Inactive
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 mt-1">Employee Code: {formData.employeeCode}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            {isEditMode ? (
              <>
                <button
                  onClick={() => navigate(`/admin-dashboard/all-user/${id}`)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all flex items-center justify-center"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center justify-center disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <FiSave className="mr-2" /> Save Changes
                    </>
                  )}
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate(`/admin-dashboard/all-user/${id}?edit=true`)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center"
              >
                <FiEdit className="mr-2" /> Edit User
              </button>
            )}
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="bg-white rounded-t-xl shadow-sm border-b border-gray-200">
          <div className="flex overflow-x-auto">
            <button
              onClick={() => setActiveTab('basic')}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap ${activeTab === 'basic'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300 border-b-2 border-transparent'
                }`}
            >
              <FiUser className="inline mr-2" /> Basic Information
            </button>
            <button
              onClick={() => setActiveTab('employment')}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap ${activeTab === 'employment'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300 border-b-2 border-transparent'
                }`}
            >
              <FiBriefcase className="inline mr-2" /> Employment
            </button>
            <button
              onClick={() => setActiveTab('bank')}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap ${activeTab === 'bank'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300 border-b-2 border-transparent'
                }`}
            >
              <FiCreditCard className="inline mr-2" /> Bank Details
            </button>
            <button
              onClick={() => setActiveTab('emergency')}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap ${activeTab === 'emergency'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300 border-b-2 border-transparent'
                }`}
            >
              <FiPhone className="inline mr-2" /> Emergency Contact
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap ${activeTab === 'password'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300 border-b-2 border-transparent'
                }`}
            >
              <FiKey className="inline mr-2" /> Password
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-b-xl shadow-sm p-6 mb-6">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default SingleUser;