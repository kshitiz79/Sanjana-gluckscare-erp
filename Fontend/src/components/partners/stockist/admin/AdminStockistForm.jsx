import React, { useState, useEffect } from 'react';
import { LoadScript, Autocomplete } from '@react-google-maps/api';
import { getGoogleMapsApiKey, isGoogleMapsAvailable } from '../../../../utils/googleMapsUtils';
import MapWithFallback from '../../../Maps/MapWithFallback';

const libraries = ['places'];

const AdminStockistForm = ({
  showForm,
  formData,
  onFormChange,
  onSubmit,
  editingStockist,
  headOffices,
  mapCenter,
  markerPosition,
  onMapClick,
  onLoadAutocomplete,
  onPlaceChanged,
  loading
}) => {
  const mapContainerStyle = { width: '100%', height: '400px' };
  const [mapsAvailable, setMapsAvailable] = useState(null); // null (checking), true (available), false (unavailable)
  const [loadScriptAttempted, setLoadScriptAttempted] = useState(false);

  useEffect(() => {
    const checkMapsAvailability = async () => {
      const available = await isGoogleMapsAvailable();
      setMapsAvailable(available);
    };
    
    checkMapsAvailability();
  }, []);

  if (!showForm) return null;

  // Render the form with or without Google Maps
  const renderForm = () => (
    <div className="bg-white rounded-2xl shadow-sm p-8 mb-8 transform transition-all duration-500 ease-in-out scale-100">
      <h3 className="text-2xl font-bold text-gray-800 mb-6">
        {editingStockist ? 'Edit Stockist' : 'Add New Stockist'}
      </h3>
      
      {mapsAvailable === false && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Google Maps is not available. You can enter coordinates manually below.
              </p>
            </div>
          </div>
        </div>
      )}
      
      <form onSubmit={onSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Basic Information */}
          <div className="col-span-full">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">Basic Information</h4>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Firm Name *</label>
            <input
              type="text"
              name="firmName"
              value={formData.firmName}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Registered Business Name</label>
            <input
              type="text"
              name="registeredBusinessName"
              value={formData.registeredBusinessName}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Nature of Business</label>
            <select
              name="natureOfBusiness"
              value={formData.natureOfBusiness}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            >
              <option value="">Select Business Type</option>
              <option value="Proprietorship">Proprietorship</option>
              <option value="Partnership">Partnership</option>
              <option value="Private Ltd.">Private Ltd.</option>
              <option value="Public Ltd.">Public Ltd.</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">GST Number</label>
            <input
              type="text"
              name="gstNumber"
              value={formData.gstNumber}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Drug License Number</label>
            <input
              type="text"
              name="drugLicenseNumber"
              value={formData.drugLicenseNumber}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">PAN Number</label>
            <input
              type="text"
              name="panNumber"
              value={formData.panNumber}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Head Office *</label>
            <select
              name="headOffice"
              value={formData.headOffice}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              required
            >
              <option value="">Select Head Office</option>
              {headOffices.map((office) => (
                <option key={office._id} value={office._id}>
                  {office.name}
                </option>
              ))}
            </select>
          </div>

          {/* Contact Information */}
          <div className="col-span-full">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">Contact Information</h4>
          </div>

          <div className="col-span-full">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Registered Office Address</label>
            {mapsAvailable ? (
              <Autocomplete onLoad={onLoadAutocomplete} onPlaceChanged={onPlaceChanged}>
                <input
                  type="text"
                  name="registeredOfficeAddress"
                  value={formData.registeredOfficeAddress}
                  onChange={onFormChange}
                  className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Enter registered office address"
                />
              </Autocomplete>
            ) : (
              <input
                type="text"
                name="registeredOfficeAddress"
                value={formData.registeredOfficeAddress}
                onChange={onFormChange}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="Enter registered office address"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Person</label>
            <input
              type="text"
              name="contactPerson"
              value={formData.contactPerson}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Designation</label>
            <input
              type="text"
              name="designation"
              value={formData.designation}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Mobile Number</label>
            <input
              type="tel"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              name="emailAddress"
              value={formData.emailAddress}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Website</label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Business Details */}
          <div className="col-span-full">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">Business Details</h4>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Years in Business</label>
            <input
              type="number"
              name="yearsInBusiness"
              value={formData.yearsInBusiness}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div className="col-span-full">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Annual Turnover 2023 (₹)</label>
            <input
              type="number"
              name="turnover2023"
              value={formData.turnover2023}
              onChange={onFormChange}
              placeholder="Enter amount in rupees"
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div className="col-span-full">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Annual Turnover 2024 (₹)</label>
            <input
              type="number"
              name="turnover2024"
              value={formData.turnover2024}
              onChange={onFormChange}
              placeholder="Enter amount in rupees"
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div className="col-span-full">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Areas of Operation (comma separated)</label>
            <input
              type="text"
              name="areasOfOperation"
              value={formData.areasOfOperation}
              onChange={onFormChange}
              placeholder="e.g., Mumbai, Delhi, Bangalore"
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div className="col-span-full">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Current Pharma Distributorships (comma separated)</label>
            <input
              type="text"
              name="currentPharmaDistributorships"
              value={formData.currentPharmaDistributorships}
              onChange={onFormChange}
              placeholder="e.g., Company A, Company B"
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Facilities */}
          <div className="col-span-full">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">Facilities</h4>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="warehouseFacility"
              checked={formData.warehouseFacility}
              onChange={onFormChange}
              className="mr-2"
            />
            <label className="text-sm font-semibold text-gray-700">Warehouse Facility</label>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="coldStorageAvailable"
              checked={formData.coldStorageAvailable}
              onChange={onFormChange}
              className="mr-2"
            />
            <label className="text-sm font-semibold text-gray-700">Cold Storage Available</label>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Storage Facility Size (sq ft)</label>
            <input
              type="number"
              name="storageFacilitySize"
              value={formData.storageFacilitySize}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Number of Sales Representatives</label>
            <input
              type="number"
              name="numberOfSalesRepresentatives"
              value={formData.numberOfSalesRepresentatives}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Bank Details */}
          <div className="col-span-full">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">Bank Details</h4>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Bank Name</label>
            <input
              type="text"
              name="bankName"
              value={formData.bankName}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Branch</label>
            <input
              type="text"
              name="branch"
              value={formData.branch}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Account Number</label>
            <input
              type="text"
              name="accountNumber"
              value={formData.accountNumber}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">IFSC Code</label>
            <input
              type="text"
              name="ifscCode"
              value={formData.ifscCode}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Location */}
          <div className="col-span-full">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">Location (Optional)</h4>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Latitude</label>
            <input
              type="number"
              step="any"
              name="latitude"
              value={formData.latitude}
              onChange={(e) => {
                onFormChange(e);
                if (e.target.value && formData.longitude) {
                  onMapClick({ latLng: { lat: () => parseFloat(e.target.value), lng: () => parseFloat(formData.longitude) } });
                }
              }}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              placeholder="Enter latitude manually"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Longitude</label>
            <input
              type="number"
              step="any"
              name="longitude"
              value={formData.longitude}
              onChange={(e) => {
                onFormChange(e);
                if (e.target.value && formData.latitude) {
                  onMapClick({ latLng: { lat: () => parseFloat(formData.latitude), lng: () => parseFloat(e.target.value) } });
                }
              }}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              placeholder="Enter longitude manually"
            />
          </div>

          {mapsAvailable && (
            <div className="col-span-full">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                📍 Pin Location on Map
              </label>
              <MapWithFallback
                mapContainerStyle={mapContainerStyle}
                center={mapCenter}
                zoom={12}
                markerPosition={markerPosition}
                onMapClick={onMapClick}
                onMarkerPositionChange={(position) => {
                  if (position) {
                    onFormChange({ target: { name: 'latitude', value: position.lat } });
                    onFormChange({ target: { name: 'longitude', value: position.lng } });
                  } else {
                    onFormChange({ target: { name: 'latitude', value: '' } });
                    onFormChange({ target: { name: 'longitude', value: '' } });
                  }
                }}
                onLatitudeChange={(value) => onFormChange({ target: { name: 'latitude', value } })}
                onLongitudeChange={(value) => onFormChange({ target: { name: 'longitude', value } })}
                latitude={formData.latitude}
                longitude={formData.longitude}
                placeholderText="Click on the map to set location or enter coordinates manually"
              />
              <p className="text-sm text-gray-500 mt-2">Click on the map to pin the exact location or enter coordinates manually</p>
            </div>
          )}
        </div>

        <div className="flex justify-end mt-8">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg shadow-md hover:shadow-lg hover:from-green-600 hover:to-teal-600 transition-all duration-300 transform hover:-translate-y-1 disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              editingStockist ? 'Update Stockist' : 'Add Stockist'
            )}
          </button>
        </div>
      </form>
    </div>
  );

  // Show loading state only briefly while checking Google Maps availability
  if (mapsAvailable === null) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-8 mb-8 transform transition-all duration-500 ease-in-out scale-100">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">
          {editingStockist ? 'Edit Stockist' : 'Add New Stockist'}
        </h3>
        <div className="h-64 flex flex-col items-center justify-center bg-gray-50 rounded-lg border border-gray-200">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-gray-600">Checking Google Maps availability...</p>
        </div>
      </div>
    );
  }

  // Prevent multiple LoadScript instances by checking if Google Maps API is already loaded
  if (mapsAvailable && !loadScriptAttempted && !window.google?.maps) {
    setLoadScriptAttempted(true);
    return (
      <LoadScript 
        googleMapsApiKey={getGoogleMapsApiKey()} 
        libraries={libraries}
        loadingElement={
          <div className="h-64 flex flex-col items-center justify-center bg-gray-50 rounded-lg border border-gray-200">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
            <p className="text-gray-600">Loading Google Maps...</p>
            <p className="text-gray-500 text-sm mt-2">This may take a few moments</p>
          </div>
        }
        errorElement={
          <div className="h-64 flex flex-col items-center justify-center bg-red-50 rounded-lg border border-red-200">
            <div className="text-red-500 mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-red-600 font-medium">Error loading Google Maps</p>
            <p className="text-red-500 text-sm mt-1">You can still enter coordinates manually below</p>
          </div>
        }
        onError={() => {
          setMapsAvailable(false); // Fallback to manual entry on error
        }}
      >
        {renderForm()}
      </LoadScript>
    );
  }

  // Render form directly if Google Maps is unavailable or already loaded
  return renderForm();
};

export default AdminStockistForm;