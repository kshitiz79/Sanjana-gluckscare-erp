import React from 'react';
import { FiUser, FiBriefcase, FiMapPin, FiUserCheck, FiCreditCard, FiPhone, FiBook, FiHome } from 'react-icons/fi';
import { BsFillBuildingFill } from 'react-icons/bs';

const ReviewForm = ({
  formData,
  branches,
  departments,
  designations,
  employmentTypes,
  states,
  selectedBranch,
  selectedDepartment,
  selectedDesignation,
  selectedEmploymentType,
  selectedState,
  selectedManagers,
  selectedAreaManagers,
  selectedHeadOffices,
  documents
}) => {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Review Information</h3>

      {/* Basic Information */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2 flex items-center">
          <FiUser className="mr-2" /> Basic Information
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700">Employee Code:</p>
            <p className="text-sm text-gray-900">{formData.employeeCode}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Full Name:</p>
            <p className="text-sm text-gray-900">{formData.name}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Email:</p>
            <p className="text-sm text-gray-900">{formData.email}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Mobile Number:</p>
            <p className="text-sm text-gray-900">{formData.mobileNumber}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Gender:</p>
            <p className="text-sm text-gray-900">{formData.gender}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Role:</p>
            <p className="text-sm text-gray-900">{formData.role}</p>
          </div>
        </div>
      </div>

      {/* Employment Information */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2 flex items-center">
          <FiBriefcase className="mr-2" /> Employment Information
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700">Branch:</p>
            <p className="text-sm text-gray-900">
              {branches.find(b => b._id === selectedBranch)?.name || '-'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Department:</p>
            <p className="text-sm text-gray-900">
              {departments.find(d => d._id === selectedDepartment)?.name || '-'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Designation:</p>
            <p className="text-sm text-gray-900">
              {designations.find(d => d._id === selectedDesignation)?.name || '-'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Employment Type:</p>
            <p className="text-sm text-gray-900">
              {employmentTypes.find(t => t._id === selectedEmploymentType)?.name || '-'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Salary:</p>
            <p className="text-sm text-gray-900">
              {formData.salaryAmount} ({formData.salaryType})
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Date of Birth:</p>
            <p className="text-sm text-gray-900">{formData.dateOfBirth}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Date of Joining:</p>
            <p className="text-sm text-gray-900">{formData.dateOfJoining}</p>
          </div>
        </div>
      </div>

      {/* Role-specific Information */}
      {formData.role === 'State Head' && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2 flex items-center">
            <FiMapPin className="mr-2" /> State Assignment
          </h4>
          <div>
            <p className="text-sm font-medium text-gray-700">Assigned State:</p>
            <p className="text-sm text-gray-900">
              {states.find(s => s._id === selectedState)?.name || '-'}
            </p>
          </div>
        </div>
      )}

      {formData.role === 'Area Manager' && selectedManagers.length > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2 flex items-center">
            <FiUserCheck className="mr-2" /> Manager Assignments
          </h4>
          <div>
            <p className="text-sm font-medium text-gray-700">Assigned Managers:</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {selectedManagers.map(manager => (
                <span
                  key={manager._id}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800"
                >
                  {manager.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {formData.role === 'Zonal Manager' && selectedAreaManagers.length > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2 flex items-center">
            <FiUserCheck className="mr-2" /> Area Manager Assignments
          </h4>
          <div>
            <p className="text-sm font-medium text-gray-700">Assigned Area Managers:</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {selectedAreaManagers.map(areaManager => (
                <span
                  key={areaManager._id}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800"
                >
                  {areaManager.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedHeadOffices.length > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2 flex items-center">
            <BsFillBuildingFill className="mr-2" /> Head Office Assignments
          </h4>
          <div>
            <p className="text-sm font-medium text-gray-700">Assigned Head Offices:</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {selectedHeadOffices.map(office => (
                <span
                  key={office._id}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800"
                >
                  {office.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bank Details */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2 flex items-center">
          <FiCreditCard className="mr-2" /> Bank Details
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700">Bank Name:</p>
            <p className="text-sm text-gray-900">{formData.bankDetails.bankName}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Branch Name:</p>
            <p className="text-sm text-gray-900">{formData.bankDetails.branchName}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Account Number:</p>
            <p className="text-sm text-gray-900">{formData.bankDetails.accountNo}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">IFSC Code:</p>
            <p className="text-sm text-gray-900">{formData.bankDetails.ifscCode}</p>
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2 flex items-center">
          <FiPhone className="mr-2" /> Emergency Contact
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700">Contact Person Name:</p>
            <p className="text-sm text-gray-900">{formData.emergencyContact.contactPersonName}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Contact Number:</p>
            <p className="text-sm text-gray-900">{formData.emergencyContact.contactNumber}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Relation:</p>
            <p className="text-sm text-gray-900">{formData.emergencyContact.relation}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-sm font-medium text-gray-700">Address:</p>
            <p className="text-sm text-gray-900">{formData.emergencyContact.address}</p>
          </div>
        </div>
      </div>

      {/* Documents */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2 flex items-center">
          <FiBook className="mr-2" /> Documents
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700">Aadhar Card:</p>
            <p className="text-sm text-gray-900">
              {documents.aadharCard ? documents.aadharCard.name : 'Not uploaded'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">PAN Card:</p>
            <p className="text-sm text-gray-900">
              {documents.panCard ? documents.panCard.name : 'Not uploaded'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Passport Photo:</p>
            <p className="text-sm text-gray-900">
              {documents.passportPhoto ? documents.passportPhoto.name : 'Not uploaded'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Driving License:</p>
            <p className="text-sm text-gray-900">
              {documents.drivingLicense ? documents.drivingLicense.name : 'Not uploaded (Optional)'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewForm;