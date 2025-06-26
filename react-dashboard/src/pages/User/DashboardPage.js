import React from "react";
import { Card, Row, Col, Container, Table } from "react-bootstrap";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Helper to get AQI color
const getAQIColor = (aqi) => {
  if (aqi > 200) return "#d7263d";
  if (aqi > 150) return "#ff8800";
  if (aqi > 100) return "#ffe156";
  return "#31c48d";
};

// Custom DivIcon with AQI label
const createAQIIcon = (aqi) =>
  new L.DivIcon({
    className: "",
    html: `<div style="
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: inherit;
    ">
      <div style="
        background: #fff;
        color: ${getAQIColor(aqi)};
        border: 2px solid ${getAQIColor(aqi)};
        font-weight: bold;
        font-size: 15px;
        border-radius: 8px;
        padding: 1px 8px;
        margin-bottom: 2px;
        box-shadow: 0 2px 6px #aaa7;
        ">
        ${aqi}
      </div>
      <img src="https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png" style="width:25px;height:41px" />
    </div>`,
    iconSize: [30, 54], // height is label + marker
    iconAnchor: [15, 54], // bottom center of icon
    popupAnchor: [0, -50]
  });

// Dummy AQI data for locations in Quetta
const locations = [
  {
    name: "Sariab Road",
    position: [30.1853, 66.9873],
    aqi: 185,
  },
  {
    name: "Jinnah Road",
    position: [30.2225, 67.0129],
    aqi: 142,
  },
  {
    name: "Spinny Road",
    position: [30.2043, 67.0337],
    aqi: 99,
  },
  {
    name: "Satellite Town",
    position: [30.2117, 66.9947],
    aqi: 207,
  },
  {
    name: "Samungli Road",
    position: [30.2199, 67.0557],
    aqi: 74,
  },
];

const deviceData = [
  { name: "Jan", active: 10, inactive: 5 },
  { name: "Feb", active: 15, inactive: 3 },
  { name: "Mar", active: 20, inactive: 7 },
  { name: "Apr", active: 25, inactive: 10 },
  { name: "May", active: 30, inactive: 12 },
];

const totalDevices = 50;
const activeDevices = 35;
const inactiveDevices = 15;

const DashboardMap = ({ locations, onMarkerClick }) => (
  <div style={{ position: "relative", width: "100%", height: "100%" }}>
    <MapContainer
      center={[30.199, 67.01]}
      zoom={12}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {locations.map((loc, idx) => (
        <Marker
          key={idx}
          position={loc.position}
          icon={createAQIIcon(loc.aqi)}
          eventHandlers={{
            click: () => onMarkerClick(loc),
          }}
        >
          <Popup>
            <span style={{ fontWeight: 600 }}>{loc.name}</span>
            <br />
            AQI: <span style={{ color: getAQIColor(loc.aqi), fontWeight: 700 }}>{loc.aqi}</span>
          </Popup>
          <Circle
            center={loc.position}
            radius={loc.aqi * 2}
            pathOptions={{ color: getAQIColor(loc.aqi), fillColor: getAQIColor(loc.aqi), fillOpacity: 0.18 }}
          />
        </Marker>
      ))}
    </MapContainer>
  </div>
);

