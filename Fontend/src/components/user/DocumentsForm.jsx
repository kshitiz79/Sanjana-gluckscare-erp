import React from 'react';
import { FiBook, FiUser, FiUpload, FiX } from 'react-icons/fi';

const DocumentsForm = ({ documents, documentPreviews, errors, handleFileChange, setDocuments, setDocumentPreviews }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Aadhar Card */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiBook className="inline mr-2" />
          Aadhar Card <span className="text-gray-500 text-xs">(Optional - Admin can upload later)</span>
        </label>
        <div className="flex items-center justify-center w-full">
          <label className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer ${errors.aadharCard ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:bg-gray-50'}`}>
            {documentPreviews.aadharCard ? (
              <div className="flex flex-col items-center justify-center pt-5 pb-6 relative">
                <img
                  src={documentPreviews.aadharCard}
                  alt="Aadhar Card Preview"
                  className="max-h-32 mb-2"
                />
                <p className="text-xs text-gray-500">Click to change</p>
                <button
                  type="button"
                  onClick={() => {
                    setDocuments({ ...documents, aadharCard: null });
                    setDocumentPreviews({ ...documentPreviews, aadharCard: null });
                  }}
                  className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1"
                >
                  <FiX size={16} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <FiUpload className="w-8 h-8 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">
                  PNG, JPG or PDF (MAX. 2MB)
                </p>
              </div>
            )}
            <input
              id="aadharCard"
              type="file"
              name="aadharCard"
              className="hidden"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
            />
          </label>
        </div>
        {errors.aadharCard && <p className="mt-1 text-sm text-red-600">{errors.aadharCard}</p>}
      </div>

      {/* PAN Card */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiBook className="inline mr-2" />
          PAN Card <span className="text-gray-500 text-xs">(Optional - Admin can upload later)</span>
        </label>
        <div className="flex items-center justify-center w-full">
          <label className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer ${errors.panCard ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:bg-gray-50'}`}>
            {documentPreviews.panCard ? (
              <div className="flex flex-col items-center justify-center pt-5 pb-6 relative">
                <img
                  src={documentPreviews.panCard}
                  alt="PAN Card Preview"
                  className="max-h-32 mb-2"
                />
                <p className="text-xs text-gray-500">Click to change</p>
                <button
                  type="button"
                  onClick={() => {
                    setDocuments({ ...documents, panCard: null });
                    setDocumentPreviews({ ...documentPreviews, panCard: null });
                  }}
                  className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1"
                >
                  <FiX size={16} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <FiUpload className="w-8 h-8 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">
                  PNG, JPG or PDF (MAX. 2MB)
                </p>
              </div>
            )}
            <input
              id="panCard"
              type="file"
              name="panCard"
              className="hidden"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
            />
          </label>
        </div>
        {errors.panCard && <p className="mt-1 text-sm text-red-600">{errors.panCard}</p>}
      </div>

      {/* Passport Photo */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiUser className="inline mr-2" />
          Passport Photo <span className="text-gray-500 text-xs">(Optional - Admin can upload later)</span>
        </label>
        <div className="flex items-center justify-center w-full">
          <label className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer ${errors.passportPhoto ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:bg-gray-50'}`}>
            {documentPreviews.passportPhoto ? (
              <div className="flex flex-col items-center justify-center pt-5 pb-6 relative">
                <img
                  src={documentPreviews.passportPhoto}
                  alt="Passport Photo Preview"
                  className="max-h-32 mb-2"
                />
                <p className="text-xs text-gray-500">Click to change</p>
                <button
                  type="button"
                  onClick={() => {
                    setDocuments({ ...documents, passportPhoto: null });
                    setDocumentPreviews({ ...documentPreviews, passportPhoto: null });
                  }}
                  className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1"
                >
                  <FiX size={16} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <FiUpload className="w-8 h-8 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">
                  PNG or JPG (MAX. 1MB)
                </p>
              </div>
            )}
            <input
              id="passportPhoto"
              type="file"
              name="passportPhoto"
              className="hidden"
              accept=".jpg,.jpeg,.png"
              onChange={handleFileChange}
            />
          </label>
        </div>
        {errors.passportPhoto && <p className="mt-1 text-sm text-red-600">{errors.passportPhoto}</p>}
      </div>

      {/* Driving License (Optional) */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <FiBook className="inline mr-2" />
          Driving License (Optional)
        </label>
        <div className="flex items-center justify-center w-full">
          <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer border-gray-300 hover:bg-gray-50">
            {documentPreviews.drivingLicense ? (
              <div className="flex flex-col items-center justify-center pt-5 pb-6 relative">
                <img
                  src={documentPreviews.drivingLicense}
                  alt="Driving License Preview"
                  className="max-h-32 mb-2"
                />
                <p className="text-xs text-gray-500">Click to change</p>
                <button
                  type="button"
                  onClick={() => {
                    setDocuments({ ...documents, drivingLicense: null });
                    setDocumentPreviews({ ...documentPreviews, drivingLicense: null });
                  }}
                  className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1"
                >
                  <FiX size={16} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <FiUpload className="w-8 h-8 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">
                  PNG, JPG or PDF (MAX. 2MB)
                </p>
              </div>
            )}
            <input
              id="drivingLicense"
              type="file"
              name="drivingLicense"
              className="hidden"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default DocumentsForm;