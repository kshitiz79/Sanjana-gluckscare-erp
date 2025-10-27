import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { createStockist, fetchStockists, deleteStockist, updateStockist } from '../../api/stockistApi';
import { fetchHeadOffices } from '../../api/headofficeApi';
import { AuthContext } from '../../context/AuthContext';

import PartnerHeader from '../../components/partners/common/PartnerHeader';
import ErrorModal from '../../components/partners/common/ErrorModal';
import StockistForm from '../../components/partners/stockist/StockistForm';
import PartnerList from '../../components/partners/common/PartnerList';
import StockistDetail from '../UserDashboard/StockistDetail';

const AdminAddStockist = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stockists, setStockists] = useState([]);
  const [headOffices, setHeadOffices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingStockist, setEditingStockist] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedStockist, setSelectedStockist] = useState(null);
  const [selectedHeadOffice, setSelectedHeadOffice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);

  const [formData, setFormData] = useState({
    firmName: '',
    registeredBusinessName: '',
    natureOfBusiness: '',
    gstNumber: '',
    drugLicenseNumber: '',
    panNumber: '',
    registeredOfficeAddress: '',
    latitude: '',
    longitude: '',
    contactPerson: '',
    designation: '',
    mobileNumber: '',
    emailAddress: '',
    website: '',
    yearsInBusiness: '',
    areasOfOperation: '',
    currentPharmaDistributorships: '',
    annualTurnover: [
      { year: new Date().getFullYear() - 1, amount: '' },
      { year: new Date().getFullYear() - 2, amount: '' },
    ],
    warehouseFacility: false,
    storageFacilitySize: '',
    coldStorageAvailable: false,
    numberOfSalesRepresentatives: '',
    bankDetails: { bankName: '', branch: '', accountNumber: '', ifscCode: '' },
    headOffice: '',
  });
  const [mapCenter, setMapCenter] = useState({ lat: 28.6139, lng: 77.2090 });
  const [markerPosition, setMarkerPosition] = useState(null);
  const [autocomplete, setAutocomplete] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [stockistsData, headOfficesData] = await Promise.all([
        fetchStockists(),
        fetchHeadOffices()
      ]);
      setStockists(Array.isArray(stockistsData) ? stockistsData : []);
      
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.includes('bankDetails.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        bankDetails: { ...prev.bankDetails, [field]: value },
      }));
    } else if (name.includes('annualTurnover')) {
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
          registeredOfficeAddress: place.formatted_address,
          latitude: lat,
          longitude: lng,
        }));
      }
    }
  };

  const handleViewStockist = (stockist) => {
    setSelectedStockist(stockist);
    setShowDetailModal(true);
  };

  const resetForm = () => {
    setFormData({
      firmName: '',
      registeredBusinessName: '',
      natureOfBusiness: '',
      gstNumber: '',
      drugLicenseNumber: '',
      panNumber: '',
      registeredOfficeAddress: '',
      latitude: '',
      longitude: '',
      contactPerson: '',
      designation: '',
      mobileNumber: '',
      emailAddress: '',
      website: '',
      yearsInBusiness: '',
      areasOfOperation: '',
      currentPharmaDistributorships: '',
      annualTurnover: [
        { year: new Date().getFullYear() - 1, amount: '' },
        { year: new Date().getFullYear() - 2, amount: '' },
      ],
      warehouseFacility: false,
      storageFacilitySize: '',
      coldStorageAvailable: false,
      numberOfSalesRepresentatives: '',
      bankDetails: { bankName: '', branch: '', accountNumber: '', ifscCode: '' },
      headOffice: '',
    });
    setMarkerPosition(null);
    setShowForm(false);
    setEditingStockist(null);
    setSelectedHeadOffice(headOffices[0]?.id || '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.firmName || !selectedHeadOffice) {
      setErrorMessage('Please fill all required fields (Firm Name, Head Office).');
      setShowErrorModal(true);
      return;
    }

    const newStockistData = {
      firmName: formData.firmName,
      registeredBusinessName: formData.registeredBusinessName || undefined,
      natureOfBusiness: formData.natureOfBusiness || undefined,
      gstNumber: formData.gstNumber || undefined,
      drugLicenseNumber: formData.drugLicenseNumber || undefined,
      panNumber: formData.panNumber || undefined,
      registeredOfficeAddress: formData.registeredOfficeAddress || undefined,
      latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
      longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
      contactPerson: formData.contactPerson || undefined,
      designation: formData.designation || undefined,
      mobileNumber: formData.mobileNumber || undefined,
      emailAddress: formData.emailAddress || undefined,
      website: formData.website || undefined,
      yearsInBusiness: formData.yearsInBusiness ? parseInt(formData.yearsInBusiness, 10) : undefined,
      areasOfOperation: formData.areasOfOperation ? formData.areasOfOperation.split(',').map(s => s.trim()) : [],
      currentPharmaDistributorships: formData.currentPharmaDistributorships ? formData.currentPharmaDistributorships.split(',').map(s => s.trim()) : [],
      annualTurnover: formData.annualTurnover
        .map(turnover => ({
          year: turnover.year ? parseInt(turnover.year, 10) : undefined,
          amount: turnover.amount ? parseFloat(turnover.amount) : undefined,
        }))
        .filter(turnover => turnover.year && turnover.amount),
      warehouseFacility: formData.warehouseFacility,
      storageFacilitySize: formData.storageFacilitySize ? parseInt(formData.storageFacilitySize, 10) : undefined,
      coldStorageAvailable: formData.coldStorageAvailable,
      numberOfSalesRepresentatives: formData.numberOfSalesRepresentatives ? parseInt(formData.numberOfSalesRepresentatives, 10) : undefined,
      bankDetails: {
        bankName: formData.bankDetails.bankName || undefined,
        branch: formData.bankDetails.branch || undefined,
        accountNumber: formData.bankDetails.accountNumber || undefined,
        ifscCode: formData.bankDetails.ifscCode || undefined,
      },
      headOffice: selectedHeadOffice,
    };

    try {
      if (editingStockist) {
        await updateStockist(editingStockist.id || editingStockist._id, newStockistData);
        await fetchData();
        setErrorMessage('Stockist updated successfully!');
      } else {
        await createStockist(newStockistData);
        await fetchData();
        setErrorMessage('Stockist created successfully!');
      }
      setShowErrorModal(true);
      resetForm();
      setShowForm(false);
    } catch (error) {
      setErrorMessage(error.message || `Failed to ${editingStockist ? 'update' : 'create'} stockist`);
      setShowErrorModal(true);
    }
  };

  const handleEdit = (stockist) => {
    setEditingStockist(stockist);
    setFormData({
      firmName: stockist.firmName || stockist.firm_name || '',
      registeredBusinessName: stockist.registeredBusinessName || stockist.registered_business_name || '',
      natureOfBusiness: stockist.natureOfBusiness || stockist.nature_of_business || '',
      gstNumber: stockist.gstNumber || stockist.gst_number || '',
      drugLicenseNumber: stockist.drugLicenseNumber || stockist.drug_license_number || '',
      panNumber: stockist.panNumber || stockist.pan_number || '',
      registeredOfficeAddress: stockist.registeredOfficeAddress || stockist.registered_office_address || '',
      latitude: stockist.latitude || '',
      longitude: stockist.longitude || '',
      contactPerson: stockist.contactPerson || stockist.contact_person || '',
      designation: stockist.designation || '',
      mobileNumber: stockist.mobileNumber || stockist.mobile_number || '',
      emailAddress: stockist.emailAddress || stockist.email_address || '',
      website: stockist.website || '',
      yearsInBusiness: stockist.yearsInBusiness || stockist.years_in_business || '',
      areasOfOperation: (stockist.areasOfOperation && stockist.areasOfOperation.join(', ')) || 
                        (stockist.areas_of_operation && stockist.areas_of_operation.join(', ')) || '',
      currentPharmaDistributorships: (stockist.currentPharmaDistributorships && stockist.currentPharmaDistributorships.join(', ')) || 
                                    (stockist.current_pharma_distributorships && stockist.current_pharma_distributorships.join(', ')) || '',
      annualTurnover: (stockist.annualTurnover && stockist.annualTurnover.length > 0
        ? stockist.annualTurnover.map(t => ({ 
            year: t.year?.toString ? t.year.toString() : t.year, 
            amount: t.amount?.toString ? t.amount.toString() : t.amount 
          }))
        : (stockist.annual_turnover && stockist.annual_turnover.length > 0
          ? stockist.annual_turnover.map(t => ({ 
              year: t.year?.toString ? t.year.toString() : t.year, 
              amount: t.amount?.toString ? t.amount.toString() : t.amount 
            }))
          : [
              { year: new Date().getFullYear() - 1, amount: '' },
              { year: new Date().getFullYear() - 2, amount: '' },
            ])),
      warehouseFacility: stockist.warehouseFacility !== undefined ? stockist.warehouseFacility : 
                        (stockist.warehouse_facility !== undefined ? stockist.warehouse_facility : false),
      storageFacilitySize: stockist.storageFacilitySize || stockist.storage_facility_size || '',
      coldStorageAvailable: stockist.coldStorageAvailable !== undefined ? stockist.coldStorageAvailable : 
                           (stockist.cold_storage_available !== undefined ? stockist.cold_storage_available : false),
      numberOfSalesRepresentatives: stockist.numberOfSalesRepresentatives || stockist.number_of_sales_representatives || '',
      bankDetails: stockist.bankDetails || stockist.bank_details || { bankName: '', branch: '', accountNumber: '', ifscCode: '' },
      headOffice: typeof stockist.headOffice === 'object' ? stockist.headOffice._id : 
                 (stockist.headOffice || stockist.head_office_id || ''),
    });

    const stockistHeadOfficeId = typeof stockist.headOffice === 'object' ? stockist.headOffice._id : 
                                (stockist.headOffice || stockist.head_office_id || '');
    if (stockistHeadOfficeId && headOffices.find(h => h.id === stockistHeadOfficeId)) {
      setSelectedHeadOffice(stockistHeadOfficeId);
    } else {
      setSelectedHeadOffice(headOffices[0]?.id || '');
    }

    if (stockist.latitude && stockist.longitude) {
      const lat = parseFloat(stockist.latitude);
      const lng = parseFloat(stockist.longitude);
      setMapCenter({ lat, lng });
      setMarkerPosition({ lat, lng });
    }
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this stockist?');
    if (!confirmDelete) return;

    try {
      await deleteStockist(id);
      await fetchData();
      setErrorMessage('Stockist deleted successfully!');
      setShowErrorModal(true);
    } catch (error) {
      setErrorMessage(error.message || 'Failed to delete stockist');
      setShowErrorModal(true);
    }
  };

  const isFormValid = formData.firmName && selectedHeadOffice;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        <PartnerHeader
          title="Stockist Management"
          subtitle="Manage your distribution network"
          icon="🏢"
          totalCount={stockists.length}
          userHeadOffices={headOffices.map(h => h.id)}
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

        <StockistForm
          showForm={showForm}
          formData={formData}
          onFormChange={handleChange}
          onSubmit={handleSubmit}
          editingStockist={editingStockist}
          userHeadOffices={headOffices.map(h => h.id)}
          headOffices={headOffices}
          selectedHeadOffice={selectedHeadOffice}
          onHeadOfficeChange={setSelectedHeadOffice}
          mapCenter={mapCenter}
          markerPosition={markerPosition}
          onMapClick={handleMapClick}
          autocomplete={autocomplete}
          onLoadAutocomplete={onLoadAutocomplete}
          onPlaceChanged={onPlaceChanged}
          onAddTurnoverYear={addTurnoverYear}
          onRemoveTurnoverYear={removeTurnoverYear}
          isFormValid={isFormValid}
        />

        <PartnerList
          partners={stockists}
          partnerType="stockist"
          onEdit={handleEdit}
          onView={handleViewStockist}
          onDelete={handleDelete}
          gradientFrom=""
          gradientTo=""
        />

        {showDetailModal && selectedStockist && (
          <StockistDetail
            stockist={selectedStockist}
            onClose={() => {
              setShowDetailModal(false);
              setSelectedStockist(null);
            }}
            onEdit={(stockist) => {
              setShowDetailModal(false);
              setSelectedStockist(null);
              handleEdit(stockist);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default AdminAddStockist;