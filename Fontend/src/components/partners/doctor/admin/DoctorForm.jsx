import React, { useState, useEffect } from 'react';
import { LoadScript, Autocomplete } from '@react-google-maps/api';
import { getGoogleMapsApiKey, isGoogleMapsAvailable } from '../../../../utils/googleMapsUtils';
import { createDoctor, updateDoctor } from './../../../../api/doctorApi';
import MapWithFallback from '../../../Maps/MapWithFallback';

const libraries = ['places'];

const DoctorForm = ({ editingDoctor, headOffices, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: editingDoctor?.name || '',
    specialization: editingDoctor?.specialization || '',
    location: editingDoctor?.location || '',
    latitude: editingDoctor?.latitude || '',
    longitude: editingDoctor?.longitude || '',
    email: editingDoctor?.email || '',
    phone: editingDoctor?.phone || '',
    registration_number: editingDoctor?.registration_number || '',
    years_of_experience: editingDoctor?.years_of_experience || '',
    date_of_birth: editingDoctor?.date_of_birth ? editingDoctor.date_of_birth.split('T')[0] : '',
    gender: editingDoctor?.gender || '',
    anniversary: editingDoctor?.anniversary ? editingDoctor.anniversary.split('T')[0] : '',
    headOffice: editingDoctor?.headOffice?.id || editingDoctor?.headOffice || '',
  });
  const [mapCenter, setMapCenter] = useState({
    lat: editingDoctor?.latitude ? parseFloat(editingDoctor.latitude) : 28.6139,
    lng: editingDoctor?.longitude ? parseFloat(editingDoctor.longitude) : 77.2090,
  });
  const [markerPosition, setMarkerPosition] = useState(
    editingDoctor?.latitude && editingDoctor?.longitude
      ? { lat: parseFloat(editingDoctor.latitude), lng: parseFloat(editingDoctor.longitude) }
      : null
  );
  const [autocomplete, setAutocomplete] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mapsAvailable, setMapsAvailable] = useState(null); // null (checking), true (available), false (unavailable)
  const [loadScriptAttempted, setLoadScriptAttempted] = useState(false);

  useEffect(() => {
    const checkMapsAvailability = async () => {
      const available = await isGoogleMapsAvailable();
      setMapsAvailable(available);
    };
    
    checkMapsAvailability();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMapClick = (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setMarkerPosition({ lat, lng });
    setFormData((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
    }));
    setMapCenter({ lat, lng });
  };

  const onLoadAutocomplete = (autoC) => {
    setAutocomplete(autoC);
  };

  const onPlaceChanged = () => {
    if (autocomplete !== null) {
      const place = autocomplete.getPlace();
      if (place.geometry) {
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        setMarkerPosition({ lat, lng });
        setMapCenter({ lat, lng });
        setFormData((prev) => ({
          ...prev,
          location: place.formatted_address,
          latitude: lat,
          longitude: lng,
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const doctorData = {
        ...formData,
        latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
        longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
        years_of_experience: formData.years_of_experience ? parseInt(formData.years_of_experience) : undefined,
      };

      let response;
      if (editingDoctor) {
        response = await updateDoctor(editingDoctor.id, doctorData);
      } else {
        response = await createDoctor(doctorData);
      }

      const newDoctor = response.data || response;
      onSubmit(newDoctor);
      alert(editingDoctor ? 'Doctor updated successfully!' : 'Doctor created successfully!');
    } catch (error) {
      console.error('Error saving doctor:', error);
      let errorMessage = 'Failed to save doctor. Please try again.';
      if (error.message) {
        errorMessage = error.message;
      } else if (error.response && error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message;
      }
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Render the form with or without Google Maps
  const renderForm = () => (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-sm p-8 mb-8 transform transition-all duration-500 ease-in-out scale-100 relative"
    >
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-70 flex items-center justify-center rounded-2xl z-10">
          <div className="flex flex-col items-center">
            <svg
              className="animate-spin h-12 w-12 text-indigo-600 mb-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <p className="text-indigo-600 font-semibold">Saving doctor information...</p>
          </div>
        </div>
      )}
      <h3 className="text-2xl font-bold text-gray-800 mb-6">
        {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="col-span-full">
          <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">Basic Information</h4>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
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
            onChange={handleChange}
            className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Medical Registration Number</label>
          <input
            type="text"
            name="registration_number"
            value={formData.registration_number}
            onChange={handleChange}
            className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Years of Experience</label>
          <input
            type="number"
            name="years_of_experience"
            value={formData.years_of_experience}
            onChange={handleChange}
            className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Head Office *</label>
          <select
            name="headOffice"
            value={formData.headOffice}
            onChange={handleChange}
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
        <div className="col-span-full">
          <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">Personal Information</h4>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Birth</label>
          <input
            type="date"
            name="date_of_birth"
            value={formData.date_of_birth}
            onChange={handleChange}
            className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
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
            onChange={handleChange}
            className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
        </div>
        <div className="col-span-full">
          <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">Address Information</h4>
        </div>
        <div className="col-span-full">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
          {mapsAvailable ? (
            <Autocomplete onLoad={onLoadAutocomplete} onPlaceChanged={onPlaceChanged}>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="Enter clinic/hospital address"
              />
            </Autocomplete>
          ) : (
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              placeholder="Enter clinic/hospital address"
            />
          )}
        </div>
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
              handleChange(e);
              if (e.target.value && formData.longitude) {
                handleMapClick({ latLng: { lat: () => parseFloat(e.target.value), lng: () => parseFloat(formData.longitude) } });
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
              handleChange(e);
              if (e.target.value && formData.latitude) {
                handleMapClick({ latLng: { lat: () => parseFloat(formData.latitude), lng: () => parseFloat(e.target.value) } });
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
              mapContainerStyle={{ width: '100%', height: '400px' }}
              center={mapCenter}
              zoom={12}
              markerPosition={markerPosition}
              onMapClick={handleMapClick}
              onMarkerPositionChange={(position) => {
                if (position) {
                  setFormData((prev) => ({
                    ...prev,
                    latitude: position.lat,
                    longitude: position.lng,
                  }));
                  setMarkerPosition(position);
                  setMapCenter(position);
                } else {
                  setFormData((prev) => ({
                    ...prev,
                    latitude: '',
                    longitude: '',
                  }));
                  setMarkerPosition(null);
                }
              }}
              onLatitudeChange={(value) => {
                setFormData((prev) => ({
                  ...prev,
                  latitude: value,
                }));
                if (value && formData.longitude) {
                  const position = { lat: parseFloat(value), lng: parseFloat(formData.longitude) };
                  setMarkerPosition(position);
                  setMapCenter(position);
                } else if (!value) {
                  setMarkerPosition(null);
                }
              }}
              onLongitudeChange={(value) => {
                setFormData((prev) => ({
                  ...prev,
                  longitude: value,
                }));
                if (value && formData.latitude) {
                  const position = { lat: parseFloat(formData.latitude), lng: parseFloat(value) };
                  setMarkerPosition(position);
                  setMapCenter(position);
                } else if (!value) {
                  setMarkerPosition(null);
                }
              }}
              latitude={formData.latitude}
              longitude={formData.longitude}
              placeholderText="Click on the map to set location or enter coordinates manually"
            />
            <p className="text-sm text-gray-500 mt-2">Click on the map to pin the exact location or enter coordinates manually</p>
          </div>
        )}
      </div>
      <div className="flex justify-end mt-8 space-x-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg shadow-md hover:shadow-lg hover:from-green-600 hover:to-teal-600 transition-all duration-300 transform hover:-translate-y-1 disabled:opacity-50 flex items-center justify-center"
        >
          {loading ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Saving...
            </>
          ) : (
            editingDoctor ? 'Update Doctor' : 'Add Doctor'
          )}
        </button>
      </div>
    </form>
  );

  // Show loading state only briefly while checking Google Maps availability
  if (mapsAvailable === null) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-8 mb-8 transform transition-all duration-500 ease-in-out scale-100">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">
          {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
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
  return (
    <div className="bg-white rounded-2xl shadow-sm p-8 mb-8 transform transition-all duration-500 ease-in-out scale-100">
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
      {renderForm()}
    </div>
  );
};

export default DoctorForm;