import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../../api/authApi';
import { fetchUsersByRole } from '../../api/userApi';
import {
  fetchBranches,
  fetchDepartments,
  fetchEmploymentTypes
} from '../../api/masterApi';
import { fetchHeadOffices } from '../../api/headofficeApi';
import { fetchStates } from '../../api/stateApi';
import { fetchDesignations } from '../../api/designationApi';
import { toast } from 'react-toastify';
import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiUserCheck,
  FiMapPin,
  FiSearch,
  FiX,
  FiCheck,
  FiAlertCircle,
  FiEye,
  FiEyeOff,
  FiCalendar,

  FiCreditCard,
  FiBriefcase,
  FiHome,
  FiBook,
  FiChevronRight,
  FiChevronLeft,
  FiSave,
  FiUpload
} from 'react-icons/fi';

import IFSCInput from '../../components/IFSCInput';
import MultiSelectHeadOffice from '../../components/user/MultiSelectHeadOffice';
import BasicInfoForm from '../../components/user/BasicInfoForm';
import EmploymentInfoForm from '../../components/user/EmploymentInfoForm';
import BankDetailsForm from '../../components/user/BankDetailsForm';
import EmergencyContactForm from '../../components/user/EmergencyContactForm';
import DocumentsForm from '../../components/user/DocumentsForm';
import ReviewForm from '../../components/user/ReviewForm';

import { BsFillBuildingFill } from 'react-icons/bs';

