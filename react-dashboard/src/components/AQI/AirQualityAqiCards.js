import React, { useState, useMemo } from "react";
import { Card, Row, Col, Button, Modal, Table, Form } from "react-bootstrap";
import { FaSmog, FaExclamationTriangle, FaCloud, FaWind, FaBiohazard, FaFileExcel, FaFilePdf, FaTachometerAlt, FaFilter } from "react-icons/fa";
import { MdGrain } from "react-icons/md";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";

// AQI Meta for all 6 sensors
const AQI_SENSORS = [
  {
    key: "AQI_PM10",
    label: "PM10",
    icon: <MdGrain color="#82ca9d" size={32} />,
    color: "#82ca9d",
  },
  {
    key: "AQI_PM2.5",
    label: "PM2.5",
    icon: <MdGrain color="#8884d8" size={32} />,
    color: "#8884d8",
  },
  {
    key: "Sensor4_AQI_SO2",
    label: "SO₂",
    icon: <FaExclamationTriangle color="#ff9933" size={32} />,
    color: "#ff9933",
  },
  {
    key: "Sensor3_AQI_CO",
    label: "CO",
    icon: <FaCloud color="#00bcd4" size={32} />,
    color: "#00bcd4",
  },
  {
    key: "Sensor2_AQI_NO2",
    label: "NO₂",
    icon: <FaWind color="#2d3a8c" size={32} />,
    color: "#2d3a8c",
  },
  {
    key: "Sensor1_AQI_O3",
    label: "O₃",
    icon: <FaBiohazard color="#7e0023" size={32} />,
    color: "#7e0023",
  },
];

// Helper functions
const getAQIColor = (aqi) => {
  if (aqi <= 50) return "#009966";
  if (aqi <= 100) return "#ffde33";
  if (aqi <= 150) return "#ff9933";
  if (aqi <= 200) return "#cc0033";
  if (aqi <= 300) return "#660099";
  return "#7e0023";
};

const getAQILabel = (aqi) => {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for SG";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very Unhealthy";
  return "Hazardous";
};

// Gauge Component
const AQIGauge = ({ value, color }) => {
  const strokeColor = getAQIColor(value);
  const percent = (value / 500) * 180;
  const radius = 46;
  const circumference = Math.PI * radius;
  const offset = circumference - (percent / 180) * circumference;
  return (
    <div className="text-center" style={{ minHeight: 100 }}>
      <svg width="120" height="80">
        <circle
          cx="60"
          cy="60"
          r={radius}
          stroke="#eee"
          strokeWidth="14"
          fill="none"
          strokeDasharray={`${circumference}`}
          strokeDashoffset="0"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          stroke={strokeColor}
          strokeWidth="14"
          fill="none"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
        />
        <text x="60" y="60" textAnchor="middle" dy="8" fontSize="22" fontWeight="bold" fill={strokeColor}>
          {isNaN(value) ? '--' : value}
        </text>
      </svg>
    </div>
  );
};

const filterPeriods = [
  { label: "Last 12 Hours", value: "12h" },
  { label: "Last 24 Hours", value: "24h" },
  { label: "Last 7 Days", value: "7d" },
  { label: "All", value: "all" },
];

function filterSensorData(sensorHistory, period) {
  if (period === "all") return sensorHistory;
  const now = new Date();
  let from = now;
  if (period === "12h") from = new Date(now.getTime() - 12 * 60 * 60 * 1000);
  else if (period === "24h") from = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  else if (period === "7d") from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  return sensorHistory.filter(item => new Date(item.created_at) >= from && new Date(item.created_at) <= now);
}

