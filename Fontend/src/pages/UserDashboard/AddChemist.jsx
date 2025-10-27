import React, { useState, useEffect, useContext } from 'react';
import { createChemist, deleteChemist, updateChemist, fetchMyChemists } from './../../api/chemistApi';
import { AuthContext } from '../../context/AuthContext';
import { fetchHeadOffices } from './../../api/headofficeApi';
import { getUserHeadOffices } from '../../api/userApi';
import ChemistDetail from './ChemistDetail';
import PartnerHeader from '../../components/partners/common/PartnerHeader';
import ErrorModal from '../../components/partners/common/ErrorModal';
import ChemistForm from '../../components/partners/chemist/ChemistForm';
import PartnerList from '../../components/partners/common/PartnerList';

const AddChemist = () => {
  const { user } = useContext(AuthContext);
  const [chemists, setChemists] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingChemist, setEditingChemist] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedChemist, setSelectedChemist] = useState(null);
  const [headOffices, setHeadOffices] = useState([]);
  const [userHeadOffices, setUserHeadOffices] = useState([]);
  const [selectedHeadOffice, setSelectedHeadOffice] = useState('');
  const [formData, setFormData] = useState({
    firmName: '',
    contactPersonName: '',
    designation: '',
    mobileNo: '',
    emailId: '',
    drugLicenseNumber: '',
    gstNo: '',
    address: '',
    latitude: '',
    longitude: '',
    yearsInBusiness: '',
    annualTurnover: [{ year: '', amount: '' }],
    headOfficeId: '',
  });
  const [mapCenter, setMapCenter] = useState({ lat: 28.6139, lng: 77.2090 });
  const [markerPosition, setMarkerPosition] = useState(null);
  const [autocomplete, setAutocomplete] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);

  // Fetch user's head offices and chemists
  useEffect(() => {
    if (user) {
      getUserHeadOffices()
        .then(offices => {
          if (offices && offices.length > 0) {
            const officeIds = offices.map(office => String(office.id || office._id || office));
            setUserHeadOffices(officeIds);
            setSelectedHeadOffice(officeIds[0] || '');
            fetchChemistsFromAllHeadOffices();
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

  const fetchChemistsFromAllHeadOffices = async () => {
    try {
      const allChemists = await fetchMyChemists();
      // The fetchMyChemists function already returns the data array, not an object with a data property
      setChemists(Array.isArray(allChemists) ? allChemists : []);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to fetch chemists');
      setShowErrorModal(true);
    }
  };

  // Fetch head offices
  useEffect(() => {
    fetchHeadOffices()
      .then(response => {
        let data = Array.isArray(response) ? response : response.data || [];
        data = data.map(office => ({
          ...office,
          id: String(office.id || office._id),
        }));
        setHeadOffices(data);
      })
      .catch(err => {
        setErrorMessage(err.message || 'Failed to fetch head offices');
        setShowErrorModal(true);
        setHeadOffices([]);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.includes('annualTurnover')) {
      const [_, index, field] = name.match(/annualTurnover\[(\d+)\]\.(\w+)/);
      setFormData(prev => {
        const newTurnover = [...prev.annualTurnover];
        newTurnover[index] = { ...newTurnover[index], [field]: value };
        return { ...prev, annualTurnover: newTurnover };
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));
    }
  };

  const addTurnoverYear = () => {
    setFormData(prev => ({
      ...prev,
      annualTurnover: [...prev.annualTurnover, { year: '', amount: '' }],
    }));
  };

  const removeTurnoverYear = (index) => {
    setFormData(prev => ({
      ...prev,
      annualTurnover: prev.annualTurnover.filter((_, i) => i !== index),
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

  const onLoadAutocomplete = (autoC) => {
    setAutocomplete(autoC);
  };

  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      if (place.geometry) {
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        setMarkerPosition({ lat, lng });
        setMapCenter({ lat, lng });
        setFormData(prev => ({
          ...prev,
          address: place.formatted_address,
          latitude: lat.toString(),
          longitude: lng.toString(),
        }));
      }
    }
  };

  const handleEditChemist = (chemist) => {
    setEditingChemist(chemist);
    const chemistHeadOfficeId = chemist.headOffice?.id || chemist.head_office_id || chemist.headOffice || '';
    
    // Handle annual turnover data - check multiple possible field names
    let annualTurnoverData = [{ year: '', amount: '' }];
    if (chemist.annualTurnover && chemist.annualTurnover.length > 0) {
      annualTurnoverData = chemist.annualTurnover.map(t => ({ 
        year: t.year?.toString ? t.year.toString() : t.year, 
        amount: t.amount?.toString ? t.amount.toString() : t.amount 
      }));
    } else if (chemist.annual_turnover && chemist.annual_turnover.length > 0) {
      annualTurnoverData = chemist.annual_turnover.map(t => ({ 
        year: t.year?.toString ? t.year.toString() : t.year, 
        amount: t.amount?.toString ? t.amount.toString() : t.amount 
      }));
    }
    
    setFormData({
      firmName: chemist.firmName || chemist.firm_name || '',
      contactPersonName: chemist.contactPersonName || chemist.contact_person_name || '',
      designation: chemist.designation || '',
      mobileNo: chemist.mobileNo || chemist.mobile_no || '',
      emailId: chemist.emailId || chemist.email_id || '',
      drugLicenseNumber: chemist.drugLicenseNumber || chemist.drug_license_number || '',
      gstNo: chemist.gstNo || chemist.gst_no || '',
      address: chemist.address || '',
      latitude: chemist.latitude || '',
      longitude: chemist.longitude || '',
      yearsInBusiness: chemist.yearsInBusiness || chemist.years_in_business || '',
      annualTurnover: annualTurnoverData,
      headOfficeId: chemistHeadOfficeId,
    });

    if (chemistHeadOfficeId && userHeadOffices.includes(chemistHeadOfficeId)) {
      setSelectedHeadOffice(chemistHeadOfficeId);
    } else {
      setSelectedHeadOffice(userHeadOffices[0] || '');
    }

    if (chemist.latitude && chemist.longitude) {
      const lat = parseFloat(chemist.latitude);
      const lng = parseFloat(chemist.longitude);
      setMapCenter({ lat, lng });
      setMarkerPosition({ lat, lng });
    }
    setShowForm(true);
  };

  const handleViewChemist = (chemist) => {
    setSelectedChemist(chemist);
    setShowDetailModal(true);
  };

  const resetForm = () => {
    setFormData({
      firmName: '',
      contactPersonName: '',
      designation: '',
      mobileNo: '',
      emailId: '',
      drugLicenseNumber: '',
      gstNo: '',
      address: '',
      latitude: '',
      longitude: '',
      yearsInBusiness: '',
      annualTurnover: [{ year: '', amount: '' }],
      headOfficeId: '',
    });
    setMarkerPosition(null);
    setEditingChemist(null);
    setSelectedHeadOffice(userHeadOffices[0] || '');
  };

  const handleDeleteChemist = async (id) => {
    if (!window.confirm('Are you sure you want to delete this chemist?')) return;

    try {
      await deleteChemist(id);
      await fetchChemistsFromAllHeadOffices();
      setErrorMessage('Chemist deleted successfully!');
      setShowErrorModal(true);
    } catch (error) {
      setErrorMessage(error.message || 'Failed to delete chemist');
      setShowErrorModal(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.firmName || !selectedHeadOffice) {
      setErrorMessage('Firm Name and Head Office are required.');
      setShowErrorModal(true);
      return;
    }

    const validTurnover = formData.annualTurnover.filter(t => t.year && !isNaN(t.year) && t.amount && !isNaN(t.amount));
    const newChemistData = {
      firmName: formData.firmName,
      contactPersonName: formData.contactPersonName || undefined,
      designation: formData.designation || undefined,
      mobileNo: formData.mobileNo || undefined,
      emailId: formData.emailId || undefined,
      drugLicenseNumber: formData.drugLicenseNumber || undefined,
      gstNo: formData.gstNo || undefined,
      address: formData.address || undefined,
      latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
      longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
      yearsInBusiness: formData.yearsInBusiness ? parseInt(formData.yearsInBusiness, 10) : undefined,
      annualTurnover: validTurnover.length > 0 ? validTurnover.map(t => ({
        year: parseInt(t.year, 10),
        amount: parseFloat(t.amount),
      })) : undefined,
      headOfficeId: selectedHeadOffice,
    };

    try {
      if (editingChemist) {
        const updatedChemist = await updateChemist(editingChemist._id, newChemistData);
        // Handle response format - backend returns { success: true, data: {...} }
        const updatedChemistData = updatedChemist.data || updatedChemist;
        setChemists(prev => prev.map(chem => chem._id === editingChemist._id ? updatedChemistData : chem));
        setErrorMessage('Chemist updated successfully!');
      } else {
        const createdChemist = await createChemist(newChemistData);
        // Handle response format - backend returns { success: true, data: {...} }
        const createdChemistData = createdChemist.data || createdChemist;
        setChemists(prev => [...prev, createdChemistData]);
        setTimeout(() => fetchChemistsFromAllHeadOffices(), 500);
        setErrorMessage('Chemist created successfully!');
      }
      setShowErrorModal(true);
      resetForm();
      setShowForm(false);
    } catch (error) {
      const message = error.response?.data?.message || error.message || `Failed to ${editingChemist ? 'update' : 'create'} chemist`;
      setErrorMessage(message);
      setShowErrorModal(true);
    }
  };

  const isFormValid = formData.firmName && selectedHeadOffice;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
      <div className="max-w-7xl mx-auto">
        <PartnerHeader
          title="Chemist Management"
          subtitle="Manage your pharmaceutical network"
          icon="🧪"
          totalCount={chemists.length}
          userHeadOffices={userHeadOffices}
          showForm={showForm}
          onToggleForm={() => setShowForm(prev => !prev)}
          gradientFrom="green-600"
          gradientTo="teal-600"
        />

        <ErrorModal
          show={showErrorModal}
          message={errorMessage}
          onClose={() => setShowErrorModal(false)}
        />

        <ChemistForm
          showForm={showForm}
          formData={formData}
          onFormChange={handleChange}
          onSubmit={handleSubmit}
          editingChemist={editingChemist}
          userHeadOffices={userHeadOffices}
          headOffices={headOffices}
          selectedHeadOffice={selectedHeadOffice}
          onHeadOfficeChange={setSelectedHeadOffice}
          mapCenter={mapCenter}
          markerPosition={markerPosition}
          onMapClick={handleMapClick}
          onLoadAutocomplete={onLoadAutocomplete}
          onPlaceChanged={onPlaceChanged}
          onAddTurnoverYear={addTurnoverYear}
          onRemoveTurnoverYear={removeTurnoverYear}
          isFormValid={isFormValid}
        />

        <PartnerList
          partners={chemists}
          partnerType="chemist"
          onEdit={handleEditChemist}
          onView={handleViewChemist}
          onDelete={handleDeleteChemist}
          gradientFrom=""
          gradientTo=""
        />

        {showDetailModal && selectedChemist && (
          <ChemistDetail
            chemist={selectedChemist}
            onClose={() => {
              setShowDetailModal(false);
              setSelectedChemist(null);
            }}
            onEdit={(chemist) => {
              setShowDetailModal(false);
              setSelectedChemist(null);
              handleEditChemist(chemist);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default AddChemist;