import React, { useEffect, useState } from "react";
import { Table, Typography, message } from "antd";
import axios from "axios";

const { Title } = Typography;

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://127.0.0.1:8000/api/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsers(response.data || []);
    } catch (error) {
      message.error("Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  };

  const userColumns = [
    {
      title: "User Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
  ];

  const deviceColumns = [
    {
      title: "Device Name",
      dataIndex: "device_name",
      key: "device_name",
    },
    {
      title: "Auth Key",
      dataIndex: "auth_key",
      key: "auth_key",
    },
    {
      title: "MQTT Topic",
      dataIndex: "mqtt_topics",
      key: "mqtt_topics",
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <Title level={2}>Users and Their Devices</Title>
      <Table
        dataSource={users}
        columns={userColumns}
        rowKey={(record) => record.id}
        expandable={{
          expandedRowRender: (user) =>
            user.devices && user.devices.length > 0 ? (
              <Table
                dataSource={user.devices}
                columns={deviceColumns}
                rowKey={(device) => device.id}
                pagination={false}
                bordered
                size="small"
              />
            ) : (
              <p style={{ margin: 0, color: "#999" }}>No devices assigned.</p>
            ),
          rowExpandable: (user) => user.devices && user.devices.length > 0,
        }}
        loading={loading}
        bordered
      />
    </div>
  );
};

export default UsersPage;
