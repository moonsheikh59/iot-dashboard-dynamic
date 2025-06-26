import React, { useState, useEffect } from "react";
import { Card, Button, Table, message, Alert } from "antd";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import API_BASE_URL from "../../apiConfig"; 

const SensorDataPage = () => {
  const [sensorData, setSensorData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(""); // State for error message
  const navigate = useNavigate();
  const { deviceId } = useParams(); // Get device ID from URL

  const fetchSensorData = async () => {
    setLoading(true);
    setErrorMessage(""); // Clear previous error message
    try {
      const token = localStorage.getItem("token");
      const url = deviceId
       ? `${API_BASE_URL}/sensor-data/${deviceId}`  // Use path parameter for device ID
      : `${API_BASE_URL}/sensor-data`;

      const response = await axios.get(url, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data && response.data.length === 0) {
        setErrorMessage("No sensor data found for this device.");
      } else {
        setSensorData(response.data);
      }
    } catch (error) {
      message.error("Failed to fetch sensor data");
      setErrorMessage("No sensor data found for this device.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSensorData();
    const interval = setInterval(fetchSensorData, 10000);
    return () => clearInterval(interval);
  }, [deviceId]);

  const columns = [
    {
      title: "Device ID",
      dataIndex: "device_id",
      key: "device_id",
    },
    {
      title: "Sensor Key",
      dataIndex: "sensor_key",
      key: "sensor_key",
    },
    {
      title: "Sensor Value",
      dataIndex: "sensor_value",
      key: "sensor_value",
    },
    {
      title: "Timestamp",
      dataIndex: "created_at",
      key: "created_at",
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <Card
        title={`Sensor Data ${deviceId ? `(Device ID: ${deviceId})` : ""}`}
        extra={<Button onClick={() => navigate("/devices/show")}>Back to Devices</Button>}
      >
        <Button type="primary" onClick={fetchSensorData} style={{ marginBottom: 16 }}>
          Refresh Data
        </Button>
        
        {/* Display error message if no data is found */}
        {errorMessage && <Alert message={errorMessage} type="warning" showIcon style={{ marginBottom: 16 }} />}
        
        <Table
          dataSource={sensorData}
          columns={columns}
          rowKey={(record) => `${record.device_id}-${record.sensor_key}-${record.created_at}`}
          loading={loading}
        />
      </Card>
    </div>
  );
};

export default SensorDataPage;
