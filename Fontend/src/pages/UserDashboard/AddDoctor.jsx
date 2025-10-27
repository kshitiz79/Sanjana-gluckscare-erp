import React, { useState, useEffect, useContext } from 'react';
import { fetchMyDoctors, createDoctor, updateDoctor, deleteDoctor } from '../../api/doctorApi';
import { fetchHeadOffices } from '../../api/headofficeApi';
import { getUserHeadOffices } from '../../api/userApi';
import { AuthContext } from '../../context/AuthContext';
import DoctorDetail from './DoctorDetail';
import PartnerHeader from '../../components/partners/common/PartnerHeader';
import ErrorModal from '../../components/partners/common/ErrorModal';
import DoctorForm from '../../components/partners/doctor/DoctorForm';
import PartnerList from '../../components/partners/common/PartnerList';

const AddDoctor = () => {
  const { user } = useContext(AuthContext);
  const [doctors, setDoctors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [headOffices, setHeadOffices] = useState([]);
  const [userHeadOffices, setUserHeadOffices] = useState([]);
  const [selectedHeadOffice, setSelectedHeadOffice] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    location: '',
    latitude: '',
    longitude: '',
    email: '',
    phone: '',
    registration_number: '',
    years_of_experience: '',
    date_of_birth: '',
    gender: '',
    anniversary: '',
  });
  const [mapCenter, setMapCenter] = useState({ lat: 28.6139, lng: 77.2090 });
  const [markerPosition, setMarkerPosition] = useState(null);
  const [autocomplete, setAutocomplete] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);

  // Set up user's head offices and fetch doctors
  useEffect(() => {
    if (user) {
      // Fetch user's assigned head offices from API
      getUserHeadOffices()
        .then(offices => {
          if (offices && offices.length > 0) {
            // Extract just the IDs from the office objects and ensure they are strings
            const officeIds = offices.map(office => {
              // Handle different possible ID formats
              return String(office._id || office.id || office);
            });
            
            setUserHeadOffices(officeIds);
            setSelectedHeadOffice(officeIds[0]); // Default to first head office

            // Fetch doctors from all user's head offices
            fetchDoctorsFromAllHeadOffices();
          } else {
            setErrorMessage('No head office assigned to your account. Please contact an administrator.');
            setShowErrorModal(true);
          }
        })
        .catch(err => {
          setErrorMessage(err.message || 'Failed to fetch user head offices');
          setShowErrorModal(true);
        });
    }
  }, [user]);

  // Fetch doctors from all user's head offices using optimized single API call
  const fetchDoctorsFromAllHeadOffices = async () => {
    try {
      // Use the optimized /my-doctors endpoint instead of multiple calls
      const allDoctors = await fetchMyDoctors();
      setDoctors(allDoctors);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to fetch doctors');
      setShowErrorModal(true);
    }
  };

  // Fetch head offices on mount
  useEffect(() => {
    fetchHeadOffices()
      .then(response => {
        // Handle different response formats and ensure IDs are strings
        let data = Array.isArray(response) ? response : response.Data || response.data || [];
        
        // Ensure each head office has consistent string IDs
        data = data.map(office => {
          const id = String(office._id || office.id || office);
          return {
            ...office,
            _id: id,
            id: id
          };
        });
        
        setHeadOffices(data);
      })
      .catch(err => {
        setErrorMessage(err.message || 'Failed to fetch head offices');
        setShowErrorModal(true);
      });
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

  const handleEditDoctor = (doctor) => {
    setEditingDoctor(doctor);
    setFormData({
      name: doctor.name || '',
      specialization: doctor.specialization || '',
      location: doctor.location || '',
      latitude: doctor.latitude || '',
      longitude: doctor.longitude || '',
      email: doctor.email || '',
      phone: doctor.phone || '',
      registration_number: doctor.registration_number || '',
      years_of_experience: doctor.years_of_experience || '',
      date_of_birth: doctor.date_of_birth ? doctor.date_of_birth.split('T')[0] : '',
      gender: doctor.gender || '',
      anniversary: doctor.anniversary ? doctor.anniversary.split('T')[0] : '',
    });

    // Set the head office for editing
    const doctorHeadOfficeId = typeof doctor.headOffice === 'object' ? doctor.headOffice._id : doctor.headOffice;
    if (doctorHeadOfficeId && userHeadOffices.includes(doctorHeadOfficeId)) {
      setSelectedHeadOffice(doctorHeadOfficeId);
    }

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
      location: '',
      latitude: '',
      longitude: '',
      email: '',
      phone: '',
      registration_number: '',
      years_of_experience: '',
      date_of_birth: '',
      gender: '',
      anniversary: '',
    });
    setMarkerPosition(null);
    setEditingDoctor(null);
    // Reset to first head office when creating new doctor
    if (userHeadOffices.length > 0) {
      setSelectedHeadOffice(userHeadOffices[0]);
    }
  };

  const handleDeleteDoctor = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this doctor?');
    if (!confirmDelete) return;

    try {
      await deleteDoctor(id);
      // Refresh the doctors list to ensure consistency
      await fetchDoctorsFromAllHeadOffices();
      setErrorMessage('Doctor deleted successfully!');
      setShowErrorModal(true);
    } catch (error) {
      setErrorMessage(error.message || 'Failed to delete doctor');
      setShowErrorModal(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if user has selected a head office
    if (!selectedHeadOffice) {
      setErrorMessage('Please select a head office to assign the doctor to.');
      setShowErrorModal(true);
      return;
    }

    // Only require name and headOffice as per the new requirement
    if (!formData.name) {
      setErrorMessage('Please fill all required fields (Name, Head Office).');
      setShowErrorModal(true);
      return;
    }

    // Prepare data for submission - only send fields that have values
    const newDoctorData = {
      name: formData.name,
      headOffice: selectedHeadOffice, // Use selected head office
      ...(formData.specialization && { specialization: formData.specialization }),
      ...(formData.location && { location: formData.location }),
      ...(formData.latitude && { latitude: parseFloat(formData.latitude) }),
      ...(formData.longitude && { longitude: parseFloat(formData.longitude) }),
      ...(formData.email && { email: formData.email }),
      ...(formData.phone && { phone: formData.phone }),
      ...(formData.registration_number && { registration_number: formData.registration_number }),
      ...(formData.years_of_experience && { years_of_experience: parseInt(formData.years_of_experience, 10) }),
      ...(formData.date_of_birth && { date_of_birth: formData.date_of_birth }),
      ...(formData.gender && { gender: formData.gender }),
      ...(formData.anniversary && { anniversary: formData.anniversary }),
    };

    try {
      if (editingDoctor) {
        // Update existing doctor
        const updatedDoctor = await updateDoctor(editingDoctor._id, newDoctorData);
        setDoctors((prev) => prev.map(doc => doc._id === editingDoctor._id ? updatedDoctor : doc));
        setErrorMessage('Doctor updated successfully!');
      } else {
        // Create new doctor
        await createDoctor(newDoctorData);
        // Refresh the doctors list using optimized single API call
        await fetchDoctorsFromAllHeadOffices();
        setErrorMessage('Doctor created successfully!');
      }
      setShowErrorModal(true);
      resetForm();
      setShowForm(false);
    } catch (error) {
      setErrorMessage(error.message || `Failed to ${editingDoctor ? 'update' : 'create'} doctor`);
      setShowErrorModal(true);
    }
  };

  // Only require name and headOffice as per the new requirement
  const isFormValid = formData.name && selectedHeadOffice;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        <PartnerHeader
          title="Doctor Management"
          subtitle="Manage your healthcare professional network"
          icon="👨‍⚕️"
          totalCount={doctors.length}
          userHeadOffices={userHeadOffices}
          showForm={showForm}
          onToggleForm={() => setShowForm(prev => !prev)}
          gradientFrom="blue-600"
          gradientTo="blue-600"
        />

        <ErrorModal
          show={showErrorModal}
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
        />

        <DoctorForm
          showForm={showForm}
          formData={formData}
          onFormChange={handleChange}
          onSubmit={handleSubmit}
          editingDoctor={editingDoctor}
          userHeadOffices={userHeadOffices}
          headOffices={headOffices}
          selectedHeadOffice={selectedHeadOffice}
          onHeadOfficeChange={setSelectedHeadOffice}
          mapCenter={mapCenter}
          markerPosition={markerPosition}
          onMapClick={handleMapClick}
          autocomplete={autocomplete}
          onLoadAutocomplete={onLoadAutocomplete}
          onPlaceChanged={onPlaceChanged}
          isFormValid={isFormValid}
        />

        <PartnerList
          partners={doctors}
          partnerType="doctor"
          onEdit={handleEditDoctor}
          onView={handleViewDoctor}
          onDelete={handleDeleteDoctor}
          gradientFrom="red-100"
          gradientTo="red-900"
        />
      </div>

      {/* Doctor Detail Modal */}
      {showDetailModal && selectedDoctor && (
        <DoctorDetail
          doctor={selectedDoctor}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedDoctor(null);
          }}
        />
      )}
    </div>
  );
};

export default AddDoctor;