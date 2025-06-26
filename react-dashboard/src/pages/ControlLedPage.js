// src/pages/ControlLedPage.js
import React, { useState } from "react";
import { Button, message } from "antd";
import axios from "axios";
import { useParams } from "react-router-dom";

const ControlLedPage = () => {
  const { deviceId } = useParams();
  const [loading, setLoading] = useState(false);

  const sendCommand = async (command) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://127.0.0.1:8000/api/control-led",
        {
          device_id: deviceId,
          command: command,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      message.success(response.data.message);
    } catch (error) {
      message.error("Failed to send LED command.");
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Control LED for Device ID: {deviceId}</h2>
      <Button
        type="primary"
        onClick={() => sendCommand("ON")}
        loading={loading}
        style={{ marginRight: "10px" }}
      >
        Turn ON
      </Button>
      <Button type="danger" onClick={() => sendCommand("OFF")} loading={loading}>
        Turn OFF
      </Button>
    </div>
  );
};

export default ControlLedPage;
