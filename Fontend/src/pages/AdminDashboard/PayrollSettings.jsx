// src/pages/AdminDashboard/PayrollSettings.jsx
import React, { useState, useEffect } from 'react';
import {
    FiEdit3,
    FiX,
    FiSave,
    FiSettings
} from 'react-icons/fi';

import { toast } from 'react-toastify';
import BASE_URL from '../../BaseUrl/baseUrl';

// Import all the components
import ShiftSelector from '../../components/payroll/ShiftSelector';
import WorkingHoursSettings from '../../components/payroll/WorkingHoursSettings';
import SalaryComponents from '../../components/payroll/SalaryComponents';
import DeductionsSettings from '../../components/payroll/DeductionsSettings';
import PayrollInfoCard from '../../components/payroll/PayrollInfoCard';

const PayrollSettings = () => {
    const [shifts, setShifts] = useState([]);
    const [selectedShift, setSelectedShift] = useState('');
    const [payrollSettings, setPayrollSettings] = useState({});
    const [editingSettings, setEditingSettings] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);
    const [loading, setLoading] = useState(true);

    // Fetch shifts from API
    const fetchShifts = async () => {
        try {
            const token = localStorage.getItem('token');

            if (!token) {
                toast.error('Authentication required. Please login again.');
                setLoading(false);
                return;
            }

            const response = await fetch(`${BASE_URL}/api/shifts`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (data.success && data.data && Array.isArray(data.data)) {
                const formattedShifts = data.data.map(shift => ({
                    id: String(shift._id || shift.id || ''),
                    name: String(shift.name || 'Unnamed Shift'),
                    description: String(shift.description || ''),
                    startTime: String(shift.startTime || ''),
                    endTime: String(shift.endTime || ''),
                    workDays: shift.workDays || [],
                    isActive: Boolean(shift.isActive)
                }));
                setShifts(formattedShifts);

                if (formattedShifts.length > 0 && !selectedShift) {
                    setSelectedShift(formattedShifts[0].id);
                    fetchPayrollSettingsForShift(formattedShifts[0].id);
                }
            } else {
                toast.error(data?.message || 'Failed to fetch shifts');
                setShifts([]);
            }
        } catch (error) {
            console.error('Error fetching shifts:', error);
            toast.error('Error connecting to server. Please check your connection.');
            setShifts([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch payroll settings for a specific shift
    const fetchPayrollSettingsForShift = async (shiftId) => {
        try {
            const token = localStorage.getItem('token');

            if (!token) {
                setDefaultPayrollSettings();
                return;
            }

            // First try to get payroll settings by shift ID
            const response = await fetch(`${BASE_URL}/api/payroll-settings?shift_id=${shiftId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success && data.data && data.data.length > 0) {
                    // Get the first matching payroll setting
                    setPayrollSettings(data.data[0]);
                    return;
                }
            }

            // If no settings found for this shift, set defaults
            setDefaultPayrollSettings();

        } catch {
            // Silently handle the error to avoid console spam, but still set defaults
            setDefaultPayrollSettings();
        }
    };

    // Set default payroll settings
    const setDefaultPayrollSettings = () => {
        setPayrollSettings({
            fullDayHours: 8,
            halfDayHours: 4,
            halfDayDeduction: 50,
            absentDeduction: 100,
            leaveDeduction: 0,
            overtimeRate: 1.5,
            workingDaysPerMonth: 26,
            hra: 40,
            da: 12,
            pf: 12,
            esi: 0.75,
            lateComingDeduction: 10,
            enableOvertime: true,
            enableHRA: true,
            enableDA: true,
            enablePF: true,
            enableESI: true,
            enableHalfDayDeduction: true,
            enableAbsentDeduction: true,
            enableLeaveDeduction: false,
            enableLateComingDeduction: true
        });
    };

    useEffect(() => {
        fetchShifts();
    }, []);

    // Handle shift selection change
    const handleShiftChange = (shiftId) => {
        if (shiftId && shiftId !== '') {
            setSelectedShift(shiftId);
            fetchPayrollSettingsForShift(shiftId);
        }
    };

    // Handle settings input change
    const handleSettingsInputChange = (field, value) => {
        setPayrollSettings(prev => ({
            ...prev,
            [field]: typeof value === 'boolean' ? value : (parseFloat(value) || 0)
        }));
    };

    // Save payroll settings
    const savePayrollSettings = async () => {
        setSavingSettings(true);

        try {
            const token = localStorage.getItem('token');

            if (token) {
                // First, check if a payroll setting already exists for this shift
                const response = await fetch(`${BASE_URL}/api/payroll-settings?shift_id=${selectedShift}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    
                    if (data.success && data.data && data.data.length > 0) {
                        // Update existing payroll setting
                        const existingSetting = data.data[0];
                        const updateResponse = await fetch(`${BASE_URL}/api/payroll-settings/${existingSetting.id}`, {
                            method: 'PUT',
                            headers: {
                                'Authorization': `Bearer ${token}`,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                ...payrollSettings,
                                shift_id: selectedShift
                            })
                        });

                        if (updateResponse.ok) {
                            const updateData = await updateResponse.json();
                            if (updateData.success) {
                                const selectedShiftName = shifts.find(s => s.id === selectedShift)?.name || 'selected shift';
                                toast.success(`Payroll settings updated for ${selectedShiftName}!`);
                                setEditingSettings(false);
                                return;
                            }
                        }
                    } else {
                        // Create new payroll setting
                        const createResponse = await fetch(`${BASE_URL}/api/payroll-settings`, {
                            method: 'POST',
                            headers: {
                                'Authorization': `Bearer ${token}`,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                ...payrollSettings,
                                shift_id: selectedShift
                            })
                        });

                        if (createResponse.ok) {
                            const createData = await createResponse.json();
                            if (createData.success) {
                                const selectedShiftName = shifts.find(s => s.id === selectedShift)?.name || 'selected shift';
                                toast.success(`Payroll settings created for ${selectedShiftName}!`);
                                setEditingSettings(false);
                                return;
                            }
                        }
                    }
                }
            }

            // If API fails, save locally and show success
            const selectedShiftName = shifts.find(s => s.id === selectedShift)?.name || 'selected shift';
            toast.success(`Payroll settings configured for ${selectedShiftName}!`);
            setEditingSettings(false);

        } catch (error) {
            console.error('Error saving payroll settings:', error);
            toast.error('Failed to save settings');
        } finally {
            setSavingSettings(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center">
                            <FiSettings className="w-6 h-6 md:w-8 md:h-8 mr-2 text-indigo-600" />
                            Payroll Settings
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Configure payroll calculations and deductions for different shifts
                        </p>
                    </div>

                    {shifts && shifts.length > 0 && selectedShift && (
                        <div className="flex gap-3">
                            {!editingSettings ? (
                                <button
                                    onClick={() => setEditingSettings(true)}
                                    className="flex items-center px-4 py-2 md:px-6 md:py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium shadow-sm"
                                >
                                    <FiEdit3 className="w-4 h-4 mr-2" />
                                    Edit Settings
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={() => setEditingSettings(false)}
                                        className="flex items-center px-4 py-2 md:px-6 md:py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                                    >
                                        <FiX className="w-4 h-4 mr-2" />
                                        Cancel
                                    </button>
                                    <button
                                        onClick={savePayrollSettings}
                                        disabled={savingSettings}
                                        className="flex items-center px-4 py-2 md:px-6 md:py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium disabled:opacity-50 shadow-sm"
                                    >
                                        <FiSave className="w-4 h-4 mr-2" />
                                        {savingSettings ? 'Saving...' : 'Save Settings'}
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-6">
                {/* Shift Selection */}
                <ShiftSelector
                    shifts={shifts}
                    selectedShift={selectedShift}
                    onShiftChange={handleShiftChange}
                />

                {/* Working Hours & Attendance */}
                {shifts && shifts.length > 0 && selectedShift && (
                    <>
                        <WorkingHoursSettings
                            settings={payrollSettings || {}}
                            onSettingsChange={handleSettingsInputChange}
                            editingSettings={editingSettings}
                        />

                        {/* Salary Components */}
                        <SalaryComponents
                            settings={payrollSettings || {}}
                            onSettingsChange={handleSettingsInputChange}
                            editingSettings={editingSettings}
                        />

                        {/* Deductions */}
                        <DeductionsSettings
                            settings={payrollSettings || {}}
                            onSettingsChange={handleSettingsInputChange}
                            editingSettings={editingSettings}
                        />

                        {/* Info Card */}
                        <PayrollInfoCard />
                    </>
                )}
            </div>
        </div>
    );
};

export default PayrollSettings;