export default function CreateUser() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    // REQUIRED BASIC FIELDS ONLY
    name: '',
    email: '',
    password: '',
    role: 'User',
    mobileNumber: '',
    gender: 'Male',
    employeeCode: '',

    // OPTIONAL FIELDS - Admin can fill later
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

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');


  // Documents state
  const [documents, setDocuments] = useState({
    aadharCard: null,
    panCard: null,
    drivingLicense: null,
    passportPhoto: null
  });

  const [documentPreviews, setDocumentPreviews] = useState({
    aadharCard: null,
    panCard: null,
    drivingLicense: null,
    passportPhoto: null
  });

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

  useEffect(() => {
    // Fetch initial data
    const fetchInitialData = async () => {
      try {
        const [headOfficesData, statesData, branchesData, departmentsData, designationsData, employmentTypesData] = await Promise.all([
          fetchHeadOffices(),
          fetchStates(),
          fetchBranches(),
          fetchDepartments(),
          fetchDesignations(),
          fetchEmploymentTypes()
        ]);

        console.log('CreateUser - Head Offices Data:', headOfficesData);
        console.log('CreateUser - States Data:', statesData);
        console.log('CreateUser - Head Offices Array Check:', Array.isArray(headOfficesData));
        console.log('CreateUser - States Array Check:', Array.isArray(statesData));

        const processedHeadOffices = Array.isArray(headOfficesData) ? headOfficesData : [];
        const processedStates = Array.isArray(statesData) ? statesData : [];

        console.log('CreateUser - Processed Head Offices:', processedHeadOffices);
        console.log('CreateUser - Processed States:', processedStates);

        setHeadOffices(processedHeadOffices);
        setStates(processedStates);
        setBranches(branchesData);
        setDepartments(departmentsData);
        setDesignations(designationsData);
        setEmploymentTypes(employmentTypesData);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load required data');
      }
    };

    fetchInitialData();
  }, []);

  // Fetch managers when Area Manager role is selected
  useEffect(() => {
    if (formData.role === 'Area Manager') {
      fetchUsersByRole('Manager')
        .then((data) => setManagers(data))
        .catch((err) => {
          console.error(err);
          toast.error('Failed to load manager data');
        });
    }
  }, [formData.role]);

  // Fetch area managers when Zonal Manager role is selected
  useEffect(() => {
    if (formData.role === 'Zonal Manager') {
      fetchUsersByRole('Area Manager')
        .then((data) => setAreaManagers(data))
        .catch((err) => {
          console.error(err);
          toast.error('Failed to load area manager data');
        });
    }
  }, [formData.role]);

  // Import real API functions at the top of the file

  const validateBasicInfo = () => {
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

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.role) {
      newErrors.role = 'Role is required';
    }

    if (!formData.employeeCode.trim()) {
      newErrors.employeeCode = 'Employee code is required';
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
      // Validate managers if any are selected
      const invalidManagers = selectedManagers.filter(m => !m._id);
      if (invalidManagers.length > 0) {
        newErrors.managers = 'Please select valid managers';
      }
    }

    if (formData.role === 'Zonal Manager' && selectedAreaManagers.length > 0) {
      // Validate area managers if any are selected
      const invalidAreaManagers = selectedAreaManagers.filter(am => !am._id);
      if (invalidAreaManagers.length > 0) {
        newErrors.areaManagers = 'Please select valid area managers';
      }
    }

    // Head office validation - Only validate if any are selected (optional for all roles)
    if (selectedHeadOffices.length > 0) {
      const invalidHeadOffices = selectedHeadOffices.filter(ho => !ho._id);
      if (invalidHeadOffices.length > 0) {
        newErrors.headOffice = 'Please select valid head offices';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateEmploymentInfo = () => {
    const newErrors = {};

    // Make all employment fields optional - admin can fill later
    if (formData.salaryAmount && (isNaN(formData.salaryAmount) || parseFloat(formData.salaryAmount) <= 0)) {
      newErrors.salaryAmount = 'Please enter a valid salary amount';
    }

    // No required validation - all fields are optional
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateBankDetails = () => {
    const newErrors = {};
    const { bankDetails } = formData;

    // Make all bank details optional - admin can fill later
    if (bankDetails.ifscCode && bankDetails.ifscCode.trim() && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bankDetails.ifscCode)) {
      newErrors['bankDetails.ifscCode'] = 'Please enter a valid IFSC code';
    }

    // No required validation - all fields are optional
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateEmergencyContact = () => {
    const newErrors = {};
    const { emergencyContact } = formData;

    // Make all emergency contact fields optional - admin can fill later
    if (emergencyContact.contactNumber && emergencyContact.contactNumber.trim() && !/^\d{10}$/.test(emergencyContact.contactNumber.replace(/\D/g, ''))) {
      newErrors['emergencyContact.contactNumber'] = 'Contact number must be 10 digits';
    }

    // No required validation - all fields are optional
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };



  const handleNextStep = () => {
    let isValid = false;

    switch (currentStep) {
      case 1:
        isValid = validateBasicInfo();
        break;
      case 2:
        isValid = validateEmploymentInfo();
        break;
      case 3:
        isValid = validateBankDetails();
        break;
      case 4:
        isValid = validateEmergencyContact();
        break;
      default:
        isValid = true;
    }

    if (isValid) {
      setCurrentStep(prevStep => prevStep + 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(prevStep => prevStep - 1);
    window.scrollTo(0, 0);
  };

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

  const handleFileChange = (e) => {
    const { name, files } = e.target;

    if (files && files[0]) {
      // Update document file
      setDocuments(prev => ({
        ...prev,
        [name]: files[0]
      }));

      // Create preview URL
      const previewUrl = URL.createObjectURL(files[0]);
      setDocumentPreviews(prev => ({
        ...prev,
        [name]: previewUrl
      }));

      // Clear error
      if (errors[name]) {
        setErrors(prev => ({
          ...prev,
          [name]: ''
        }));
      }
    }
  };
const handleCreateUser = async () => {
  const validBasic = validateBasicInfo();

  if (!validBasic) {
    toast.error("Please fill all required basic fields");
    return;
  }

  setLoading(true);
  setSuccess('');

  try {
    const hasFiles = Object.values(documents).some(file => file !== null);
    let data;

    if (hasFiles) {
      const formDataObj = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (typeof value === 'object' && value !== null && !(value instanceof File)) {
          formDataObj.append(key, JSON.stringify(value));
        } else {
          formDataObj.append(key, value);
        }
      });

      Object.entries(documents).forEach(([key, file]) => {
        if (file) {
          formDataObj.append(key, file);
        }
      });

      formDataObj.append('branch', selectedBranch);
      formDataObj.append('department', selectedDepartment);
      formDataObj.append('designation', selectedDesignation);
      formDataObj.append('employmentType', selectedEmploymentType);

      if (formData.role === 'State Head') {
        formDataObj.append('state', selectedState);
      } else if (formData.role === 'Area Manager') {
        formDataObj.append('managers', JSON.stringify(selectedManagers.map(m => m._id)));
      } else if (formData.role === 'Zonal Manager') {
        formDataObj.append('areaManagers', JSON.stringify(selectedAreaManagers.map(am => am._id)));
      }

      if (selectedHeadOffices.length > 0) {
        formDataObj.append('headOffices', JSON.stringify(selectedHeadOffices.map(h => h._id)));
      }

      data = await registerUser(formDataObj);
    } else {
      const payload = {
        ...formData,
        branch: selectedBranch,
        department: selectedDepartment,
        designation: selectedDesignation,
        employmentType: selectedEmploymentType,
        headOffices: selectedHeadOffices.map(h => h._id) // Send headOffices as array
      };

      if (formData.role === 'State Head') {
        payload.state = selectedState;
      } else if (formData.role === 'Area Manager') {
        payload.managers = selectedManagers.map(m => m._id);
      } else if (formData.role === 'Zonal Manager') {
        payload.areaManagers = selectedAreaManagers.map(am => am._id);
      }

      data = await registerUser(payload);
    }

    // Log response for debugging
    console.log('API Response:', data);

    setSuccess(`User created successfully! Welcome ${data.user?.name || data.data?.name || 'new user'}`);
    toast.success('User created successfully!');

    // Reset form
    setFormData({
      name: '',
      email: '',
      password: '',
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

    setSelectedBranch('');
    setSelectedDepartment('');
    setSelectedDesignation('');
    setSelectedEmploymentType('');
    setSelectedHeadOffices([]);
    setSelectedState('');
    setSelectedManagers([]);
    setSelectedAreaManagers([]);
    setDocuments({
      aadharCard: null,
      panCard: null,
      drivingLicense: null,
      passportPhoto: null
    });
    setDocumentPreviews({
      aadharCard: null,
      panCard: null,
      drivingLicense: null,
      passportPhoto: null
    });
    setErrors({});
    setCurrentStep(1);

    setTimeout(() => {
      navigate('/admin-dashboard/all-user');
    }, 2000);
  } catch (err) {
    console.error('Error in handleCreateUser:', err);
    console.error('Error response:', err.response?.data);
    toast.error(err.response?.data?.message || err.message || 'Server error. Please try again.');
    setErrors({ submit: err.response?.data?.message || err.message || 'Server error. Please try again.' });
  } finally {
    setLoading(false);
  }
};


  // Determine active step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoForm
            formData={formData}
            branches={branches}
            departments={departments}
            designations={designations}
            employmentTypes={employmentTypes}
            states={states}
            managers={managers}
            areaManagers={areaManagers}
            allRoles={allRoles}
            multiHeadOfficeRoles={multiHeadOfficeRoles}
            headOffices={headOffices}
            selectedBranch={selectedBranch}
            setSelectedBranch={setSelectedBranch}
            selectedDepartment={selectedDepartment}
            setSelectedDepartment={setSelectedDepartment}
            selectedDesignation={selectedDesignation}
            setSelectedDesignation={setSelectedDesignation}
            selectedEmploymentType={selectedEmploymentType}
            setSelectedEmploymentType={setSelectedEmploymentType}
            selectedHeadOffices={selectedHeadOffices}
            setSelectedHeadOffices={setSelectedHeadOffices}
            selectedState={selectedState}
            setSelectedState={setSelectedState}
            selectedManagers={selectedManagers}
            setSelectedManagers={setSelectedManagers}
            selectedAreaManagers={selectedAreaManagers}
            setSelectedAreaManagers={setSelectedAreaManagers}
            errors={errors}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            handleChange={handleChange}
          />
        );
      case 2:
        return (
          <EmploymentInfoForm
            formData={formData}
            errors={errors}
            handleChange={handleChange}
          />
        );
      case 3:
        return (
          <BankDetailsForm
            formData={formData}
            errors={errors}
            handleChange={handleChange}
          />
        );
      case 4:
        return (
          <EmergencyContactForm
            formData={formData}
            errors={errors}
            handleChange={handleChange}
          />
        );
      case 5:
        return (
          <DocumentsForm
            documents={documents}
            documentPreviews={documentPreviews}
            errors={errors}
            handleFileChange={handleFileChange}
            setDocuments={setDocuments}
            setDocumentPreviews={setDocumentPreviews}
          />
        );
      case 6:
        return (
          <ReviewForm
            formData={formData}
            branches={branches}
            departments={departments}
            designations={designations}
            employmentTypes={employmentTypes}
            states={states}
            selectedBranch={selectedBranch}
            selectedDepartment={selectedDepartment}
            selectedDesignation={selectedDesignation}
            selectedEmploymentType={selectedEmploymentType}
            selectedState={selectedState}
            selectedManagers={selectedManagers}
            selectedAreaManagers={selectedAreaManagers}
            selectedHeadOffices={selectedHeadOffices}
            documents={documents}
          />
        );
      default:
        return (
          <BasicInfoForm
            formData={formData}
            branches={branches}
            departments={departments}
            designations={designations}
            employmentTypes={employmentTypes}
            states={states}
            managers={managers}
            areaManagers={areaManagers}
            allRoles={allRoles}
            multiHeadOfficeRoles={multiHeadOfficeRoles}
            headOffices={headOffices}
            selectedBranch={selectedBranch}
            setSelectedBranch={setSelectedBranch}
            selectedDepartment={selectedDepartment}
            setSelectedDepartment={setSelectedDepartment}
            selectedDesignation={selectedDesignation}
            setSelectedDesignation={setSelectedDesignation}
            selectedEmploymentType={selectedEmploymentType}
            setSelectedEmploymentType={setSelectedEmploymentType}
            selectedHeadOffices={selectedHeadOffices}
            setSelectedHeadOffices={setSelectedHeadOffices}
            selectedState={selectedState}
            setSelectedState={setSelectedState}
            selectedManagers={selectedManagers}
            setSelectedManagers={setSelectedManagers}
            selectedAreaManagers={selectedAreaManagers}
            setSelectedAreaManagers={setSelectedAreaManagers}
            errors={errors}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            handleChange={handleChange}
          />
        );
    }
  };





  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">


        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
            <FiUserCheck className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Create New User</h1>
          <p className="mt-2 text-gray-600">Add a new team member to your organization</p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
            <FiCheck className="w-5 h-5 text-green-600 mr-3" />
            <span className="text-green-800">{success}</span>
          </div>
        )}

        {/* Error Message */}
        {errors.submit && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <FiAlertCircle className="w-5 h-5 text-red-600 mr-3" />
            <span className="text-red-800">{errors.submit}</span>
          </div>
        )}

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {['Basic Info', 'Employment', 'Bank Details', 'Emergency Contact', 'Documents', 'Review'].map((step, index) => (
              <div key={step} className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep > index + 1
                    ? 'bg-indigo-600 text-white'
                    : currentStep === index + 1
                      ? 'bg-indigo-100 text-indigo-600 border-2 border-indigo-600'
                      : 'bg-gray-200 text-gray-500'
                    }`}
                >
                  {currentStep > index + 1 ? <FiCheck size={16} /> : index + 1}
                </div>
                <p className={`mt-2 text-xs ${currentStep === index + 1 ? 'text-indigo-600 font-semibold' : 'text-gray-500'
                  }`}>
                  {step}
                </p>
              </div>
            ))}
          </div>
          <div className="relative mt-4">
            <div className="absolute top-0 left-0 h-1 bg-gray-200 w-full"></div>
            <div
              className="absolute top-0 left-0 h-1 bg-indigo-600 transition-all duration-300"
              style={{ width: `${(currentStep - 1) * 20}%` }}
            ></div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm p-8">
          {renderStepContent()}

          {/* Navigation Buttons */}
          <div className="mt-8 flex justify-between">
            {currentStep > 1 && (
              <button
                onClick={handlePrevStep}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all duration-200 flex items-center"
              >
                <FiChevronLeft className="mr-2" /> Previous
              </button>
            )}

            <div className="ml-auto flex space-x-3">
              {currentStep === 1 && (
                <button
                  onClick={handleCreateUser}
                  disabled={loading}
                  className={`px-6 py-2 rounded-lg text-white flex items-center ${loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700'
                    }`}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <FiSave className="mr-2" /> Skip & Create User
                    </>
                  )}
                </button>
              )}

              {currentStep < 6 ? (
                <button
                  onClick={handleNextStep}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200 flex items-center"
                >
                  Next <FiChevronRight className="ml-2" />
                </button>
              ) : (
                <button
                  onClick={handleCreateUser}
                  disabled={loading}
                  className={`px-6 py-2 rounded-lg text-white flex items-center ${loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700'
                    }`}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Creating User...
                    </>
                  ) : (
                    <>
                      <FiSave className="mr-2" /> Create User
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start">
              <FiAlertCircle className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">Simplified User Creation:</p>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li><strong>Quick Creation:</strong> Only basic fields (marked with *) are required</li>
                  <li><strong>Skip Steps:</strong> Use "Skip & Create User" button to bypass optional sections</li>
                  <li><strong>Multiple Head Offices:</strong> Admin can assign multiple head offices to any role</li>
                  <li><strong>Complete Later:</strong> All optional fields can be filled after user creation</li>
                  <li><strong>Documents:</strong> Can be uploaded later via user profile</li>
                  <li><strong>Flexible Process:</strong> Create users quickly, complete profiles when needed</li>
                  <li>Users will receive login credentials via email after creation</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}