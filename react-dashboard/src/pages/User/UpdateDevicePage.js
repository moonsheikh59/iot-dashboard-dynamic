import React, { useEffect, useState } from "react";
import { Form, Input, Button, Alert, Spinner } from "react-bootstrap"; // Bootstrap components
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import API_BASE_URL from "../../apiConfig";

const UpdateDevicePage = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    device_name: "",
    auth_key: "",
    mqtt_topics: "",
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null); // Message state for success or error
  const [error, setError] = useState(false); // Error state to track errors
  const navigate = useNavigate();

  useEffect(() => {
    fetchDevice();
  }, []);

  const fetchDevice = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.get(`${API_BASE_URL}/devices/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFormData({
        device_name: response.data.device.device_name,
        auth_key: response.data.device.auth_key,
        mqtt_topics: response.data.device.mqtt_topics,
      });
      setLoading(false);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load device");
      setError(true);
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      await axios.put(`${API_BASE_URL}/devices/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("Device updated successfully!");
      setError(false);

      // Hide the message after 5 seconds
      setTimeout(() => {
        setMessage(null);
      }, 5000);

      fetchDevice(); // Re-fetch updated device data
    } catch (error) {
      setMessage("Failed to update device");
      setError(true);

      // Hide the message after 5 seconds
      setTimeout(() => {
        setMessage(null);
      }, 5000);
    }
  };

  return (
    <div className="container" style={{ padding: "20px" }}>
      <h2>Update Device</h2>
      {loading ? (
        <Spinner animation="border" variant="primary" />
      ) : (
        <>
          {message && (
            <Alert variant={error ? "danger" : "success"}>
              {message}
            </Alert>
          )}
          <Form onSubmit={onSubmit}>
            <Form.Group controlId="device_name" className="mb-3">
              <Form.Label>Device Name</Form.Label>
              <Form.Control
                type="text"
                name="device_name"
                value={formData.device_name}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group controlId="auth_key" className="mb-3">
              <Form.Label>Auth Key</Form.Label>
              <Form.Control
                type="text"
                name="auth_key"
                value={formData.auth_key}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group controlId="mqtt_topics" className="mb-3">
              <Form.Label>MQTT Topics</Form.Label>
              <Form.Control
                type="text"
                name="mqtt_topics"
                value={formData.mqtt_topics}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Button variant="primary" type="submit">
              Update Device
            </Button>
          </Form>
        </>
      )}
    </div>
  );
};

export default UpdateDevicePage;
