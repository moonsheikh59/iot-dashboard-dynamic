import React, { useEffect, useState, useMemo } from "react";
import { Card, Container, Row, Col, Spinner, Alert, Button, Table, Form } from "react-bootstrap";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  Cell
} from "recharts";
import {
  FaWind,
  FaSmog,
  FaCloudSun,
  FaCloud,
  FaCloudShowersHeavy,
  FaBiohazard,
  FaTachometerAlt,
  FaChartBar,
  FaTable,
  FaFileExcel,
  FaFilePdf
} from "react-icons/fa";
import API_BASE_URL from "../../apiConfig";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import AirQualityAqiCards from "../../components/AQI/AirQualityAqiCards";
import DeviceSelector from "../../components/Devices/DeviceSelector";

// AQI keys to compare
const AQI_KEYS = [
  "AQI_PM2.5",
  "AQI_PM10",
  "Sensor4_AQI_SO2",
  "Sensor3_AQI_CO",
  "Sensor2_AQI_NO2",
  "Sensor1_AQI_O3"
];

// Helper functions and constants
const getAQIColor = (aqi) => {
  if (aqi <= 50) return "#009966";
  if (aqi <= 100) return "#ffde33";
  if (aqi <= 150) return "#ff9933";
  if (aqi <= 200) return "#cc0033";
  if (aqi <= 300) return "#660099";
  return "#7e0023";
};

const formatTime = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const mins = minutes < 10 ? `0${minutes}` : minutes;
  return `${hours}:${mins} ${ampm}`;
};

const AQIGauge = ({ value }) => {
  const strokeColor = getAQIColor(value);
  const percent = (value / 500) * 180;
  const radius = 80;
  const circumference = Math.PI * radius;
  const offset = circumference - (percent / 180) * circumference;

  return (
    <div className="text-center position-relative" style={{ minHeight: 140 }}>
      <svg width="200" height="120">
        <circle
          cx="100"
          cy="100"
          r={radius}
          stroke="#eee"
          strokeWidth="20"
          fill="none"
          strokeDasharray={`${circumference}`}
          strokeDashoffset="0"
        />
        <circle
          cx="100"
          cy="100"
          r={radius}
          stroke={strokeColor}
          strokeWidth="20"
          fill="none"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={offset}
          transform="rotate(-90 100 100)"
        />
        <g>
          <foreignObject x="81" y="55" width="38" height="38">
            <FaTachometerAlt size={38} color={strokeColor} />
          </foreignObject>
        </g>
        <text x="100" y="100" textAnchor="middle" dy="10" fontSize="24" fontWeight="bold">
          {value}
        </text>
      </svg>
    </div>
  );
};

const pollutantIcons = {
  "PM2.5": <FaSmog color="#8884d8" size={24} />,
  "PM10": <FaCloudShowersHeavy color="#82ca9d" size={24} />,
  "Sensor1_Temperature": <FaCloudSun color="#ffb300" size={24} />,
  "Sensor1_Concentration": <FaCloud color="#00bcd4" size={24} />,
};

const pollutantColors = {
  "PM2.5": "#8884d8",
  "PM10": "#82ca9d",
  "Sensor1_Temperature": "#ffb300",
  "Sensor1_Concentration": "#00bcd4",
};

const filterPeriods = [
  { label: "Last 7 Days", value: "7d" },
  { label: "Last 30 Days", value: "30d" },
  { label: "This Year", value: "1y" },
  { label: "Custom", value: "custom" },
];

const pollutantOptions = [
  { label: "All", value: "" },
  { label: "PM2.5", value: "PM2.5" },
  { label: "PM10", value: "PM10" },
  { label: "Sensor1_Temperature", value: "Sensor1_Temperature" },
  { label: "Sensor1_Concentration", value: "Sensor1_Concentration" },
];

const aqiFilterOptions = [
  { label: "Last 12 Hours", value: "12h" },
  { label: "Last 24 Hours", value: "24h" },
  { label: "Last 7 Days", value: "7d" },
  { label: "Custom", value: "custom" },
];

const pollutantChartTimeOptions = [
  { label: "Last 12 Hours", value: "12h" },
  { label: "Last 24 Hours", value: "24h" },
  { label: "Last 7 Days", value: "7d" },
  { label: "Custom", value: "custom" },
];

