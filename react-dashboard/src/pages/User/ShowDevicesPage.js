import React, { useEffect, useState } from "react";
import API_BASE_URL from "../../apiConfig";
import {
  Table,
  Button,
  message,
  Popconfirm,
  Modal,
  Form,
  Input,
  Select,
} from "antd";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const { Option } = Select;

const ShowDevicesPage = () => {
  const [devices, setDevices] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [deviceName, setDeviceName] = useState("");
  const [mqttTopics, setMqttTopics] = useState("");
  const [deviceType, setDeviceType] = useState("AQI");
  const [filterDeviceType, setFilterDeviceType] = useState("All");
  const [showAlert, setShowAlert] = useState(false);
  const [authKey, setAuthKey] = useState("");
  const [submittedTopic, setSubmittedTopic] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_BASE_URL}/devices`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setDevices(response.data.devices || []);
    } catch (error) {
      message.error("Failed to fetch devices.");
    }
  };

  const deleteDevice = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/devices/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      message.success("Device deleted successfully.");
      fetchDevices(); // Refresh list
    } catch (error) {
      message.error("Failed to delete device.");
    }
  };

  const handleAddDevice = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      message.error("No authentication token found. Please login first.");
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/devices`,
        {
          device_name: deviceName,
          status: "inactive",
          mqtt_topics: mqttTopics,
          device_type: deviceType,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAuthKey(response.data.auth_key);
      setSubmittedTopic(response.data.mqtt_topics);
      setShowAlert(true);

      setIsModalVisible(false);
      setDeviceName("");
      setMqttTopics("");
      setDeviceType("AQI");

      fetchDevices(); // Refresh the device list
      setTimeout(() => setShowAlert(false), 6000);
      message.success("Device added successfully!");
    } catch (error) {
      message.error(error.response?.data?.error || "Failed to add device.");
    }
  };

  // Unique device types for filter dropdown
  const deviceTypes = ["All", ...Array.from(new Set(devices.map((d) => d.device_type).filter(Boolean)))];

  // Filtered devices
  const filteredDevices =
    filterDeviceType === "All"
      ? devices
      : devices.filter((d) => d.device_type === filterDeviceType);

  const columns = [
    {
      title: "Auth Key",
      dataIndex: "auth_key",
      key: "auth_key",
    },
    {
      title: "Device Name",
      dataIndex: "device_name",
      key: "device_name",
    },
    {
      title: "Device Topic",
      dataIndex: "mqtt_topics",
      key: "mqtt_topics",
    },
    {
      title: "Device Type",
      dataIndex: "device_type",
      key: "device_type",
    },
    {
      title: "Actions",
      key: "actions",
      render: (text, record) => (
        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "flex-start",
          }}
        >
          <Button
            type="primary"
            onClick={() => navigate(`/sensor-data/${record.id}`)}
            size="small"
          >
            Show Data
          </Button>
          <Button
            onClick={() => navigate(`/device-graph/${record.id}`)}
            type="default"
            size="small"
          >
            Show Graph
          </Button>
          <Button
            onClick={() => navigate(`/update-device/${record.id}`)}
            type="dashed"
            size="small"
          >
            Update
          </Button>
          <Popconfirm
            title="Are you sure to delete this device?"
            onConfirm={() => deleteDevice(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button danger type="primary" size="small">
              Delete
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        marginBottom: "20px"
      }}>
        <h2 style={{ margin: 0 }}>All Devices</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Select
            value={filterDeviceType}
            onChange={setFilterDeviceType}
            style={{ width: 180 }}
            size="middle"
          >
            {deviceTypes.map((type) => (
              <Option key={type} value={type}>
                {type}
              </Option>
            ))}
          </Select>
          <Button type="primary" onClick={() => setIsModalVisible(true)}>
            Add Device
          </Button>
        </div>
      </div>

      {showAlert && (
        <div className="alert alert-success" role="alert">
          ✅ <strong>Your device has been added!</strong> <br />
          📡 <strong>MQTT Topic:</strong> {submittedTopic} <br />
          🔐 <strong>Auth Key:</strong> {authKey}
        </div>
      )}

      <Table
        dataSource={filteredDevices}
        columns={columns}
        rowKey={(record) => record.auth_key}
        bordered
        pagination={{ pageSize: 8 }}
      />

      <Modal
        title="Add New Device"
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        <Form layout="vertical" onFinish={handleAddDevice}>
          <Form.Item
            label="Device Name"
            rules={[{ required: true, message: "Please enter the device name!" }]}
          >
            <Input
              placeholder="Enter device name"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
            />
          </Form.Item>

          <Form.Item
            label="MQTT Topic"
            rules={[{ required: true, message: "Please enter the MQTT topic!" }]}
          >
            <Input
              placeholder="/mqtt-topic"
              value={mqttTopics}
              onChange={(e) => setMqttTopics(e.target.value)}
            />
          </Form.Item>

          <Form.Item
            label="Device Type"
            rules={[{ required: true, message: "Please select the device type!" }]}
          >
            <Select
              value={deviceType}
              onChange={setDeviceType}
            >
              <Option value="AQI">AQI device</Option>
              <Option value="Other">Other</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Submit
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ShowDevicesPage;