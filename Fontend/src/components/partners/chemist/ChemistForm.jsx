import React, { useState, useEffect } from 'react';
import { LoadScript, Autocomplete } from '@react-google-maps/api';
import HeadOfficeSelector from '../common/HeadOfficeSelector';
import { getGoogleMapsApiKey, isGoogleMapsAvailable } from '../../../utils/googleMapsUtils';
import MapWithFallback from '../../Maps/MapWithFallback';

const libraries = ['places'];

const ChemistForm = ({
  showForm,
  formData,
  onFormChange,
  onSubmit,
  editingChemist,
  userHeadOffices,
  headOffices,
  selectedHeadOffice,
  onHeadOfficeChange,
  mapCenter,
  markerPosition,
  onMapClick,
  onLoadAutocomplete,
  onPlaceChanged,
  onAddTurnoverYear,
  onRemoveTurnoverYear,
  isFormValid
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
        {editingChemist ? 'Edit Chemist' : 'Add New Chemist'}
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
        {/* Head Office Selection */}
        <HeadOfficeSelector
          userHeadOffices={userHeadOffices}
          headOffices={headOffices}
          selectedHeadOffice={selectedHeadOffice}
          onHeadOfficeChange={onHeadOfficeChange}
        />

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
            <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Person Name</label>
            <input
              type="text"
              name="contactPersonName"
              value={formData.contactPersonName}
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
              name="mobileNo"
              value={formData.mobileNo}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email ID</label>
            <input
              type="email"
              name="emailId"
              value={formData.emailId}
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
            <label className="block text-sm font-semibold text-gray-700 mb-2">GST Number</label>
            <input
              type="text"
              name="gstNo"
              value={formData.gstNo}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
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

          {/* Address */}
          <div className="col-span-full">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">Address Information</h4>
          </div>

          <div className="col-span-full">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
            {mapsAvailable ? (
              <Autocomplete onLoad={onLoadAutocomplete} onPlaceChanged={onPlaceChanged}>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={onFormChange}
                  className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Enter chemist shop address"
                />
              </Autocomplete>
            ) : (
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={onFormChange}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="Enter chemist shop address"
              />
            )}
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
                // Update marker position when latitude changes
                if (e.target.value && formData.longitude) {
                  const lat = parseFloat(e.target.value);
                  const lng = parseFloat(formData.longitude);
                  if (!isNaN(lat) && !isNaN(lng)) {
                    onMapClick({ latLng: { lat: () => lat, lng: () => lng } });
                  }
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
                // Update marker position when longitude changes
                if (e.target.value && formData.latitude) {
                  const lat = parseFloat(formData.latitude);
                  const lng = parseFloat(e.target.value);
                  if (!isNaN(lat) && !isNaN(lng)) {
                    onMapClick({ latLng: { lat: () => lat, lng: () => lng } });
                  }
                }
              }}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              placeholder="Enter longitude manually"
            />
          </div>

          {/* Coordinate Confirmation Button */}
          <div className="col-span-full">
            <button
              type="button"
              onClick={() => {
                // Confirm coordinates by updating marker position
                if (formData.latitude && formData.longitude) {
                  const lat = parseFloat(formData.latitude);
                  const lng = parseFloat(formData.longitude);
                  if (!isNaN(lat) && !isNaN(lng)) {
                    onMapClick({ latLng: { lat: () => lat, lng: () => lng } });
                  }
                }
              }}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              disabled={!formData.latitude || !formData.longitude}
            >
              Confirm Coordinates
            </button>
            <p className="text-sm text-gray-500 mt-1">
              Click this button to confirm and visualize your entered coordinates on the map
            </p>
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

          {/* Business Details */}
          <div className="col-span-full">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">Business Details</h4>
          </div>

          <div className="col-span-full">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Annual Turnover</label>
            {formData.annualTurnover.map((turnover, index) => (
              <div key={index} className="flex gap-4 mb-3">
                <input
                  type="number"
                  name={`annualTurnover[${index}].year`}
                  value={turnover.year}
                  onChange={onFormChange}
                  placeholder="Year"
                  className="w-1/3 p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
                <input
                  type="number"
                  name={`annualTurnover[${index}].amount`}
                  value={turnover.amount}
                  onChange={onFormChange}
                  placeholder="Amount (₹)"
                  className="w-2/3 p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => onRemoveTurnoverYear(index)}
                  className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={onAddTurnoverYear}
              className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
            >
              Add Turnover Year
            </button>
          </div>
        </div>

        <div className="flex justify-end mt-8">
          <button
            type="submit"
            disabled={!isFormValid}
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg shadow-md hover:shadow-lg hover:from-green-600 hover:to-teal-600 transition-all duration-300 transform hover:-translate-y-1 disabled:opacity-50"
          >
            {editingChemist ? 'Update Chemist' : 'Add Chemist'}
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
          {editingChemist ? 'Edit Chemist' : 'Add New Chemist'}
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

export default ChemistForm;