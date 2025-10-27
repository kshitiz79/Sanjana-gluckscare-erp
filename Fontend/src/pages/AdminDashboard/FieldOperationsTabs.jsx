import React, { useState } from 'react';
import { FiUser, FiFileText } from 'react-icons/fi';
import { FlaskConical, Truck } from 'lucide-react';

// Import the individual components
import DoctorVisiteAdmin from './DoctorVisiteAdmin';
import ChemistVistingAdmin from './ChemistVistingAdmin';
import StockistVisitingAdmin from './StockistVisitingAdmin';

const FieldOperationsTabs = () => {
    const [activeTab, setActiveTab] = useState('doctor-visits');

    const tabs = [
        {
            id: 'doctor-visits',
            label: 'Doctor Visits',
            icon: FiUser,
            component: DoctorVisiteAdmin,
            activeClasses: 'text-blue-600 border-b-2 border-blue-600 bg-blue-50',
            indicatorClass: 'bg-blue-600'
        },
        {
            id: 'chemist-visits',
            label: 'Chemist Visits',
            icon: FlaskConical,
            component: ChemistVistingAdmin,
            activeClasses: 'text-purple-600 border-b-2 border-purple-600 bg-purple-50',
            indicatorClass: 'bg-purple-600'
        },
        {
            id: 'stockist-visits',
            label: 'Stockist Visits',
            icon: Truck,
            component: StockistVisitingAdmin,
            activeClasses: 'text-green-600 border-b-2 border-green-600 bg-green-50',
            indicatorClass: 'bg-green-600'
        }
    ];

    const activeTabData = tabs.find(tab => tab.id === activeTab);
    const ActiveComponent = activeTabData?.component;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Field Operations</h1>
                <p className="text-gray-600">Manage doctor, chemist, and stockist visits and reports</p>
            </div>

            {/* Tab Navigation */}
            <div className="bg-white border-b border-gray-200">
                <div className="flex">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center px-6 py-4 text-sm font-medium transition-colors relative ${isActive
                                    ? tab.activeClasses
                                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                <Icon className="w-5 h-5 mr-2" />
                                {tab.label}

                                {/* Active indicator */}
                                {isActive && (
                                    <div
                                        className={`absolute bottom-0 left-0 right-0 h-0.5 ${tab.indicatorClass}`}
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1">
                <div
                    key={activeTab}
                >
                    {ActiveComponent ? (
                        <ActiveComponent />
                    ) : (
                        <div className="text-center py-12">
                            <div className="text-gray-400 mb-4">
                                {React.createElement(activeTabData?.icon, { className: "w-16 h-16 mx-auto" })}
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                {activeTabData?.label} Management
                            </h3>
                            <p className="text-gray-500">
                                Component for {activeTabData?.label.toLowerCase()} management will be loaded here.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FieldOperationsTabs;