// Main AQI Cards Section
const AirQualityAqiCards = ({ sensorData }) => {
  const [modalSensorKey, setModalSensorKey] = useState(null);
  const [modalFilterPeriod, setModalFilterPeriod] = useState("24h");

  // Latest values for each AQI key
  const latestValues = useMemo(() => {
    const result = {};
    AQI_SENSORS.forEach(({ key }) => {
      // Find the latest entry for each AQI
      const found = sensorData
        .filter(item => item.sensor_key === key)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
      result[key] = found ? parseFloat(found.sensor_value) : null;
    });
    return result;
  }, [sensorData]);

  // For detail modal: filter data for this AQI key
  const getSensorHistory = (key) => {
    return sensorData
      .filter((item) => item.sensor_key === key)
      .map((item) => ({
        value: parseFloat(item.sensor_value),
        created_at: item.created_at,
      }))
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  };

  // Export functions for Excel & PDF
  const exportToExcel = (key, filteredData) => {
    const wsData = [
      ["#", "Value", "Date/Time"],
      ...filteredData.map((item, idx) => [
        idx + 1,
        item.value,
        item.created_at,
      ]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `${key}_AQI_Data`);
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const label = AQI_SENSORS.find(s => s.key === key)?.label || key;
    const filename = `${label}_AQI_Data.xlsx`;
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    if (window.navigator && window.navigator.msSaveOrOpenBlob) {
      window.navigator.msSaveOrOpenBlob(blob, filename);
    } else {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }, 0);
    }
  };

  const exportToPDF = (key, filteredData) => {
    const doc = new jsPDF();
    const label = AQI_SENSORS.find(s => s.key === key)?.label || key;
    doc.text(`${label} AQI Data`, 14, 16);
    doc.autoTable({
      startY: 20,
      head: [["#", "Value", "Date/Time"]],
      body: filteredData.map((item, idx) => [
        idx + 1,
        item.value,
        item.created_at,
      ]),
      theme: "grid",
      styles: { fontSize: 9 },
      headStyles: { fillColor: [45, 58, 140] },
    });
    doc.save(`${label}_AQI_Data.pdf`);
  };

  // Modal content with filter and export
  const ModalContent = () => {
    if (!modalSensorKey) return null;
    const label = AQI_SENSORS.find(s => s.key === modalSensorKey)?.label || modalSensorKey;
    const allHistory = getSensorHistory(modalSensorKey);
    const filteredData = filterSensorData(allHistory, modalFilterPeriod);

    return (
      <>
        <div className="d-flex flex-wrap align-items-center justify-content-between mb-2 gap-2">
          <div className="d-flex align-items-center gap-2">
            <FaFilter color="#2d3a8c" />
            <Form.Select size="sm" style={{ maxWidth: 180 }}
              value={modalFilterPeriod}
              onChange={e => setModalFilterPeriod(e.target.value)}
            >
              {filterPeriods.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </Form.Select>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <Button
              variant="success"
              size="sm"
              onClick={() => exportToExcel(modalSensorKey, filteredData)}
              style={{ minWidth: 90 }}
            >
              <FaFileExcel className="mb-1 me-1" />
              Export Excel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => exportToPDF(modalSensorKey, filteredData)}
              style={{ minWidth: 90 }}
            >
              <FaFilePdf className="mb-1 me-1" />
              Export PDF
            </Button>
          </div>
        </div>
        <h6 className="mb-3 mt-2">Trend Chart</h6>
        <div style={{ width: "100%", minHeight: 220 }}>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={filteredData}>
              <CartesianGrid stroke="#e0e7ff" strokeDasharray="4 4" />
              <XAxis dataKey="created_at" tickFormatter={v => v && v.split("T")[0]} />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="value"
                stroke={AQI_SENSORS.find(s => s.key === modalSensorKey)?.color || "#2d3a8c"}
                strokeWidth={3}
                dot={{ r: 5, fill: "#fff", stroke: "#888", strokeWidth: 2 }}
                activeDot={{ r: 7, fill: "#ffde33", stroke: "#2d3a8c", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <h6 className="mt-4 mb-2">Raw Data</h6>
        <div style={{ maxHeight: 200, overflowY: 'auto' }}>
          <Table size="sm" striped bordered responsive>
            <thead className="table-primary">
              <tr>
                <th>#</th>
                <th>Value</th>
                <th>Date/Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr><td colSpan={3} className="text-center text-muted">No data for selected filter.</td></tr>
              ) : (
                filteredData.map((row, idx) => (
                  <tr key={row.created_at + idx}>
                    <td>{idx + 1}</td>
                    <td>{row.value}</td>
                    <td>{row.created_at}</td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      </>
    );
  };

  return (
    <>
      {/* Section Title */}
      <div className="mb-3">
        <h3 style={{
          fontWeight: 700,
          color: "#2d3a8c",
          letterSpacing: "0.5px",
          textAlign: "center",
          marginBottom: "1.5rem"
        }}>
          Air Quality Breakdown by Pollutant
        </h3>
      </div>
      <Row xs={1} sm={2} md={3} className="g-4 mb-4">
        {AQI_SENSORS.map(({ key, label, icon, color }) => (
          <Col key={key}>
            <Card className="shadow h-100 border-0"
              style={{
                borderRadius: "1.2rem",
                background: "linear-gradient(120deg, #f8fafc 80%, #f4f5ff 100%)",
                boxShadow: "0 6px 24px #e0e7ffbb",
                transition: "transform 0.2s",
                cursor: "pointer",
              }}
              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.03)"}
              onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
            >
              <Card.Body className="d-flex flex-column justify-content-between align-items-center">
                <div className="mb-2">{icon}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color }}>{label}</div>
                <AQIGauge value={latestValues[key]} color={color} />
                <div className="fw-bold" style={{ color: getAQIColor(latestValues[key]), fontSize: 18 }}>
                  {getAQILabel(latestValues[key])}
                </div>
                <Button
                  variant="outline-primary"
                  className="mt-3"
                  style={{
                    borderRadius: '18px',
                    padding: '4px 18px',
                    fontWeight: 500,
                    letterSpacing: '0.5px',
                    boxShadow: "0 2px 8px #e0e7ff44"
                  }}
                  onClick={() => {
                    setModalSensorKey(key);
                    setModalFilterPeriod("24h");
                  }}
                >
                  <FaTachometerAlt className="mb-1 me-1" />
                  View Details
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* --- Details Modal --- */}
      <Modal
        show={!!modalSensorKey}
        onHide={() => setModalSensorKey(null)}
        size="lg"
        centered
        scrollable
        contentClassName="p-0"
      >
        <Modal.Header closeButton className="py-2">
          <Modal.Title style={{ fontSize: "1.1rem" }}>
            {AQI_SENSORS.find(s => s.key === modalSensorKey)?.label} AQI Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ background: "linear-gradient(135deg, #f8fafc 60%, #e0e7ff 100%)", padding: 0 }}>
          <div className="p-2 p-sm-3">
            <ModalContent />
          </div>
        </Modal.Body>
      </Modal>
      {/* Responsive tweaks */}
      <style>{`
        @media (max-width: 600px) {
          .modal-lg {
            max-width: 99vw;
            margin: 0;
          }
        }
      `}</style>
    </>
  );
};

export default AirQualityAqiCards;