const AirQuality = () => {
  // Device dropdown state
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState(15); // default to 15
  const [deviceLoading, setDeviceLoading] = useState(true);

  // AQI dashboard state
  const [aqiData, setAqiData] = useState([]);
  const [pollutantData, setPollutantData] = useState([]);
  const [latestAQI, setLatestAQI] = useState(0);
  const [latestAQISource, setLatestAQISource] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [showTable, setShowTable] = useState(false);

  const [rawSensorData, setRawSensorData] = useState([]);
  const [filteredSensorData, setFilteredSensorData] = useState([]);
  const [period, setPeriod] = useState("7d");
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d;
  });
  const [endDate, setEndDate] = useState(() => new Date());
  const [pollutantFilter, setPollutantFilter] = useState("");

  const [aqiTrendFilter, setAqiTrendFilter] = useState("24h");
  const [customAqiStart, setCustomAqiStart] = useState(
    () => new Date(Date.now() - 24 * 60 * 60 * 1000)
  );
  const [customAqiEnd, setCustomAqiEnd] = useState(() => new Date());

  const [pollutantChartTime, setPollutantChartTime] = useState("24h");
  const [pollutantChartCustomStart, setPollutantChartCustomStart] = useState(() => new Date(Date.now() - 24 * 60 * 60 * 1000));
  const [pollutantChartCustomEnd, setPollutantChartCustomEnd] = useState(() => new Date());
  const [pollutantChartType, setPollutantChartType] = useState("");

  // 1. Load devices for dropdown
  useEffect(() => {
    const fetchDevices = async () => {
      setDeviceLoading(true);
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`${API_BASE_URL}/aqi/devices`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });
        const data = await response.json();
        const devicesList = data.devices || [];
        setDevices(devicesList);

        // Default selection logic
        if (devicesList.length > 0) {
          // If device 15 exists, select it, else select first device
          const id15 = devicesList.find((d) => d.id === 15);
          setSelectedDeviceId(id15 ? 15 : devicesList[0].id);
        }
      } catch (err) {
        setErrorMsg("Failed to load devices list.");
        setDevices([]);
      }
      setDeviceLoading(false);
    };
    fetchDevices();
  }, []);

  // 2. Fetch sensor data for selected device
  useEffect(() => {
    if (!selectedDeviceId) return;
    const fetchAQIData = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`${API_BASE_URL}/sensor-data/${selectedDeviceId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });
        const data = await response.json();

        setRawSensorData(data);

        data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        const groups = [];
        for (let i = 0; i < data.length; i += 16) {
          groups.push(data.slice(i, i + 16));
        }

        // AQI Trend (all groups)
        const aqiTrend = [];
        groups.forEach((group) => {
          let time = "";
          let groupAqiVals = {};
          group.forEach((item) => {
            if (!time && item.created_at) time = item.created_at;
            if (AQI_KEYS.includes(item.sensor_key)) {
              groupAqiVals[item.sensor_key] = parseFloat(item.sensor_value);
            }
          });
          const aqi = Math.max(...AQI_KEYS.map((k) => groupAqiVals[k] || 0));
          aqiTrend.push({ time, aqi });
        });

        // For gauge and pollutants (latest group)
        let latestGroup = groups[0] || [];
        let aqiValues = {};
        const pollutants = [];
        latestGroup.forEach((item) => {
          if (AQI_KEYS.includes(item.sensor_key)) {
            aqiValues[item.sensor_key] = parseFloat(item.sensor_value);
          }
          if (
            ["PM2.5", "PM10", "Sensor1_Temperature", "Sensor1_Concentration"].includes(item.sensor_key)
          ) {
            pollutants.push({
              pollutant: item.sensor_key,
              value: parseFloat(item.sensor_value),
              icon: pollutantIcons[item.sensor_key] || null,
            });
          }
        });
        const maxAQIKey = Object.keys(aqiValues).reduce(
          (maxKey, key) =>
            aqiValues[key] > (aqiValues[maxKey] ?? -Infinity) ? key : maxKey,
          AQI_KEYS[0]
        );
        const latestAQIValue = aqiValues[maxAQIKey] || 0;
        const latestSource = maxAQIKey;

        setAqiData(aqiTrend);
        setPollutantData(pollutants);
        setLatestAQI(latestAQIValue);
        setLatestAQISource(latestSource);
      } catch (err) {
        setErrorMsg("Failed to load AQI data.");
        setAqiData([]);
        setPollutantData([]);
        setLatestAQI(0);
        setLatestAQISource("");
        setRawSensorData([]);
      }
      setLoading(false);
    };

    fetchAQIData();
  }, [selectedDeviceId]);

  // Filtering logic for table and export
  useEffect(() => {
    let filtered = rawSensorData;
    if (period !== "custom") {
      const now = new Date();
      let from;
      if (period === "7d") {
        from = new Date();
        from.setDate(now.getDate() - 7);
      } else if (period === "30d") {
        from = new Date();
        from.setDate(now.getDate() - 30);
      } else if (period === "1y") {
        from = new Date(now.getFullYear(), 0, 1);
      }
      filtered = filtered.filter(
        (item) =>
          new Date(item.created_at) >= from && new Date(item.created_at) <= now
      );
    } else if (startDate && endDate) {
      filtered = filtered.filter(
        (item) =>
          new Date(item.created_at) >= startDate &&
          new Date(item.created_at) <= endDate
      );
    }
    if (pollutantFilter) {
      filtered = filtered.filter((item) => item.sensor_key === pollutantFilter);
    }
    setFilteredSensorData(filtered);
  }, [rawSensorData, period, startDate, endDate, pollutantFilter]);

  // Excel export
  const exportToExcel = () => {
    const wsData = [
      ["Sensor Key", "Value", "Created At"],
      ...filteredSensorData.map((item) => [
        item.sensor_key,
        item.sensor_value,
        item.created_at,
      ]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "AQI Data");
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([wbout], { type: "application/octet-stream" }), "aqi_data.xlsx");
  };

  // PDF export
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("AQI Sensor Data", 14, 16);
    doc.autoTable({
      startY: 20,
      head: [["Sensor Key", "Value", "Created At"]],
      body: filteredSensorData.map((item) => [
        item.sensor_key,
        item.sensor_value,
        item.created_at,
      ]),
      theme: "grid",
      styles: { fontSize: 9 },
      headStyles: { fillColor: [45, 58, 140] },
    });
    doc.save("aqi_data.pdf");
  };

  // AQI Trend: filter logic for chart
  const filteredAqiData = useMemo(() => {
    if (!aqiData || !aqiData.length) return [];
    const now = new Date();
    let from;
    if (aqiTrendFilter === "12h") {
      from = new Date(now.getTime() - 12 * 60 * 60 * 1000);
    } else if (aqiTrendFilter === "24h") {
      from = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    } else if (aqiTrendFilter === "7d") {
      from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (aqiTrendFilter === "custom") {
      from = customAqiStart;
    }
    const to = aqiTrendFilter === "custom" ? customAqiEnd : now;
    return aqiData.filter(
      (item) =>
        new Date(item.time) >= from && new Date(item.time) <= to
    );
  }, [aqiData, aqiTrendFilter, customAqiStart, customAqiEnd]);

  // Pollutant Bar Chart: filter logic
  const filteredPollutantChartData = useMemo(() => {
    if (!rawSensorData || !rawSensorData.length) return [];
    const now = new Date();
    let from;
    if (pollutantChartTime === "12h") from = new Date(now.getTime() - 12 * 60 * 60 * 1000);
    else if (pollutantChartTime === "24h") from = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    else if (pollutantChartTime === "7d") from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    else if (pollutantChartTime === "custom") from = pollutantChartCustomStart;
    const to = pollutantChartTime === "custom" ? pollutantChartCustomEnd : now;

    const allowed = ["PM2.5", "PM10", "Sensor1_Temperature", "Sensor1_Concentration"];
    let filtered = rawSensorData.filter(
      item =>
        allowed.includes(item.sensor_key) &&
        new Date(item.created_at) >= from &&
        new Date(item.created_at) <= to
    );
    if (pollutantChartType) {
      filtered = filtered.filter(item => item.sensor_key === pollutantChartType);
    }
    const grouped = {};
    filtered.forEach(item => {
      if (!grouped[item.sensor_key]) grouped[item.sensor_key] = [];
      grouped[item.sensor_key].push(Number(item.sensor_value));
    });
    return Object.keys(grouped).map(pollutant => ({
      pollutant,
      avgValue: (grouped[pollutant].reduce((a, b) => a + b, 0) / grouped[pollutant].length).toFixed(2),
      count: grouped[pollutant].length,
      icon: pollutantIcons[pollutant] || null,
    }));
  }, [rawSensorData, pollutantChartTime, pollutantChartCustomStart, pollutantChartCustomEnd, pollutantChartType]);

  return (
    <Container fluid className="px-0 px-md-4">
      {/* Device picker */}
      <DeviceSelector
        deviceLoading={deviceLoading}
        devices={devices}
        selectedDeviceId={selectedDeviceId}
        setSelectedDeviceId={setSelectedDeviceId}
      />

      {/* Existing Dashboard UI */}
      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 30 }}>
          <Spinner animation="border" variant="primary" />
        </div>
      ) : errorMsg ? (
        <Alert variant="danger">{errorMsg}</Alert>
      ) : (
        <>
          {/* Dashboard Gauge and Legend */}
          <Row className="mb-4 g-0">
            <Col xs={12}>
              <Card
                className="text-center shadow"
                style={{
                  border: "none",
                  borderRadius: "1.5rem",
                  background: "linear-gradient(135deg, #e0e7ff 0%, #f8fafc 100%)",
                  padding: "2rem 1rem"
                }}
              >
                <Card.Body>
                  <Row className="align-items-center justify-content-center flex-column flex-md-row">
                    {/* AQI Gauge */}
                    <Col xs={12} md={7} className="mb-4 mb-md-0">
                      <div
                        style={{
                          background: "rgba(255,255,255,0.85)",
                          borderRadius: "2rem",
                          boxShadow: "0 8px 32px rgba(44,62,80,0.08)",
                          padding: "2rem 0"
                        }}
                      >
                        <Card.Title style={{ fontSize: 24, fontWeight: 700, color: "#2d3a8c" }}>
                          <FaTachometerAlt className="mb-1 me-2" color="#2d3a8c" size={24} />
                          Air Quality Index (AQI)
                        </Card.Title>
                        <AQIGauge value={latestAQI} />
                        <div className="mt-1" style={{ color: "#2d3a8c", fontWeight: 500, fontSize: 15 }}>
                          Main Pollutant: {
                            {
                              "AQI_PM2.5": "PM2.5",
                              "AQI_PM10": "PM10",
                              "Sensor4_AQI_SO2": "SO₂",
                              "Sensor3_AQI_CO": "CO",
                              "Sensor2_AQI_NO2": "NO₂",
                              "Sensor1_AQI_O3": "O₃"
                            }[latestAQISource] || latestAQISource
                          }
                        </div>
                        <div className="mt-2 fw-bold" style={{ color: getAQIColor(latestAQI), fontSize: 18 }}>
                          {latestAQI <= 50
                            ? "Good"
                            : latestAQI <= 100
                              ? "Moderate"
                              : latestAQI <= 150
                                ? "Unhealthy (SG)"
                                : latestAQI <= 200
                                  ? "Unhealthy"
                                  : latestAQI <= 300
                                    ? "Very Unhealthy"
                                    : "Hazardous"}
                        </div>
                      </div>
                    </Col>
                    {/* AQI Legend */}
                    <Col xs={12} md={5} className="mt-4 mt-md-0">
                      <div
                        className="d-flex flex-column align-items-start justify-content-center h-100"
                        style={{
                          background: "rgba(255,255,255,0.7)",
                          borderRadius: "1rem",
                          padding: "1.5rem 1rem",
                          minWidth: 220,
                          margin: "0 auto"
                        }}
                      >
                        <h6 className="fw-bold mb-3" style={{ color: "#2d3a8c", fontSize: 16 }}>AQI Legend</h6>
                        <div className="d-flex flex-column gap-2 w-100">
                          <div style={{ display: "flex", alignItems: "center" }}>
                            <FaTachometerAlt color="#009966" size={18} className="me-2" />
                            <span style={{ fontSize: 14 }}>Good (0–50)</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center" }}>
                            <FaTachometerAlt color="#ffde33" size={18} className="me-2" />
                            <span style={{ fontSize: 14 }}>Moderate (51–100)</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center" }}>
                            <FaTachometerAlt color="#ff9933" size={18} className="me-2" />
                            <span style={{ fontSize: 14 }}>Unhealthy for SG (101–150)</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center" }}>
                            <FaTachometerAlt color="#cc0033" size={18} className="me-2" />
                            <span style={{ fontSize: 14 }}>Unhealthy (151–200)</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center" }}>
                            <FaTachometerAlt color="#660099" size={18} className="me-2" />
                            <span style={{ fontSize: 14 }}>Very Unhealthy (201–300)</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center" }}>
                            <FaTachometerAlt color="#7e0023" size={18} className="me-2" />
                            <span style={{ fontSize: 14 }}>Hazardous (301+)</span>
                          </div>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* AQI Trend Chart */}
          <Row className="mb-4 g-0">
            <Col xs={12}>
              <Card className="shadow" style={{ borderRadius: "1.5rem" }}>
                <Card.Body>
                  <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-3">
                    <Card.Title style={{ fontWeight: 600, color: "#2d3a8c", marginBottom: 0 }}>
                      <FaChartBar className="mb-1 me-2" color="#2d3a8c" /> AQI Trend
                    </Card.Title>
                    <div className="d-flex flex-row flex-wrap gap-2 mt-2 mt-md-0">
                      {aqiFilterOptions.map((opt) => (
                        <Button
                          key={opt.value}
                          variant={aqiTrendFilter === opt.value ? "primary" : "outline-primary"}
                          size="sm"
                          onClick={() => setAqiTrendFilter(opt.value)}
                          style={{ minWidth: 90, fontSize: 13 }}
                        >
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                  {aqiTrendFilter === "custom" && (
                    <div className="d-flex flex-row gap-2 align-items-center mb-3 flex-wrap">
                      <span>From:</span>
                      <DatePicker
                        selected={customAqiStart}
                        onChange={setCustomAqiStart}
                        selectsStart
                        startDate={customAqiStart}
                        endDate={customAqiEnd}
                        className="form-control form-control-sm"
                        maxDate={customAqiEnd}
                        dateFormat="yyyy-MM-dd HH:mm"
                        showTimeSelect
                        timeFormat="HH:mm"
                      />
                      <span>To:</span>
                      <DatePicker
                        selected={customAqiEnd}
                        onChange={setCustomAqiEnd}
                        selectsEnd
                        startDate={customAqiStart}
                        endDate={customAqiEnd}
                        className="form-control form-control-sm"
                        minDate={customAqiStart}
                        maxDate={new Date()}
                        dateFormat="yyyy-MM-dd HH:mm"
                        showTimeSelect
                        timeFormat="HH:mm"
                      />
                    </div>
                  )}
                  <div style={{ width: "100%", minHeight: 240 }}>
                    <ResponsiveContainer width="100%" height={320}>
                      <LineChart data={filteredAqiData}>
                        <defs>
                          <linearGradient id="aqiLine" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8884d8" stopOpacity={0.8} />
                            <stop offset="100%" stopColor="#2d3a8c" stopOpacity={0.3} />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="time"
                          tickFormatter={(tick) => {
                            const d = new Date(tick);
                            if (aqiTrendFilter === "7d") {
                              return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:00`;
                            } else {
                              return `${d.getHours()}:${d.getMinutes().toString().padStart(2, "0")}`;
                            }
                          }}
                          minTickGap={20}
                        />
                        <YAxis />
                        <Tooltip
                          contentStyle={{ background: "rgba(255,255,255,0.97)", borderColor: "#2d3a8c" }}
                          labelFormatter={(label) => {
                            const d = new Date(label);
                            return d.toLocaleString();
                          }}
                        />
                        <CartesianGrid stroke="#e0e7ff" strokeDasharray="4 4" />
                        <Line
                          type="monotone"
                          dataKey="aqi"
                          stroke="url(#aqiLine)"
                          strokeWidth={3}
                          dot={{ r: 6, stroke: "#2d3a8c", strokeWidth: 2, fill: "#fff" }}
                          activeDot={{ r: 8, fill: "#ffde33", stroke: "#2d3a8c", strokeWidth: 3 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  {filteredAqiData.length === 0 && (
                    <div className="text-center text-muted mt-3">
                      No AQI data available for the selected period.
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <AirQualityAqiCards sensorData={rawSensorData} />

          {/* Pollutant Bar Chart */}
          <Row className="mb-4 g-0">
            <Col xs={12}>
              <Card className="shadow" style={{ borderRadius: "1.5rem" }}>
                <Card.Body>
                  <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-3">
                    <Card.Title style={{ fontWeight: 600, color: "#2d3a8c", marginBottom: 0 }}>
                      <FaCloudSun className="mb-1 me-2" color="#2d3a8c" /> Pollutant Concentrations
                    </Card.Title>
                    <div className="d-flex flex-row flex-wrap gap-2 mt-2 mt-md-0">
                      {pollutantChartTimeOptions.map(opt => (
                        <Button
                          key={opt.value}
                          variant={pollutantChartTime === opt.value ? "primary" : "outline-primary"}
                          size="sm"
                          onClick={() => setPollutantChartTime(opt.value)}
                          style={{ minWidth: 90, fontSize: 13 }}
                        >
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="d-flex gap-2 align-items-center mb-2 flex-wrap">
                    <Form.Label className="mb-0">Pollutant:</Form.Label>
                    <Form.Select
                      style={{ maxWidth: 200 }}
                      value={pollutantChartType}
                      size="sm"
                      onChange={e => setPollutantChartType(e.target.value)}
                    >
                      <option value="">All</option>
                      <option value="PM2.5">PM2.5</option>
                      <option value="PM10">PM10</option>
                      <option value="Sensor1_Temperature">Temperature</option>
                      <option value="Sensor1_Concentration">Concentration</option>
                    </Form.Select>
                    {pollutantChartTime === "custom" && (
                      <>
                        <span>From:</span>
                        <DatePicker
                          selected={pollutantChartCustomStart}
                          onChange={setPollutantChartCustomStart}
                          selectsStart
                          startDate={pollutantChartCustomStart}
                          endDate={pollutantChartCustomEnd}
                          className="form-control form-control-sm"
                          maxDate={pollutantChartCustomEnd}
                          dateFormat="yyyy-MM-dd HH:mm"
                          showTimeSelect
                          timeFormat="HH:mm"
                        />
                        <span>To:</span>
                        <DatePicker
                          selected={pollutantChartCustomEnd}
                          onChange={setPollutantChartCustomEnd}
                          selectsEnd
                          startDate={pollutantChartCustomStart}
                          endDate={pollutantChartCustomEnd}
                          className="form-control form-control-sm"
                          minDate={pollutantChartCustomStart}
                          maxDate={new Date()}
                          dateFormat="yyyy-MM-dd HH:mm"
                          showTimeSelect
                          timeFormat="HH:mm"
                        />
                      </>
                    )}
                  </div>
                  <div style={{ width: "100%", minHeight: 220 }}>
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart data={filteredPollutantChartData}>
                        <defs>
                          <linearGradient id="pollutantBar" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.9} />
                            <stop offset="95%" stopColor="#8884d8" stopOpacity={0.7} />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="pollutant"
                          label={{ value: "Pollutant", position: "insideBottom", dy: 10, fontWeight: 600 }}
                          tick={{ fontWeight: 500, fontSize: 15 }}
                        />
                        <YAxis
                          label={{
                            value: "Average Value",
                            angle: -90,
                            position: "insideLeft",
                            dx: -5,
                            fontWeight: 600,
                            fontSize: 15
                          }}
                          tick={{ fontSize: 14 }}
                          allowDecimals={true}
                          domain={['auto', 'auto']}
                        />
                        <Tooltip
                          formatter={(value, name) => [`${value}`, name === "avgValue" ? "Avg Value" : name]}
                          labelFormatter={name => `Pollutant: ${name}`}
                        />
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <Bar
                          dataKey="avgValue"
                          fill="url(#pollutantBar)"
                          radius={[8, 8, 0, 0]}
                          barSize={60}
                          label={{
                            position: "top",
                            fontWeight: 600,
                            fill: "#2d3a8c",
                            fontSize: 15
                          }}
                        >
                          {filteredPollutantChartData.map((entry, idx) => (
                            <Cell key={entry.pollutant} fill={pollutantColors[entry.pollutant] || "#8884d8"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="d-flex flex-wrap justify-content-center gap-4 mt-4">
                    {filteredPollutantChartData.map(item => (
                      <div key={item.pollutant} className="d-flex flex-column align-items-center">
                        {item.icon}
                        <span className="fw-bold mt-1">{item.pollutant}</span>
                        <span style={{ fontSize: 14, color: "#888" }}>Avg: {item.avgValue}</span>
                        <span style={{ fontSize: 13, color: "#bbb" }}>N={item.count}</span>
                      </div>
                    ))}
                  </div>
                  {filteredPollutantChartData.length === 0 && (
                    <div className="text-center text-muted mt-3">
                      No pollutant data available for the selected period.
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Table/Export Section */}
          <Row className="mb-4 g-0">
            <Col xs={12}>
              <Button
                variant={showTable ? "secondary" : "primary"}
                className="mb-3"
                onClick={() => setShowTable((prev) => !prev)}
              >
                <FaTable className="mb-1 me-1" />
                {showTable ? "Hide Table" : "Show AQI Data Table"}
              </Button>
              {showTable && (
                <Card className="shadow" style={{ borderRadius: "1rem" }}>
                  <Card.Body>
                    <Row className="align-items-end mb-3">
                      <Col xs={12} md={3} className="mb-2 mb-md-0">
                        <Form.Label>Period</Form.Label>
                        <Form.Select
                          value={period}
                          onChange={(e) => setPeriod(e.target.value)}
                          size="sm"
                        >
                          {filterPeriods.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </Form.Select>
                      </Col>
                      {period === "custom" && (
                        <>
                          <Col xs={6} md={2} className="mb-2 mb-md-0">
                            <Form.Label>From</Form.Label>
                            <DatePicker
                              selected={startDate}
                              onChange={setStartDate}
                              selectsStart
                              startDate={startDate}
                              endDate={endDate}
                              className="form-control form-control-sm"
                              dateFormat="yyyy-MM-dd"
                            />
                          </Col>
                          <Col xs={6} md={2} className="mb-2 mb-md-0">
                            <Form.Label>To</Form.Label>
                            <DatePicker
                              selected={endDate}
                              onChange={setEndDate}
                              selectsEnd
                              startDate={startDate}
                              endDate={endDate}
                              className="form-control form-control-sm"
                              dateFormat="yyyy-MM-dd"
                            />
                          </Col>
                        </>
                      )}
                      <Col xs={12} md={2} className="mb-2 mb-md-0">
                        <Form.Label>Pollutant</Form.Label>
                        <Form.Select
                          value={pollutantFilter}
                          onChange={(e) => setPollutantFilter(e.target.value)}
                          size="sm"
                        >
                          {pollutantOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </Form.Select>
                      </Col>
                      <Col xs={12} md={3} className="d-flex gap-2 justify-content-end mt-2 mt-md-0">
                        <Button
                          variant="success"
                          size="sm"
                          style={{ minWidth: 90 }}
                          onClick={exportToExcel}
                        >
                          <FaFileExcel className="mb-1 me-1" />
                          Export
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          style={{ minWidth: 90 }}
                          onClick={exportToPDF}
                        >
                          <FaFilePdf className="mb-1 me-1" />
                          PDF
                        </Button>
                      </Col>
                    </Row>
                    <div style={{ maxWidth: "100vw", overflowX: "auto" }}>
                      <Table striped bordered hover responsive>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Sensor Key</th>
                            <th>Value</th>
                            <th>Created At</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredSensorData.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="text-center">
                                No data found for selected filter.
                              </td>
                            </tr>
                          ) : (
                            filteredSensorData.map((item, idx) => (
                              <tr key={item.id || `${item.sensor_key}_${item.created_at}_${idx}`}>
                                <td>{idx + 1}</td>
                                <td>{item.sensor_key}</td>
                                <td>{item.sensor_value}</td>
                                <td>{item.created_at}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </Table>
                    </div>
                  </Card.Body>
                </Card>
              )}
            </Col>
          </Row>
        </>
      )}
      {/* Responsive tweaks */}
      <style>{`
        @media (max-width: 600px) {
          .recharts-responsive-container {
            min-width: 99vw !important;
          }
          .table-responsive {
            min-width: 99vw;
          }
        }
      `}</style>
    </Container>
  );
};

export default AirQuality;