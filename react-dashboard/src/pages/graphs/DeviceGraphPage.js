import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import API_BASE_URL from "../../apiConfig";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Button, Card, Dropdown, Menu, message } from "antd";
import { DownOutlined } from "@ant-design/icons";

const COLORS = [
  "#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#00c49f", "#ff6384", "#36a2eb",
];

const DeviceGraphPage = () => {
  const { deviceId } = useParams();
  const navigate = useNavigate();
  const [chartData, setChartData] = useState([]);
  const [sensorKeys, setSensorKeys] = useState([]);
  const [chartType, setChartType] = useState("line");

  useEffect(() => {
    fetchSensorData();
  }, [deviceId]);

  const fetchSensorData = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_BASE_URL}/sensor-data/${deviceId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const rawData = response.data;

      const grouped = {};
      const keysSet = new Set();

      rawData.forEach(item => {
        const time = new Date(item.created_at).toLocaleTimeString();
        if (!grouped[time]) grouped[time] = { created_at: time };
        grouped[time][item.sensor_key] = parseFloat(item.sensor_value);
        keysSet.add(item.sensor_key);
      });

      const formatted = Object.values(grouped);
      setChartData(formatted);
      setSensorKeys(Array.from(keysSet));
    } catch (error) {
      console.error(error);
      message.error("Failed to load sensor data for graph.");
    }
  };

  const chartOptions = [
    { key: "line", label: "Line Chart" },
    { key: "bar", label: "Bar Chart" },
    { key: "area", label: "Area Chart" },
    { key: "table", label: "Raw Data Table" },
  ];

  const menu = (
    <Menu
      onClick={({ key }) => setChartType(key)}
      items={chartOptions.map(opt => ({ key: opt.key, label: opt.label }))}
    />
  );

  const renderChart = () => {
    switch (chartType) {
      case "bar":
        return (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="created_at" />
            <YAxis />
            <Tooltip />
            <Legend />
            {sensorKeys.map((key, index) => (
              <Bar key={key} dataKey={key} fill={COLORS[index % COLORS.length]} />
            ))}
          </BarChart>
        );
      case "area":
        return (
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="created_at" />
            <YAxis />
            <Tooltip />
            <Legend />
            {sensorKeys.map((key, index) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                stroke={COLORS[index % COLORS.length]}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </AreaChart>
        );
      case "table":
        return (
          <div style={{ maxHeight: "300px", overflowY: "auto" }}>
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Time</th>
                  {sensorKeys.map(key => (
                    <th key={key}>{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chartData.map((entry, index) => (
                  <tr key={index}>
                    <td>{entry.created_at}</td>
                    {sensorKeys.map(key => (
                      <td key={key}>{entry[key] ?? "-"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "line":
      default:
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="created_at" />
            <YAxis />
            <Tooltip />
            <Legend />
            {sensorKeys.map((key, index) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={COLORS[index % COLORS.length]}
                dot={false}
              />
            ))}
          </LineChart>
        );
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <Card
        title={`Device Graph (ID: ${deviceId})`}
        extra={
          <div style={{ display: "flex", gap: "10px" }}>
            <Button onClick={() => navigate("/devices/show")}>Back</Button>
            <Dropdown overlay={menu}>
              <Button>
                Select Chart <DownOutlined />
              </Button>
            </Dropdown>
          </div>
        }
      >
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            {renderChart()}
          </ResponsiveContainer>
        ) : (
          <p>No data available for this device.</p>
        )}
      </Card>
    </div>
  );
};

export default DeviceGraphPage;
