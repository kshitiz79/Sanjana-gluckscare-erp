import React, { useState, useEffect } from 'react';
// Remove the deprecated LoadScript and Autocomplete imports
import HeadOfficeSelector from '../common/HeadOfficeSelector';
import { isGoogleMapsAvailable } from '../../../utils/googleMapsUtils';
import MapWithFallback from '../../Maps/MapWithFallback';
// Import the new ModernPlaceAutocomplete component
import ModernPlaceAutocomplete from '../../Maps/ModernPlaceAutocomplete';
// Import the useGoogleMaps hook
import { useGoogleMaps } from '../../../context/GoogleMapsContext';

const DoctorForm = ({
  showForm,
  formData,
  onFormChange,
  onSubmit,
  editingDoctor,
  userHeadOffices,
  headOffices,
  selectedHeadOffice,
  onHeadOfficeChange,
  mapCenter,
  markerPosition,
  onMapClick,
  // Remove onLoadAutocomplete and onPlaceChanged as they're no longer needed
  isFormValid
}) => {
  const mapContainerStyle = { width: '100%', height: '400px' };
  const [mapsAvailable, setMapsAvailable] = useState(null);
  // Use the Google Maps context
  const { isLoaded, loadError } = useGoogleMaps();

  useEffect(() => {
    const checkMapsAvailability = async () => {
      const available = await isGoogleMapsAvailable();
      setMapsAvailable(available);
    };

    checkMapsAvailability();
  }, []);

  // Update the place changed handler to work with the new component
  const handlePlaceSelect = (place) => {
    if (place && place.geometry) {
      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();
      onFormChange({ target: { name: 'location', value: place.formatted_address || place.name } });
      onFormChange({ target: { name: 'latitude', value: lat } });
      onFormChange({ target: { name: 'longitude', value: lng } });
    }
  };

  const handleLatitudeChange = (value) => {
    onFormChange({ target: { name: 'latitude', value } });
  };

  const handleLongitudeChange = (value) => {
    onFormChange({ target: { name: 'longitude', value } });
  };

  const handleMarkerPositionChange = (position) => {
    if (position) {
      onFormChange({ target: { name: 'latitude', value: position.lat } });
      onFormChange({ target: { name: 'longitude', value: position.lng } });
    } else {
      onFormChange({ target: { name: 'latitude', value: '' } });
      onFormChange({ target: { name: 'longitude', value: '' } });
    }
  };

  if (!showForm) return null;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-8 mb-8 transform transition-all duration-500 ease-in-out scale-100">
      <h3 className="text-2xl font-bold text-gray-800 mb-6">
        {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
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
            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Specialization</label>
            <input
              type="text"
              name="specialization"
              value={formData.specialization}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              placeholder="e.g., Cardiologist, Neurologist"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Medical Registration Number</label>
            <input
              type="text"
              name="registration_number"
              value={formData.registration_number}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Years of Experience</label>
            <input
              type="number"
              name="years_of_experience"
              value={formData.years_of_experience}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              min="0"
            />
          </div>

          {/* Personal Information */}
          <div className="col-span-full">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">Personal Information</h4>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Birth</label>
            <input
              type="date"
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={onFormChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Anniversary Date</label>
            <input
              type="date"
              name="anniversary"
              value={formData.anniversary}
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
            {mapsAvailable && isLoaded && !loadError ? (
              <ModernPlaceAutocomplete 
                onPlaceSelect={handlePlaceSelect}
                value={formData.location}
                onChange={onFormChange}
                placeholder="Search for clinic/hospital address..."
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            ) : (
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={onFormChange}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="Enter clinic/hospital address..."
              />
            )}
          </div>

          {/* Location Section with MapWithFallback */}
          <div className="col-span-full">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">📍 Location Information</h4>
            <MapWithFallback
              mapContainerStyle={mapContainerStyle}
              center={mapCenter}
              zoom={12}
              markerPosition={markerPosition}
              onMapClick={onMapClick}
              onMarkerPositionChange={handleMarkerPositionChange}
              onLatitudeChange={handleLatitudeChange}
              onLongitudeChange={handleLongitudeChange}
              latitude={formData.latitude}
              longitude={formData.longitude}
              placeholderText="Click on the map to set clinic location or enter coordinates manually"
            />
          </div>
        </div>

        <div className="flex justify-end mt-8">
          <button
            type="submit"
            disabled={!isFormValid}
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg shadow-md hover:shadow-lg hover:from-green-600 hover:to-teal-600 transition-all duration-300 transform hover:-translate-y-1 disabled:opacity-50"
          >
            {editingDoctor ? 'Update Doctor' : 'Add Doctor'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DoctorForm;