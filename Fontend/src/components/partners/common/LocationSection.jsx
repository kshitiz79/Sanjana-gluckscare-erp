import React from 'react';
import { GoogleMap, Marker, Autocomplete } from '@react-google-maps/api';

const LocationSection = ({
  formData,
  onFormChange,
  mapCenter,
  markerPosition,
  onMapClick,
  autocomplete,
  onLoadAutocomplete,
  onPlaceChanged,
  addressFieldName = 'address',
  gradientColor = 'blue'
}) => {
  const mapContainerStyle = { width: '100%', height: '400px' };

  return (
    <div>
      <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
        Location Information
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label htmlFor={addressFieldName} className="block text-sm font-semibold text-gray-700 mb-2">
            Address <span className="text-red-500">*</span>
          </label>
          <Autocomplete onLoad={onLoadAutocomplete} onPlaceChanged={onPlaceChanged}>
            <input
              type="text"
              id={addressFieldName}
              name={addressFieldName}
              value={formData[addressFieldName] || ''}
              onChange={onFormChange}
              placeholder="Enter address"
              className={`w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-${gradientColor}-500 focus:border-${gradientColor}-500 transition-all duration-200`}
            />
          </Autocomplete>
        </div>

        <div>
          <label htmlFor="latitude" className="block text-sm font-semibold text-gray-700 mb-2">
            Latitude
          </label>
          <input
            type="number"
            id="latitude"
            name="latitude"
            value={formData.latitude || ''}
            onChange={onFormChange}
            readOnly
            className="w-full p-4 border border-gray-300 rounded-xl bg-gray-50 focus:outline-none"
            placeholder="Auto-filled from map"
          />
        </div>

        <div>
          <label htmlFor="longitude" className="block text-sm font-semibold text-gray-700 mb-2">
            Longitude
          </label>
          <input
            type="number"
            id="longitude"
            name="longitude"
            value={formData.longitude || ''}
            onChange={onFormChange}
            readOnly
            className="w-full p-4 border border-gray-300 rounded-xl bg-gray-50 focus:outline-none"
            placeholder="Auto-filled from map"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            📍 Pin Location on Map
          </label>
          <div className="rounded-xl overflow-hidden border border-gray-300 shadow-sm">
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={mapCenter}
              zoom={12}
              onClick={onMapClick}
            >
              {markerPosition && <Marker position={markerPosition} />}
            </GoogleMap>
          </div>
          <p className="text-sm text-gray-500 mt-2">Click on the map to pin the exact location</p>
        </div>
      </div>
    </div>
  );
};

export default LocationSection;