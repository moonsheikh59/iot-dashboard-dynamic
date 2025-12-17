import React, { useState, useEffect } from 'react';

import API_BASE_URL from "../../apiConfig";


// --- ICONS (Self-contained for easy use) ---
const ArrowRightIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>;
const PlusCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>;
const SaveIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;

// --- Step 1: Add Device Details Form ---
const AddDeviceForm = ({ onNext }) => {
    const [deviceData, setDeviceData] = useState({
        name: '',
        communicationMode: 'MQTT',
        mqttTopic: '',
        authKey: '',
        status: 'Active',
        location: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDeviceData(prev => ({ ...prev, [name]: value }));
    };

    const generateKey = () => {
        const key = 'key-' + Math.random().toString(36).substr(2, 16);
        setDeviceData(prev => ({ ...prev, authKey: key }));
    };

    const handleNext = (e) => {
        e.preventDefault();
        if (!deviceData.name || !deviceData.location || !deviceData.authKey) {
            alert('Device Name, Location, and Auth Key are required.');
            return;
        }
        onNext(deviceData);
    };

    return (
        <form onSubmit={handleNext} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Name of Device</label>
                    <input type="text" name="name" value={deviceData.name} onChange={handleChange} placeholder="e.g., Server Room Sensor" required className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Mode of Communication</label>
                    <select name="communicationMode" value={deviceData.communicationMode} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500">
                        <option value="MQTT">MQTT</option>
                        <option value="HTTP">HTTP</option>
                        <option value="LoRaWAN">LoRaWAN</option>
                    </select>
                </div>
            </div>

            {deviceData.communicationMode === 'MQTT' && (
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">MQTT Topic</label>
                    <input type="text" name="mqttTopic" value={deviceData.mqttTopic} onChange={handleChange} placeholder="e.g., /devices/server-room/temp" className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500"/>
                </div>
            )}
            
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Auth Key</label>
                <div className="flex gap-2">
                    <input type="text" name="authKey" value={deviceData.authKey} onChange={handleChange} placeholder="Authentication key or token" required className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500"/>
                    <button type="button" onClick={generateKey} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition-colors text-sm">Generate</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                    <select name="status" value={deviceData.status} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500">
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Location</label>
                    <input type="text" name="location" value={deviceData.location} onChange={handleChange} placeholder="e.g., Data Center - Rack B2" required className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500"/>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <button type="submit" className="flex items-center gap-2 bg-indigo-600 px-5 py-2.5 rounded-lg font-semibold hover:bg-indigo-500 transition-colors shadow-md">
                    Next: Add Sensors <ArrowRightIcon />
                </button>
            </div>
        </form>
    );
};


// --- Step 2: Add Sensors Form (API INTEGRATION HERE) ---
const AddSensorsForm = ({ deviceData, onBack }) => {
    const [sensors, setSensors] = useState([
        { name: 'Temperature', unit: '°C', dataType: 'Number', min: '0', max: '100' }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);


    const handleSensorChange = (index, e) => {
        const { name, value } = e.target;
        const newSensors = [...sensors];
        newSensors[index][name] = value;
        setSensors(newSensors);
    };

    const addSensor = () => {
        setSensors([...sensors, { name: '', unit: '', dataType: 'Number', min: '', max: '' }]);
    };

    const removeSensor = (index) => {
        if (sensors.length <= 1) return;
        setSensors(sensors.filter((_, i) => i !== index));
    };
    
    const handleSave = async () => {
        setIsLoading(true);
        setError(null);

        // Retrieve auth token from local storage (must be set after user login)
        const token = localStorage.getItem('token');
        if (!token) {
            setError('Authentication error: No token found. Please log in again.');
            setIsLoading(false);
            return;
        }

        const payload = {
            device: deviceData,
            sensors: sensors
        };

        try {
            const response = await fetch(`${API_BASE_URL}/devices`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                // If the server returns a validation error (422) or other error
                const errorData = await response.json();
                const errorMessages = Object.values(errorData).flat().join(' ');
                throw new Error(errorMessages || `HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            console.log("Device created successfully:", result);
            alert(`Device "${result.device_name}" and its ${result.sensors.length} sensor(s) have been saved successfully!`);
            // Optional: redirect to another page after success
            // window.location.href = '/devices';

        } catch (err) {
            setError(err.message);
            console.error("Failed to save device:", err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {sensors.map((sensor, index) => (
                <div key={index} className="bg-gray-800 p-4 rounded-lg border border-gray-700 relative">
                    {sensors.length > 1 && (
                        <button type="button" onClick={() => removeSensor(index)} className="absolute top-3 right-3 text-gray-500 hover:text-red-500">
                           <TrashIcon />
                        </button>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Sensor Name</label>
                            <input type="text" name="name" value={sensor.name} onChange={(e) => handleSensorChange(index, e)} placeholder="e.g., Humidity" required className="w-full bg-gray-700 rounded-md px-3 py-2 text-sm text-white"/>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Unit</label>
                            <input type="text" name="unit" value={sensor.unit} onChange={(e) => handleSensorChange(index, e)} placeholder="e.g., %" className="w-full bg-gray-700 rounded-md px-3 py-2 text-sm text-white"/>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Data Type</label>
                            <select name="dataType" value={sensor.dataType} onChange={(e) => handleSensorChange(index, e)} className="w-full bg-gray-700 rounded-md px-3 py-2 text-sm text-white">
                                <option>Number</option>
                                <option>String</option>
                                <option>Boolean</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Min Value</label>
                            <input type="number" name="min" value={sensor.min} onChange={(e) => handleSensorChange(index, e)} placeholder="e.g., 0" className="w-full bg-gray-700 rounded-md px-3 py-2 text-sm text-white"/>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">Max Value</label>
                            <input type="number" name="max" value={sensor.max} onChange={(e) => handleSensorChange(index, e)} placeholder="e.g., 100" className="w-full bg-gray-700 rounded-md px-3 py-2 text-sm text-white"/>
                        </div>
                    </div>
                </div>
            ))}
            
            <button type="button" onClick={addSensor} className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
                <PlusCircleIcon /> Add Another Sensor
            </button>

            {error && <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-md text-sm">{error}</div>}

            <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                 <button onClick={onBack} className="text-gray-400 hover:text-white text-sm">
                     &larr; Back to Device Details
                 </button>
                <button 
                    type="button" 
                    onClick={handleSave} 
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-green-600 px-5 py-2.5 rounded-lg font-semibold hover:bg-green-500 transition-colors shadow-md disabled:bg-gray-500 disabled:cursor-not-allowed"
                >
                   <SaveIcon /> {isLoading ? 'Saving...' : 'Save Device & Sensors'}
                </button>
            </div>
        </div>
    );
};


// --- Main Page Component ---
export default function AddDevicePage() {
    const [step, setStep] = useState(1);
    const [deviceData, setDeviceData] = useState(null);

    useEffect(() => {
        const link = document.createElement("link");
        link.href = "https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css";
        link.rel = "stylesheet";
        document.head.appendChild(link);
        return () => { document.head.removeChild(link); };
    }, []);

    const handleNextStep = (data) => {
        setDeviceData(data);
        setStep(2);
    };

    const handlePrevStep = () => {
        setStep(1);
    };

    return (
        <div className="bg-gray-900 text-white min-h-screen font-sans flex items-center justify-center p-4">
            <div className="w-full max-w-3xl bg-gray-800 rounded-xl shadow-2xl p-6 md:p-8">
                <div className="mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                        {step === 1 ? 'Add New Device' : `Add Sensors for "${deviceData?.name}"`}
                    </h1>
                    <p className="text-gray-400">
                        Step {step} of 2: {step === 1 ? 'Device Details' : 'Sensor Configuration'}
                    </p>
                </div>
                
                {step === 1 ? (
                    <AddDeviceForm onNext={handleNextStep} />
                ) : (
                    <AddSensorsForm deviceData={deviceData} onBack={handlePrevStep} />
                )}
            </div>
        </div>
    );
}

