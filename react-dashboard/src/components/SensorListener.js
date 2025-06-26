// src/components/SensorListener.js
import React, { useEffect, useState } from 'react';
import echo from '../echo';

const SensorListener = () => {
  const [sensorData, setSensorData] = useState(null);

  useEffect(() => {
    echo.channel('sensor-data')
      .listen('.SensorDataReceived', (e) => {
        console.log('📡 Sensor data received:', e);
        setSensorData(e.sensorData); // You can also use e.device_id if needed
      });

    return () => {
      echo.leave('sensor-data');
    };
  }, []);

  return (
    <div>
      <h2>Live Sensor Data</h2>
      <pre>{JSON.stringify(sensorData, null, 2)}</pre>
    </div>
  );
};

export default SensorListener;
