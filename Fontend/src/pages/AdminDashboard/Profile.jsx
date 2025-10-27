// src/pages/AdminDashboard/Profile.jsx
import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { updateProfile, fetchUserById } from '../../api/userApi';
import { fetchHeadOffices } from '../../api/headofficeApi';
import { fetchStates } from '../../api/stateApi';
import { toast } from 'react-toastify';
import IFSCInput from '../../components/IFSCInput';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiEdit3,
  FiSave,
  FiX,
  FiCamera, 
  FiCalendar,
  FiCreditCard,
  FiUsers,
  FiHome,
  FiShield,
  FiTrendingUp
} from 'react-icons/fi';

// Profile Header Component
const ProfileHeader = ({ user, formData, isEditing, onEdit, onSave, onCancel, saving }) => {
  const getInitials = (name) => {
    if (!name) return 'A';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getRoleColor = (role) => {
    const colors = {
      'Super Admin': 'bg-purple-600',
      'Admin': 'bg-blue-600',
      'National Head': 'bg-green-600',
      'State Head': 'bg-indigo-600',
      'Zonal Manager': 'bg-orange-600',
      'Area Manager': 'bg-yellow-600',
      'Manager': 'bg-red-600',
      'User': 'bg-gray-600',
      'Opps Team': 'bg-pink-600'
    };
    return colors[role] || 'bg-gray-600';
  };

  return (
    <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl shadow-sm p-8 text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -top-4 -right-4 w-32 h-32 bg-white rounded-full"></div>
        <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-white rounded-full"></div>
      </div>
      
      <div className="relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex flex-col lg:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="relative group">
              <div className={`w-24 h-24 lg:w-28 lg:h-28 ${getRoleColor(user?.role)} rounded-2xl flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-105`}>
                <span className="text-2xl lg:text-3xl font-bold">
                  {getInitials(formData.name || user?.name)}
                </span>
              </div>
              {isEditing && (
                <button className="absolute -bottom-2 -right-2 bg-white text-indigo-600 p-2 rounded-full shadow-lg hover:shadow-sm transition-all">
                  <FiCamera className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* User Info */}
            <div className="text-center lg:text-left">
              <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                {formData.name || user?.name || 'User Name'}
              </h1>
              <div className="flex flex-col lg:flex-row items-center gap-3 mb-3">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm`}>
                  <FiShield className="w-4 h-4 mr-2" />
                  {user?.role}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm">
                  <FiUser className="w-4 h-4 mr-2" />
                  ID: {formData.employeeCode || 'N/A'}
                </span>
              </div>
              <div className="flex flex-col lg:flex-row items-center gap-4 text-white/80">
                <span className="flex items-center">
                  <FiMail className="w-4 h-4 mr-2" />
                  {formData.email || user?.email}
                </span>
                {formData.mobileNumber && (
                  <span className="flex items-center">
                    <FiPhone className="w-4 h-4 mr-2" />
                    {formData.mobileNumber}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-3">
            {!isEditing ? (
              <button
                onClick={onEdit}
                className="flex items-center px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-all font-medium shadow-lg hover:shadow-sm transform hover:scale-105"
              >
                <FiEdit3 className="w-5 h-5 mr-2" />
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={onSave}
                  disabled={saving}
                  className="flex items-center px-6 py-3 bg-green-500/90 backdrop-blur-sm text-white rounded-xl hover:bg-green-600 transition-all font-medium shadow-lg hover:shadow-sm transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiSave className="w-5 h-5 mr-2" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={onCancel}
                  className="flex items-center px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-all font-medium shadow-lg hover:shadow-sm transform hover:scale-105"
                >
                  <FiX className="w-5 h-5 mr-2" />
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Section Component
const ProfileSection = ({ title, icon: Icon, children, className = '' }) => (
  <div className={`bg-white rounded-2xl shadow-lg border border-gray-100 p-6 lg:p-8 hover:shadow-sm transition-shadow ${className}`}>
    <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-6 flex items-center">
      <div className="p-2 bg-indigo-100 rounded-xl mr-3">
        <Icon className="w-5 h-5 lg:w-6 lg:h-6 text-blue-600" />
      </div>
      {title}
    </h2>
    {children}
  </div>
);

export default function Profile() {
  const { user, login } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [userDetails, setUserDetails] = useState(null);
  const [headOffices, setHeadOffices] = useState([]);
  const [states, setStates] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobileNumber: '',
    address: '',
    dateOfBirth: '',
    dateOfJoining: '',
    gender: '',
    employeeCode: '',
    headOffice: '',
    state: '',
    salaryType: '',
    salaryAmount: '',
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

  // Load user details and options
  useEffect(() => {
    const loadUserDetails = async () => {
      if (!user?.id) return;
      
      try {
        setLoading(true);
        const [userResponse, headOfficesResponse, statesResponse] = await Promise.all([
          fetchUserById(user.id),
          fetchHeadOffices().catch(() => []),
          fetchStates().catch(() => [])
        ]);

        setUserDetails(userResponse);
        setHeadOffices(headOfficesResponse);
        setStates(statesResponse);

        // Populate form with user data
        setFormData({
          name: userResponse.name || '',
          email: userResponse.email || '',
          mobileNumber: userResponse.mobileNumber || '',
          address: userResponse.address || '',
          dateOfBirth: userResponse.dateOfBirth ? userResponse.dateOfBirth.split('T')[0] : '',
          dateOfJoining: userResponse.dateOfJoining ? userResponse.dateOfJoining.split('T')[0] : '',
          gender: userResponse.gender || '',
          employeeCode: userResponse.employeeCode || '',
          headOffice: userResponse.headOffice?._id || userResponse.headOffice || '',
          state: userResponse.state?._id || userResponse.state || '',
          salaryType: userResponse.salaryType || '',
          salaryAmount: userResponse.salaryAmount || '',
          bankDetails: {
            bankName: userResponse.bankDetails?.bankName || '',
            branchName: userResponse.bankDetails?.branchName || '',
            accountNo: userResponse.bankDetails?.accountNo || '',
            ifscCode: userResponse.bankDetails?.ifscCode || ''
          },
          emergencyContact: {
            contactNumber: userResponse.emergencyContact?.contactNumber || '',
            contactPersonName: userResponse.emergencyContact?.contactPersonName || '',
            relation: userResponse.emergencyContact?.relation || '',
            address: userResponse.emergencyContact?.address || ''
          },
          reference: {
            name: userResponse.reference?.name || '',
            contactNumber: userResponse.reference?.contactNumber || ''
          }
        });

      } catch (error) {
        console.error('Error loading user details:', error);
        toast.error('Failed to load profile details');
      } finally {
        setLoading(false);
      }
    };

    loadUserDetails();
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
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
  };

  const handleBankDetailsChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      bankDetails: {
        ...prev.bankDetails,
        [field]: value
      }
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Prepare update data
      const updateData = { ...formData };
      
      // Clean up empty strings
      Object.keys(updateData).forEach(key => {
        if (typeof updateData[key] === 'string' && updateData[key] === '') {
          updateData[key] = undefined;
        }
      });

      await updateProfile(updateData);
      
      // Update local user context
      const updatedUserData = {
        ...user,
        name: formData.name,
        email: formData.email
      };
      
      login(updatedUserData, localStorage.getItem('token'));
      
      toast.success('Profile updated successfully! 🎉');
      setIsEditing(false);
      
      // Refresh user details
      const refreshedUser = await fetchUserById(user.id);
      setUserDetails(refreshedUser);
      
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset form data to original values
    if (userDetails) {
      setFormData({
        name: userDetails.name || '',
        email: userDetails.email || '',
        mobileNumber: userDetails.mobileNumber || '',
        address: userDetails.address || '',
        dateOfBirth: userDetails.dateOfBirth ? userDetails.dateOfBirth.split('T')[0] : '',
        dateOfJoining: userDetails.dateOfJoining ? userDetails.dateOfJoining.split('T')[0] : '',
        gender: userDetails.gender || '',
        employeeCode: userDetails.employeeCode || '',
        headOffice: userDetails.headOffice?._id || userDetails.headOffice || '',
        state: userDetails.state?._id || userDetails.state || '',
        salaryType: userDetails.salaryType || '',
        salaryAmount: userDetails.salaryAmount || '',
        bankDetails: {
          bankName: userDetails.bankDetails?.bankName || '',
          branchName: userDetails.bankDetails?.branchName || '',
          accountNo: userDetails.bankDetails?.accountNo || '',
          ifscCode: userDetails.bankDetails?.ifscCode || ''
        },
        emergencyContact: {
          contactNumber: userDetails.emergencyContact?.contactNumber || '',
          contactPersonName: userDetails.emergencyContact?.contactPersonName || '',
          relation: userDetails.emergencyContact?.relation || '',
          address: userDetails.emergencyContact?.address || ''
        },
        reference: {
          name: userDetails.reference?.name || '',
          contactNumber: userDetails.reference?.contactNumber || ''
        }
      });
    }
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mb-4"></div>
          <p className="text-lg font-medium text-gray-600">Loading your profile...</p>
          <p className="text-sm text-gray-400 mt-2">Please wait while we fetch your information</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Profile Header */}
        <ProfileHeader
          user={user}
          formData={formData}
          isEditing={isEditing}
          onEdit={() => setIsEditing(true)}
          onSave={handleSave}
          onCancel={handleCancel}
          saving={saving}
        />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

          {/* Basic Information */}
          <ProfileSection title="Personal Information" icon={FiUser}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="lg:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium bg-white hover:border-gray-300"
                    placeholder="Enter your full name"
                  />
                ) : (
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <p className="text-gray-900 font-medium">{formData.name || <span className="text-gray-400 italic">Not provided</span>}</p>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                {isEditing ? (
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium bg-white hover:border-gray-300"
                    placeholder="Enter your email address"
                  />
                ) : (
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <p className="text-gray-900 font-medium">{formData.email || <span className="text-gray-400 italic">Not provided</span>}</p>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Mobile Number</label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="mobileNumber"
                    value={formData.mobileNumber}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium bg-white hover:border-gray-300"
                    placeholder="Enter mobile number"
                  />
                ) : (
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <p className="text-gray-900 font-medium">{formData.mobileNumber || <span className="text-gray-400 italic">Not provided</span>}</p>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
                {isEditing ? (
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium bg-white hover:border-gray-300"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                ) : (
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <p className="text-gray-900 font-medium">{formData.gender || <span className="text-gray-400 italic">Not provided</span>}</p>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Birth</label>
                {isEditing ? (
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium bg-white hover:border-gray-300"
                  />
                ) : (
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <p className="text-gray-900 font-medium">
                      {formData.dateOfBirth ? new Date(formData.dateOfBirth).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : <span className="text-gray-400 italic">Not provided</span>}
                    </p>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Joining</label>
                {isEditing ? (
                  <input
                    type="date"
                    name="dateOfJoining"
                    value={formData.dateOfJoining}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium bg-white hover:border-gray-300"
                  />
                ) : (
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <p className="text-gray-900 font-medium">
                      {formData.dateOfJoining ? new Date(formData.dateOfJoining).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : <span className="text-gray-400 italic">Not provided</span>}
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
              {isEditing ? (
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium bg-white hover:border-gray-300 resize-none"
                  placeholder="Enter your address"
                />
              ) : (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <p className="text-gray-900 font-medium">{formData.address || <span className="text-gray-400 italic">Not provided</span>}</p>
                </div>
              )}
            </div>
          </ProfileSection>

      {/* Work Information */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <FiHome className="w-5 h-5 mr-2" />
          Work Information
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Head Office</label>
            {isEditing ? (
              <select
                name="headOffice"
                value={formData.headOffice}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select Head Office</option>
                {headOffices.map(office => (
                  <option key={office._id} value={office._id}>{office.name}</option>
                ))}
              </select>
            ) : (
              <p className="text-gray-900">
                {userDetails?.headOffice?.name || 'Not assigned'}
              </p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
            {isEditing ? (
              <select
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select State</option>
                {states.map(state => (
                  <option key={state._id} value={state._id}>{state.name}</option>
                ))}
              </select>
            ) : (
              <p className="text-gray-900">
                {userDetails?.state?.name || 'Not assigned'}
              </p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Salary Type</label>
            {isEditing ? (
              <select
                name="salaryType"
                value={formData.salaryType}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select Salary Type</option>
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>
              </select>
            ) : (
              <p className="text-gray-900">{formData.salaryType || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Salary Amount</label>
            {isEditing ? (
              <input
                type="number"
                name="salaryAmount"
                value={formData.salaryAmount}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter salary amount"
              />
            ) : (
              <p className="text-gray-900">
                {formData.salaryAmount ? `₹${Number(formData.salaryAmount).toLocaleString()}` : 'Not provided'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bank Details */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <FiCreditCard className="w-5 h-5 mr-2" />
          Bank Details
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
            {isEditing ? (
              <input
                type="text"
                name="bankDetails.bankName"
                value={formData.bankDetails.bankName}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
            ) : (
              <p className="text-gray-900">{formData.bankDetails.bankName || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Branch Name</label>
            {isEditing ? (
              <input
                type="text"
                name="bankDetails.branchName"
                value={formData.bankDetails.branchName}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
            ) : (
              <p className="text-gray-900">{formData.bankDetails.branchName || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
            {isEditing ? (
              <input
                type="text"
                name="bankDetails.accountNo"
                value={formData.bankDetails.accountNo}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
            ) : (
              <p className="text-gray-900">{formData.bankDetails.accountNo || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            {isEditing ? (
              <IFSCInput
                value={formData.bankDetails.ifscCode}
                onChange={(value) => handleBankDetailsChange('ifscCode', value)}
                onBankDetailsChange={handleBankDetailsChange}
                label="IFSC Code"
                required={false}
              />
            ) : (
              <>
                <label className="block text-sm font-medium text-gray-700 mb-1">IFSC Code</label>
                <p className="text-gray-900">{formData.bankDetails.ifscCode || 'Not provided'}</p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <FiUsers className="w-5 h-5 mr-2" />
          Emergency Contact
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person Name</label>
            {isEditing ? (
              <input
                type="text"
                name="emergencyContact.contactPersonName"
                value={formData.emergencyContact.contactPersonName}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
            ) : (
              <p className="text-gray-900">{formData.emergencyContact.contactPersonName || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
            {isEditing ? (
              <input
                type="text"
                name="emergencyContact.contactNumber"
                value={formData.emergencyContact.contactNumber}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
            ) : (
              <p className="text-gray-900">{formData.emergencyContact.contactNumber || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Relation</label>
            {isEditing ? (
              <input
                type="text"
                name="emergencyContact.relation"
                value={formData.emergencyContact.relation}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
            ) : (
              <p className="text-gray-900">{formData.emergencyContact.relation || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            {isEditing ? (
              <input
                type="text"
                name="emergencyContact.address"
                value={formData.emergencyContact.address}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
            ) : (
              <p className="text-gray-900">{formData.emergencyContact.address || 'Not provided'}</p>
            )}
          </div>
        </div>
      </div>

      {/* Reference */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <FiUser className="w-5 h-5 mr-2" />
          Reference
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reference Name</label>
            {isEditing ? (
              <input
                type="text"
                name="reference.name"
                value={formData.reference.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
            ) : (
              <p className="text-gray-900">{formData.reference.name || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reference Contact</label>
            {isEditing ? (
              <input
                type="text"
                name="reference.contactNumber"
                value={formData.reference.contactNumber}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              />
            ) : (
              <p className="text-gray-900">{formData.reference.contactNumber || 'Not provided'}</p>
            )}
          </div>
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}