const MiniMap = ({ location, aqi, onClick }) => (
  <div
    style={{ width: 80, height: 60, borderRadius: 6, overflow: "hidden", cursor: "pointer", position: "relative" }}
    onClick={onClick}
    title="See AQI details"
  >
    <MapContainer
      center={location}
      zoom={14}
      style={{ height: "100%", width: "100%" }}
      dragging={false}
      doubleClickZoom={false}
      scrollWheelZoom={false}
      zoomControl={false}
      attributionControl={false}
      keyboard={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={location} icon={createAQIIcon(aqi)} />
      <Circle
        center={location}
        radius={aqi * 2}
        pathOptions={{ color: getAQIColor(aqi), fillColor: getAQIColor(aqi), fillOpacity: 0.18 }}
      />
    </MapContainer>
  </div>
);

const DashboardPage = () => {
  const navigate = useNavigate();

  // Find the location with the highest AQI
  const highestAQILocation = locations.reduce((max, loc) => (loc.aqi > max.aqi ? loc : max), locations[0]);

  const handleMapMarkerClick = () => {
    navigate("/device-graph/aqi");
  };

  return (
    <div style={{
      background: "linear-gradient(135deg, #f5f7fa, #c3cfe2 100%)",
      minHeight: "100vh",
    }}>
      <Container fluid className="py-4">
        <h2 className="mb-4 text-center" style={{ fontWeight: 700, letterSpacing: 1.2, color: "#2d3748" }}>
          Quetta Air Quality Dashboard
        </h2>
        {/* Main Map and AQI Highlight Section */}
        <Row className="gy-4 mb-4">
          <Col lg={7} xs={12}>
            <Card className="shadow-lg border-0 h-100" style={{ minHeight: 420 }}>
              <Card.Body>
                <h5 className="mb-3" style={{ fontWeight: 600 }}>Sensor Deployment Map</h5>
                <div style={{ height: 350, borderRadius: 12, overflow: "hidden" }}>
                  <DashboardMap
                    locations={locations}
                    onMarkerClick={handleMapMarkerClick}
                  />
                </div>
                <div style={{ fontSize: 14, color: "#888", marginTop: 8 }}>
                  <span>Click any marker for AQI details</span>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={5} xs={12}>
            <Card className="shadow-lg border-0 text-center h-100"
              style={{
                background: `linear-gradient(120deg, ${getAQIColor(highestAQILocation.aqi)}44 60%, #fff)`,
                minHeight: 420,
                display: "flex",
                justifyContent: "center",
                alignItems: "center"
              }}>
              <Card.Body>
                <h5 style={{ fontWeight: 600 }}>Location With Highest AQI</h5>
                <div style={{ fontSize: 32, fontWeight: 800, color: getAQIColor(highestAQILocation.aqi) }}>
                  {highestAQILocation.name}
                </div>
                <div style={{
                  fontSize: 60,
                  fontWeight: 900,
                  color: getAQIColor(highestAQILocation.aqi),
                  margin: "20px 0"
                }}>
                  {highestAQILocation.aqi}
                </div>
                <div style={{
                  fontSize: 20,
                  color: "#6c757d",
                  marginBottom: 6,
                  fontWeight: 500,
                }}>
                  AQI Index
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Statistics Cards */}
        <Row className="mb-4">
          <Col md={4} xs={12} className="mb-3 mb-md-0">
            <Card className="shadow border-0 text-center h-100">
              <Card.Body>
                <h6>Total Devices</h6>
                <h2 style={{ color: "#1565c0", fontWeight: 700 }}>{totalDevices}</h2>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} xs={12} className="mb-3 mb-md-0">
            <Card className="shadow border-0 text-center h-100">
              <Card.Body>
                <h6>Active Devices</h6>
                <h2 style={{ color: "#31c48d", fontWeight: 700 }}>{activeDevices}</h2>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} xs={12}>
            <Card className="shadow border-0 text-center h-100">
              <Card.Body>
                <h6>Inactive Devices</h6>
                <h2 style={{ color: "#d7263d", fontWeight: 700 }}>{inactiveDevices}</h2>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Charts Section */}
        <Row>
          <Col md={6} xs={12}>
            <Card className="shadow-sm mb-4 border-0">
              <Card.Body>
                <h6>Device Activity Over Time</h6>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={deviceData}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <CartesianGrid stroke="#f0f0f0" />
                    <Tooltip />
                    <Line type="monotone" dataKey="active" stroke="#31c48d" name="Active Devices" strokeWidth={3} />
                    <Line type="monotone" dataKey="inactive" stroke="#d7263d" name="Inactive Devices" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6} xs={12}>
            <Card className="shadow-sm mb-4 border-0">
              <Card.Body>
                <h6>Device Distribution</h6>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={deviceData}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <CartesianGrid stroke="#f0f0f0" />
                    <Tooltip />
                    <Bar dataKey="active" fill="#31c48d" name="Active Devices" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="inactive" fill="#d7263d" name="Inactive Devices" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* AQI Table Section */}
        <Row>
          <Col xs={12}>
            <Card className="shadow border-0 mt-4">
              <Card.Body>
                <h6 className="mb-4" style={{ fontWeight: 600 }}>Air Quality Index by Location</h6>
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Location</th>
                        <th>AQI</th>
                        <th>Map</th>
                      </tr>
                    </thead>
                    <tbody>
                      {locations.map((loc, idx) => (
                        <tr key={idx}>
                          <td style={{ fontWeight: 600 }}>{loc.name}</td>
                          <td style={{
                            color: getAQIColor(loc.aqi),
                            fontWeight: 700,
                            fontSize: 18,
                          }}>{loc.aqi}</td>
                          <td>
                            <MiniMap
                              location={loc.position}
                              aqi={loc.aqi}
                              onClick={() => handleMapMarkerClick()}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
      {/* Custom CSS for responsiveness and visual appeal */}
      <style>{`
        .leaflet-container {
          font-family: inherit;
          z-index: 0;
        }
        @media (max-width: 991px) {
          .leaflet-container {
            height: 240px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardPage;