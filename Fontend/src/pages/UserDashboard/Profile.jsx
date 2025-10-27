// src/pages/UserDashboard/Profile.jsx
import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { updateProfile, fetchUserById } from '../../api/userApi';
import { fetchHeadOffices } from '../../api/headofficeApi';
import { fetchStates } from '../../api/stateApi';
import { sendEmailOTP, verifyEmailOTP } from '../../api/authApi';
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
  FiCheckCircle,
  FiXCircle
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
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-sm p-8 text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -top-4 -right-4 w-32 h-32 bg-white rounded-full"></div>
        <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-white rounded-full"></div>
      </div>
      
      <div className="relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex flex-col lg:flex-row items-center gap-6">
            <div className="relative group">
              <div className={`w-24 h-24 lg:w-28 lg:h-28 ${getRoleColor(user?.role)} rounded-2xl flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-105`}>
                <span className="text-2xl lg:text-3xl font-bold">
                  {getInitials(formData.name || user?.name)}
                </span>
              </div>
              {isEditing && (
                <button className="absolute -bottom-2 -right-2 bg-white text-blue-600 p-2 rounded-full shadow-lg hover:shadow-sm transition-all">
                  <FiCamera className="w-4 h-4" />
                </button>
              )}
            </div>
            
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
                  {user?.emailVerified ? (
                    <FiCheckCircle className="w-4 h-4 ml-2 text-green-400" title="Email Verified" />
                  ) : (
                    <FiXCircle className="w-4 h-4 ml-2 text-red-400" title="Email Not Verified" />
                  )}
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

          <div className="flex gap-3">
            {isEditing ? (
              <>
                <button
                  onClick={onSave}
                  disabled={saving}
                  className="inline-flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-sm transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <FiSave className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </button>
                <button
                  onClick={onCancel}
                  className="inline-flex items-center px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-sm transform hover:-translate-y-0.5 transition-all"
                >
                  <FiX className="w-4 h-4 mr-2" />
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={onEdit}
                className="inline-flex items-center px-6 py-3 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white rounded-xl font-semibold shadow-lg hover:shadow-sm transform hover:-translate-y-0.5 transition-all"
              >
                <FiEdit3 className="w-4 h-4 mr-2" />
                Edit Profile
              </button>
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
      <div className="p-2 bg-blue-100 rounded-xl mr-3">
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

  // Email verification OTP states
  const [showEmailVerifyModal, setShowEmailVerifyModal] = useState(false);
  const [emailVerifyOTP, setEmailVerifyOTP] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOTP, setSendingOTP] = useState(false);
  const [verifyingOTP, setVerifyingOTP] = useState(false);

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

  // Email verification functions
  const handleSendVerificationOTP = async () => {
    try {
      setSendingOTP(true);
      await sendEmailOTP(user.email);
      setOtpSent(true);
      toast.success('OTP sent to your email!');
    } catch (error) {
      console.error('Error sending OTP:', error);
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setSendingOTP(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!emailVerifyOTP.trim()) {
      toast.error('Please enter the OTP');
      return;
    }

    try {
      setVerifyingOTP(true);
      await verifyEmailOTP(user.email, emailVerifyOTP);
      
      // Update user context to reflect email verification
      const updatedUser = { ...user, emailVerified: true };
      login(updatedUser, localStorage.getItem('token'));
      
      // Refresh user details
      const refreshedUser = await fetchUserById(user.id);
      setUserDetails(refreshedUser);
      
      toast.success('Email verified successfully! 🎉');
      setShowEmailVerifyModal(false);
      setEmailVerifyOTP('');
      setOtpSent(false);
    } catch (error) {
      console.error('Error verifying OTP:', error);
      toast.error(error.message || 'Invalid OTP');
    } finally {
      setVerifyingOTP(false);
    }
  };

  const handleCloseVerifyModal = () => {
    setShowEmailVerifyModal(false);
    setEmailVerifyOTP('');
    setOtpSent(false);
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
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium bg-white hover:border-gray-300"
                    placeholder="Enter your full name"
                  />
                ) : (
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <p className="text-gray-900 font-medium">{formData.name || <span className="text-gray-400 italic">Not provided</span>}</p>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                  {user?.emailVerified ? (
                    <span className="ml-2 inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                      <FiCheckCircle className="w-3 h-3 mr-1" />
                      Verified
                    </span>
                  ) : (
                    <span className="ml-2 inline-flex items-center px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                      <FiXCircle className="w-3 h-3 mr-1" />
                      Not Verified
                    </span>
                  )}
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium bg-white hover:border-gray-300"
                    placeholder="Enter your email address"
                  />
                ) : (
                  <div className="space-y-3">
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <p className="text-gray-900 font-medium">{formData.email || <span className="text-gray-400 italic">Not provided</span>}</p>
                    </div>
                    {!user?.emailVerified && formData.email && (
                      <button
                        onClick={() => setShowEmailVerifyModal(true)}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        <FiMail className="w-4 h-4 mr-2" />
                        Verify Email
                      </button>
                    )}
                  </div>
                )}
              </div>
              
              {/* Additional form fields will be similar structure */}
            </div>
          </ProfileSection>

          {/* Work Information */}
          <ProfileSection title="Work Information" icon={FiHome}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Head Office</label>
                {isEditing ? (
                  <select
                    name="headOffice"
                    value={formData.headOffice}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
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
            </div>
          </ProfileSection>
        </div>
      </div>

      {/* Email Verification OTP Modal */}
      {showEmailVerifyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform transition-all">
            <div className="text-center mb-6">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <FiMail className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {otpSent ? 'Enter Verification Code' : 'Verify Your Email'}
              </h2>
              <p className="text-gray-600">
                {otpSent 
                  ? `We've sent a verification code to ${user.email}` 
                  : `Click below to send a verification code to ${user.email}`
                }
              </p>
            </div>

            {!otpSent ? (
              <div className="space-y-4">
                <button
                  onClick={handleSendVerificationOTP}
                  disabled={sendingOTP}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sendingOTP ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white inline-block mr-2"></div>
                      Sending OTP...
                    </>
                  ) : (
                    'Send Verification Code'
                  )}
                </button>
                <button
                  onClick={handleCloseVerifyModal}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    value={emailVerifyOTP}
                    onChange={(e) => setEmailVerifyOTP(e.target.value)}
                    placeholder="Enter 4-digit code"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-center text-lg font-mono tracking-widest"
                    maxLength={4}
                  />
                </div>
                <button
                  onClick={handleVerifyOTP}
                  disabled={verifyingOTP}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {verifyingOTP ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white inline-block mr-2"></div>
                      Verifying...
                    </>
                  ) : (
                    'Verify Email'
                  )}
                </button>
                <div className="flex space-x-3">
                  <button
                    onClick={handleSendVerificationOTP}
                    disabled={sendingOTP}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {sendingOTP ? 'Sending...' : 'Resend Code'}
                  </button>
                  <button
                    onClick={handleCloseVerifyModal}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}