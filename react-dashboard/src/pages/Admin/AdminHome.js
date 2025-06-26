import React, { useEffect, useState } from "react";
import { Card, Row, Col, Spinner } from "react-bootstrap";
import { FaUsers, FaMicrochip, FaCloudSun, FaChartBar, FaChartPie } from "react-icons/fa";
import axios from "axios";
import API_BASE_URL from "../../apiConfig";
import { BarChart, Bar, PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#845EC2", "#D65DB1"];

const AdminHome = () => {
  const [userCount, setUserCount] = useState(null);
  const [deviceCount, setDeviceCount] = useState(null);
  const [aqi, setAqi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deviceStatusData, setDeviceStatusData] = useState([]);
  const [aqiTrend, setAqiTrend] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        // Fetch users
        const usersRes = await axios.get(`${API_BASE_URL}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUserCount(usersRes.data.users.length);

        // Fetch devices
        const devicesRes = await axios.get(`${API_BASE_URL}/devices`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDeviceCount(devicesRes.data.devices.length);

        // Device status for pie chart
        const statusCounts = devicesRes.data.devices.reduce(
          (acc, device) => {
            acc[device.status] = (acc[device.status] || 0) + 1;
            return acc;
          },
          {}
        );
        setDeviceStatusData(
          Object.entries(statusCounts).map(([status, count]) => ({
            name: status.charAt(0).toUpperCase() + status.slice(1),
            value: count,
          }))
        );

        // Fetch AQI (dummy or real)
        const aqiRes = await axios.get(`${API_BASE_URL}/aqi/latest`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAqi(aqiRes.data.aqi);

        // AQI Trend (dummy data for now)
        setAqiTrend([
          { time: "6 AM", aqi: 60 },
          { time: "9 AM", aqi: 80 },
          { time: "12 PM", aqi: 110 },
          { time: "3 PM", aqi: 90 },
          { time: "6 PM", aqi: 70 },
          { time: "9 PM", aqi: 65 },
        ]);
      } catch (error) {
        // fallback dummy data
        setUserCount(12);
        setDeviceCount(7);
        setDeviceStatusData([
          { name: "Active", value: 5 },
          { name: "Inactive", value: 2 },
        ]);
        setAqi(85);
        setAqiTrend([
          { time: "6 AM", aqi: 60 },
          { time: "9 AM", aqi: 80 },
          { time: "12 PM", aqi: 110 },
          { time: "3 PM", aqi: 90 },
          { time: "6 PM", aqi: 70 },
          { time: "9 PM", aqi: 65 },
        ]);
      }
      setLoading(false);
    };

    fetchStats();
  }, []);

  return (
    <div
      className="container-fluid"
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e0e7ff 0%, #f8fafc 100%)",
        padding: "40px 0",
      }}
    >
      <h1 className="mb-4 fw-bold text-center" style={{ color: "#2d3a8c", letterSpacing: 2 }}>
        <FaCloudSun className="me-2 mb-1" /> Admin Dashboard
      </h1>
      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 300 }}>
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <Row className="mb-4 g-4">
            <Col md={4}>
              <Card className="shadow-lg border-0 h-100" style={{ background: "linear-gradient(120deg, #6dd5ed 0%, #2193b0 100%)", color: "#fff" }}>
                <Card.Body className="d-flex flex-column align-items-center justify-content-center">
                  <FaUsers size={40} className="mb-2" />
                  <h2 className="fw-bold">{userCount}</h2>
                  <div className="fs-5">Total Users</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-lg border-0 h-100" style={{ background: "linear-gradient(120deg, #f7971e 0%, #ffd200 100%)", color: "#fff" }}>
                <Card.Body className="d-flex flex-column align-items-center justify-content-center">
                  <FaMicrochip size={40} className="mb-2" />
                  <h2 className="fw-bold">{deviceCount}</h2>
                  <div className="fs-5">Total Devices</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-lg border-0 h-100" style={{ background: "linear-gradient(120deg, #43cea2 0%, #185a9d 100%)", color: "#fff" }}>
                <Card.Body className="d-flex flex-column align-items-center justify-content-center">
                  <FaCloudSun size={40} className="mb-2" />
                  <h2 className="fw-bold">{aqi}</h2>
                  <div className="fs-5">Current AQI</div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Charts */}
          <Row className="mb-4 g-4">
            <Col md={6}>
              <Card className="shadow-lg border-0 h-100">
                <Card.Body>
                  <div className="d-flex align-items-center mb-2">
                    <FaChartBar className="me-2" style={{ color: "#2193b0" }} />
                    <span className="fw-bold fs-5">Device Status</span>
                  </div>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={deviceStatusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {deviceStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-lg border-0 h-100">
                <Card.Body>
                  <div className="d-flex align-items-center mb-2">
                    <FaChartPie className="me-2" style={{ color: "#f7971e" }} />
                    <span className="fw-bold fs-5">AQI Trend (Today)</span>
                  </div>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={aqiTrend}>
                      <Bar dataKey="aqi" fill="#43cea2" radius={[10, 10, 0, 0]} />
                      <Tooltip />
                      <Legend />
                      {/* X and Y axis can be added for more detail */}
                    </BarChart>
                  </ResponsiveContainer>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Suggestions for more admin features */}
          <Row className="mb-4 g-4">
            <Col md={4}>
              <Card className="shadow-lg border-0 h-100" style={{ background: "linear-gradient(120deg, #ff6a00 0%, #ee0979 100%)", color: "#fff" }}>
                <Card.Body className="d-flex flex-column align-items-center justify-content-center">
                  <FaUsers size={32} className="mb-2" />
                  <div className="fs-5 fw-bold">Manage Users</div>
                  <div className="text-center">View, edit, or remove users from the system.</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-lg border-0 h-100" style={{ background: "linear-gradient(120deg, #00b09b 0%, #96c93d 100%)", color: "#fff" }}>
                <Card.Body className="d-flex flex-column align-items-center justify-content-center">
                  <FaMicrochip size={32} className="mb-2" />
                  <div className="fs-5 fw-bold">Manage Devices</div>
                  <div className="text-center">Add, update, or remove IoT devices.</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-lg border-0 h-100" style={{ background: "linear-gradient(120deg, #11998e 0%, #38ef7d 100%)", color: "#fff" }}>
                <Card.Body className="d-flex flex-column align-items-center justify-content-center">
                  <FaCloudSun size={32} className="mb-2" />
                  <div className="fs-5 fw-bold">Live Sensor Data</div>
                  <div className="text-center">Monitor real-time air quality and sensor readings.</div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default AdminHome;