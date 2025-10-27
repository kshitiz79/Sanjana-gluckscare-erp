import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { createDoctor, fetchDoctors, deleteDoctor, updateDoctor } from '../../api/doctorApi';
import { fetchHeadOffices } from '../../api/headofficeApi';
import { AuthContext } from '../../context/AuthContext';
import { useGoogleMaps } from '../../context/GoogleMapsContext';
import PartnerHeader from '../../components/partners/common/PartnerHeader';
import ErrorModal from '../../components/partners/common/ErrorModal';
import PartnerList from '../../components/partners/common/PartnerList';
import DoctorDetail from '../UserDashboard/DoctorDetail';
import MapWithFallback from '../../components/Maps/MapWithFallback';
// Import the new ModernPlaceAutocomplete component
import ModernPlaceAutocomplete from '../../components/Maps/ModernPlaceAutocomplete';

const mapContainerStyle = {
  width: '100%',
  height: '400px'
};

const AdminAddDoctor = () => {
  // eslint-disable-next-line no-unused-vars
  const { user } = useContext(AuthContext);
  // eslint-disable-next-line no-unused-vars
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [headOffices, setHeadOffices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedHeadOffice, setSelectedHeadOffice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    qualification: '',
    experience: '',
    mobileNo: '',
    emailId: '',
    clinicName: '',
    clinicAddress: '',
    latitude: '',
    longitude: '',
    consultationFee: '',
    availableTimings: '',
    headOfficeId: '',
  });
  const [mapCenter, setMapCenter] = useState({ lat: 28.6139, lng: 77.2090 });
  const [markerPosition, setMarkerPosition] = useState(null);
  const { isLoaded, loadError } = useGoogleMaps();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [doctorsData, headOfficesData] = await Promise.all([
          fetchDoctors(),
          fetchHeadOffices()
        ]);
        setDoctors(Array.isArray(doctorsData) ? doctorsData : []);
        
        let data = Array.isArray(headOfficesData) ? headOfficesData : headOfficesData.data || [];
        data = data.map(office => ({
          ...office,
          id: String(office.id || office._id),
        }));
        setHeadOffices(data);
        
        if (data.length > 0) {
          setSelectedHeadOffice(data[0].id);
        }
      } catch (error) {
        setErrorMessage(error.message || 'Failed to fetch data');
        setShowErrorModal(true);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleMapClick = (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setMarkerPosition({ lat, lng });
    setFormData(prev => ({
      ...prev,
      latitude: lat.toString(),
      longitude: lng.toString(),
    }));
    setMapCenter({ lat, lng });
  };

  // Update the place changed handler to work with the new component
  const handlePlaceSelect = (place) => {
    if (place && place.geometry) {
      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();
      setMarkerPosition({ lat, lng });
      setMapCenter({ lat, lng });
      setFormData(prev => ({
        ...prev,
        clinicAddress: place.formatted_address || place.name,
        latitude: lat.toString(),
        longitude: lng.toString(),
      }));
    }
  };

  const handleEdit = (doctor) => {
    setEditingDoctor(doctor);
    const doctorHeadOfficeId = doctor.headOffice?.id || doctor.head_office_id || doctor.headOffice || '';
    
    setFormData({
      name: doctor.name || '',
      specialization: doctor.specialization || '',
      qualification: doctor.qualification || '',
      experience: doctor.experience || '',
      mobileNo: doctor.mobileNo || doctor.mobile_no || '',
      emailId: doctor.emailId || doctor.email_id || '',
      clinicName: doctor.clinicName || doctor.clinic_name || '',
      clinicAddress: doctor.clinicAddress || doctor.clinic_address || '',
      latitude: doctor.latitude || '',
      longitude: doctor.longitude || '',
      consultationFee: doctor.consultationFee || doctor.consultation_fee || '',
      availableTimings: doctor.availableTimings || doctor.available_timings || '',
      headOfficeId: doctorHeadOfficeId,
    });

    setSelectedHeadOffice(doctorHeadOfficeId || headOffices[0]?.id || '');

    if (doctor.latitude && doctor.longitude) {
      const lat = parseFloat(doctor.latitude);
      const lng = parseFloat(doctor.longitude);
      setMapCenter({ lat, lng });
      setMarkerPosition({ lat, lng });
    }
    setShowForm(true);
  };

  const handleViewDoctor = (doctor) => {
    setSelectedDoctor(doctor);
    setShowDetailModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      specialization: '',
      qualification: '',
      experience: '',
      mobileNo: '',
      emailId: '',
      clinicName: '',
      clinicAddress: '',
      latitude: '',
      longitude: '',
      consultationFee: '',
      availableTimings: '',
      headOfficeId: '',
    });
    setMarkerPosition(null);
    setEditingDoctor(null);
    setSelectedHeadOffice(headOffices[0]?.id || '');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this doctor?')) return;

    try {
      await deleteDoctor(id);
      setDoctors(prev => prev.filter(d => d.id !== id || d._id !== id));
      setErrorMessage('Doctor deleted successfully!');
      setShowErrorModal(true);
    } catch (error) {
      setErrorMessage(error.message || 'Failed to delete doctor');
      setShowErrorModal(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !selectedHeadOffice) {
      setErrorMessage('Name and Head Office are required.');
      setShowErrorModal(true);
      return;
    }

    const newDoctorData = {
      name: formData.name,
      specialization: formData.specialization || undefined,
      qualification: formData.qualification || undefined,
      experience: formData.experience ? parseInt(formData.experience, 10) : undefined,
      mobileNo: formData.mobileNo || undefined,
      emailId: formData.emailId || undefined,
      clinicName: formData.clinicName || undefined,
      clinicAddress: formData.clinicAddress || undefined,
      latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
      longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
      consultationFee: formData.consultationFee ? parseFloat(formData.consultationFee) : undefined,
      availableTimings: formData.availableTimings || undefined,
      headOfficeId: selectedHeadOffice,
    };

    try {
      if (editingDoctor) {
        const updatedDoctor = await updateDoctor(editingDoctor.id || editingDoctor._id, newDoctorData);
        const updatedDoctorData = updatedDoctor.data || updatedDoctor;
        setDoctors(prev => prev.map(doc => (doc.id === editingDoctor.id || doc._id === editingDoctor._id) ? updatedDoctorData : doc));
        setErrorMessage('Doctor updated successfully!');
      } else {
        const createdDoctor = await createDoctor(newDoctorData);
        const createdDoctorData = createdDoctor.data || createdDoctor;
        setDoctors(prev => [...prev, createdDoctorData]);
        setErrorMessage('Doctor created successfully!');
      }
      setShowErrorModal(true);
      resetForm();
      setShowForm(false);
    } catch (error) {
      const message = error.response?.data?.message || error.message || `Failed to ${editingDoctor ? 'update' : 'create'} doctor`;
      setErrorMessage(message);
      setShowErrorModal(true);
    }
  };

  const handleLatitudeChange = (value) => {
    setFormData(prev => ({ ...prev, latitude: value }));
  };

  const handleLongitudeChange = (value) => {
    setFormData(prev => ({ ...prev, longitude: value }));
  };

  const handleMarkerPositionChange = (position) => {
    setMarkerPosition(position);
    if (position) {
      setMapCenter(position);
    }
  };

  const isFormValid = formData.name && selectedHeadOffice;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <PartnerHeader
          title="Doctor Management"
          subtitle="Manage your medical network"
          icon="👨‍⚕️"
          totalCount={doctors.length}
          userHeadOffices={headOffices.map(h => h.id)}
          showForm={showForm}
          onToggleForm={() => setShowForm(prev => !prev)}
          gradientFrom="blue-600"
          gradientTo="indigo-600"
        />

        <ErrorModal
          show={showErrorModal}
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
        />

        {showForm && (
          <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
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
                    className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Qualification</label>
                  <input
                    type="text"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Experience (years)</label>
                  <input
                    type="number"
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Mobile Number</label>
                  <input
                    type="tel"
                    name="mobileNo"
                    value={formData.mobileNo}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email ID</label>
                  <input
                    type="email"
                    name="emailId"
                    value={formData.emailId}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Clinic Name</label>
                  <input
                    type="text"
                    name="clinicName"
                    value={formData.clinicName}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Consultation Fee</label>
                  <input
                    type="number"
                    name="consultationFee"
                    value={formData.consultationFee}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Head Office *</label>
                  <select
                    name="headOfficeId"
                    value={selectedHeadOffice}
                    onChange={(e) => setSelectedHeadOffice(e.target.value)}
                    className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    required
                  >
                    <option value="">Select Head Office</option>
                    {headOffices.map((office) => (
                      <option key={office.id} value={office.id}>
                        {office.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Clinic Address</label>
                  {isLoaded && !loadError ? (
                    <ModernPlaceAutocomplete 
                      onPlaceSelect={handlePlaceSelect}
                      value={formData.clinicAddress}
                      onChange={handleChange}
                      placeholder="Search for clinic address..."
                      className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  ) : (
                    <input
                      type="text"
                      name="clinicAddress"
                      value={formData.clinicAddress}
                      onChange={handleChange}
                      placeholder="Enter clinic address..."
                      className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  )}
                </div>

                <div className="col-span-full">
                  <h4 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2 mt-6">📍 Location Information</h4>
                  <MapWithFallback
                    mapContainerStyle={mapContainerStyle}
                    center={mapCenter}
                    zoom={12}
                    markerPosition={markerPosition}
                    onMapClick={handleMapClick}
                    onMarkerPositionChange={handleMarkerPositionChange}
                    onLatitudeChange={handleLatitudeChange}
                    onLongitudeChange={handleLongitudeChange}
                    latitude={formData.latitude}
                    longitude={formData.longitude}
                    placeholderText="Click on the map to set clinic location or enter coordinates manually"
                  />
                </div>

                <div className="col-span-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Available Timings</label>
                  <input
                    type="text"
                    name="availableTimings"
                    value={formData.availableTimings}
                    onChange={handleChange}
                    placeholder="e.g., Mon-Fri 9AM-5PM"
                    className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowForm(false);
                  }}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isFormValid}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg shadow-md hover:shadow-lg hover:from-blue-600 hover:to-indigo-600 transition-all duration-300 transform hover:-translate-y-1 disabled:opacity-50"
                >
                  {editingDoctor ? 'Update Doctor' : 'Add Doctor'}
                </button>
              </div>
            </form>
          </div>
        )}

        <PartnerList
          partners={doctors}
          partnerType="doctor"
          onEdit={handleEdit}
          onView={handleViewDoctor}
          onDelete={handleDelete}
          gradientFrom=""
          gradientTo=""
        />

        {showDetailModal && selectedDoctor && (
          <DoctorDetail
            doctor={selectedDoctor}
            onClose={() => {
              setShowDetailModal(false);
              setSelectedDoctor(null);
            }}
            onEdit={(doctor) => {
              setShowDetailModal(false);
              setSelectedDoctor(null);
              handleEdit(doctor);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default AdminAddDoctor;