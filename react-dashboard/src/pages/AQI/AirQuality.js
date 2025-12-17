import React, { useEffect, useState, useMemo } from "react";
import { Card, Container, Row, Col, Spinner, Alert, Button, Table, Form, Pagination } from "react-bootstrap";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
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
import axios from "axios";
import { format } from "date-fns-tz"; // install with: npm install date-fns-tz

// Helper to format date in Asia/Karachi ISO8601 with offset
function toKarachiIsoString(date) {
  // "yyyy-MM-dd'T'HH:mm:ssXXX" gives ISO with offset, e.g. "2025-07-31T10:00:00+05:00"
  return format(date, "yyyy-MM-dd'T'HH:mm:ssXXX", { timeZone: "Asia/Karachi" });
}


// Updated utility: Generate time slots based on filter requirements
function generateTimeSlots(filter, startDate, endDate) {
  const slots = [];
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (filter === "24h" || filter === "12h") {
    // For 24h/12h views, generate 5-minute slots to show all possible data points
    let current = new Date(start);
    current.setSeconds(0, 0); // Round to nearest minute
    current.setMinutes(Math.floor(current.getMinutes() / 5) * 5); // Round to nearest 5-minute interval

    while (current <= end) {
      slots.push(new Date(current));
      current.setMinutes(current.getMinutes() + 5); // Add 5 minutes
    }
  } else if (filter === "7d") {
    // For 7 days, generate hourly slots
    let current = new Date(start);
    current.setMinutes(0, 0, 0);
    while (current <= end) {
      slots.push(new Date(current));
      current.setHours(current.getHours() + 1);
    }
  }
  return slots;
}

// Updated utility: Handle data merging differently for different filters
function mergeTrendDataIntoSlots(slots, apiData, filter) {
  if (filter === "7d") {
    // For 7 days, average all data points within each hour slot
    return slots.map(slot => {
      const slotStart = new Date(slot);
      const slotEnd = new Date(slotStart);
      slotEnd.setMinutes(59, 59, 999);
      // Find all API data points within this hour
      const pointsInHour = apiData.filter(item => {
        const t = new Date(item.time);
        return t >= slotStart && t <= slotEnd;
      });
      let avgAqi = null;
      if (pointsInHour.length > 0) {
        avgAqi = pointsInHour.reduce((sum, p) => sum + (p.aqi || 0), 0) / pointsInHour.length;
        avgAqi = Math.round(avgAqi); // Optional: round to integer
      }
      return {
        time: slotStart.toISOString(),
        aqi: avgAqi
      };
    });
  }
  // For 12h/24h/custom: just return API data as-is, no slotting/merging
  return apiData.map(item => ({
    time: item.time,
    aqi: item.aqi,
  }));
}

const formatXAxisTick = (tick, aqiTrendFilter) => {
  const date = new Date(tick);

  if (aqiTrendFilter === "24h" || aqiTrendFilter === "12h") {
    // Only show hour, AM/PM, e.g. '11 AM'
    const hours = date.getHours();
    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    return `${displayHours} ${ampm}`;
  } else if (aqiTrendFilter === "7d") {
    // Show label only for first hour of each day (midnight), otherwise blank
    if (date.getHours() === 0) {
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const dayName = dayNames[date.getDay()];
      const dayOfMonth = date.getDate();
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthName = monthNames[date.getMonth()];
      return `${dayName}\n${monthName} ${dayOfMonth}`;
    } else {
      return "";
    }
  } else if (aqiTrendFilter === "custom") {
    // Show date + hour:minute for custom
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthName = monthNames[date.getMonth()];
    const day = date.getDate();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    if (minutes === 0) {
      return `${monthName} ${day}\n${hours}:00`;
    } else {
      return "";
    }
  } else {
    return date.toLocaleDateString();
  }
};
// AQI keys to compare
const AQI_KEYS = [
  "AQI_PM2.5",
  "AQI_PM10",
  "Sensor4_AQI_SO2",
  "Sensor3_AQI_CO",
  "Sensor2_AQI_NO2",
  "Sensor1_AQI_O3"
];

const getAQIColor = (aqi) => {
  if (aqi <= 50) return "#009966";
  if (aqi <= 100) return "#ffde33";
  if (aqi <= 150) return "#ff9933";
  if (aqi <= 200) return "#cc0033";
  if (aqi <= 300) return "#660099";
  return "#7e0023";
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

const PAGE_SIZE = 20; // Number of rows per page

const AirQuality = () => {
  // Device dropdown state
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState(15); // default to 15
  const [deviceLoading, setDeviceLoading] = useState(true);

  // AQI dashboard state (NEW API DATA)
  const [aqiTrend, setAqiTrend] = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [latestAQI, setLatestAQI] = useState(0);
  const [latestAQILabel, setLatestAQILabel] = useState("");
  const [latestAQISource, setLatestAQISource] = useState("");
  const [latestAQIDate, setLatestAQIDate] = useState("");
  const [latestAQITime, setLatestAQITime] = useState("");
  const [latestAQIReadableDate, setLatestAQIReadableDate] = useState("");
  const [pollutantAverages, setPollutantAverages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [showTable, setShowTable] = useState(false);

  // Table state
  const [tableData, setTableData] = useState([]);
  const [tableTotal, setTableTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // Filters for table
  const [period, setPeriod] = useState("7d");
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d;
  });
  const [endDate, setEndDate] = useState(() => new Date());
  const [pollutantFilter, setPollutantFilter] = useState("");

  // AQI Trend filters (for display only, API always returns all data)
  const [aqiTrendFilter, setAqiTrendFilter] = useState("24h");
  const [customAqiStart, setCustomAqiStart] = useState(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const [customAqiEnd, setCustomAqiEnd] = useState(new Date());

  const [filteredAqiDatatrend, setFilteredAqiDatatrend] = useState([]);
  const [trendloading, setTrendloading] = useState(false);
  const [trenderror, setTrenderror] = useState(null);

  // Pollutant chart filter (for display only)
  const [pollutantChartTime, setPollutantChartTime] = useState("24h");
  const [pollutantChartCustomStart, setPollutantChartCustomStart] = useState(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const [pollutantChartCustomEnd, setPollutantChartCustomEnd] = useState(new Date());
  const [pollutantChartType, setPollutantChartType] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // 1. Load devices for dropdown (unchanged)
  useEffect(() => {
    const fetchDevices = async () => {
      setDeviceLoading(true);
      try {
        const token = localStorage.getItem("token");
        setIsLoggedIn(!!token);
         if (!token) { // Optional: Skip fetching devices if not logged in
          setDeviceLoading(false);
          setDevices([]); // Clear devices if not logged in
          setSelectedDeviceId(null); // Clear selected device
          return;
        }
        const response = await fetch(`${API_BASE_URL}/aqi/devices`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });
        const data = await response.json();
        const devicesList = data.devices || [];
        setDevices(devicesList);

        if (devicesList.length > 0) {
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

  // 2. Fetch AQI Main Value (with polling)
  useEffect(() => {
    if (!selectedDeviceId) return;
    setLoading(true);
    setErrorMsg("");

    const fetchLatestAQI = () => {
      axios
        .get(`${API_BASE_URL}/latest/${selectedDeviceId}`)
        .then((res) => {
          setLatestAQI(res.data.aqi || 0);
          setLatestAQILabel(res.data.aqi_label || "");
          setLatestAQISource(res.data.main_pollutant || "");
          setLatestAQIDate(res.data.date || "");
          setLatestAQITime(res.data.time || "");
          setLatestAQIReadableDate(res.data.readable_date || "");
        })
        .catch((err) => {
          if (err.response && err.response.status === 404) {
            setErrorMsg("No AQI data found for this device.");
          } else {
            setErrorMsg("Failed to fetch AQI data.");
          }
          setLatestAQI(0);
          setLatestAQILabel("");
          setLatestAQISource("");
          setLatestAQIDate("");
          setLatestAQITime("");
          setLatestAQIReadableDate("");
        })
        .finally(() => setLoading(false));
    };

    fetchLatestAQI();

    const interval = setInterval(fetchLatestAQI, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [selectedDeviceId]);

  // 3. Fetch AQI Trend (with polling)
  // useEffect(() => {
  //   if (!selectedDeviceId) return;

  //   const fetchTrendData = async () => {
  //     setTrendloading(true);
  //     setTrenderror(null);
  //     try {
  //       const response = await axios.get(`${API_BASE_URL}/trend-all/${selectedDeviceId}`, {
  //         params: {
  //           range: aqiTrendFilter,
  //           start: customAqiStart,
  //           end: customAqiEnd,
  //         }
  //       });
  //       setFilteredAqiDatatrend(response.data);
  //     } catch (err) {
  //       console.error(err);
  //       if (err.response && err.response.status === 404) {
  //         setFilteredAqiDatatrend([]);
  //       } else {
  //         setTrenderror("Failed to fetch AQI trend data.");
  //       }
  //     } finally {
  //       setTrendloading(false);
  //     }
  //   };

  //   fetchTrendData();

  //   const interval = setInterval(fetchTrendData, 5 * 60 * 1000);
  //   return () => clearInterval(interval);
  // }, [selectedDeviceId, aqiTrendFilter, customAqiStart, customAqiEnd]);


  useEffect(() => {
    if (!selectedDeviceId) return;

    const fetchTrendData = async () => {
      setTrendloading(true);
      setTrenderror(null);

      try {
        let params = {};
        const now = new Date();
        let startDate, endDate;

        if (aqiTrendFilter === "12h") {
          startDate = new Date(now.getTime() - 12 * 60 * 60 * 1000);
          endDate = now;
        } else if (aqiTrendFilter === "24h") {
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          endDate = now;
        } else if (aqiTrendFilter === "7d") {
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          endDate = now;
        } else if (aqiTrendFilter === "custom") {
          startDate = customAqiStart;
          endDate = customAqiEnd;
        }

        if (startDate && endDate) {
          params.start = toKarachiIsoString(startDate);
          params.end = toKarachiIsoString(endDate);
        }

        const response = await axios.get(`${API_BASE_URL}/trend-all/${selectedDeviceId}`, { params });

        setFilteredAqiDatatrend(response.data || []);
      } catch (err) {
        console.error(err);
        if (err.response && err.response.status === 404) {
          setFilteredAqiDatatrend([]);
        } else {
          setTrenderror("Failed to fetch AQI trend data.");
        }
      } finally {
        setTrendloading(false);
      }
    };

    fetchTrendData();
    const interval = setInterval(fetchTrendData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [selectedDeviceId, aqiTrendFilter, customAqiStart, customAqiEnd]);

  const now = new Date();
  let trendStartDate, trendEndDate;

  if (aqiTrendFilter === "12h") {
    trendStartDate = new Date(now.getTime() - 12 * 60 * 60 * 1000);
    trendEndDate = now;
  } else if (aqiTrendFilter === "24h") {
    trendStartDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    trendEndDate = now;
  } else if (aqiTrendFilter === "7d") {
    trendStartDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    trendEndDate = now;
  } else if (aqiTrendFilter === "custom") {
    trendStartDate = customAqiStart;
    trendEndDate = customAqiEnd;
  }

  // Only generate slots for 7d, otherwise leave empty
  const timeSlots = useMemo(
    () => aqiTrendFilter === "7d"
      ? generateTimeSlots("7d", trendStartDate, trendEndDate)
      : [],
    [aqiTrendFilter, trendStartDate, trendEndDate]
  );

  // Use slot logic for 7d, direct data for 12h/24h/custom
  const chartData = useMemo(
    () => mergeTrendDataIntoSlots(timeSlots, filteredAqiDatatrend, aqiTrendFilter),
    [timeSlots, filteredAqiDatatrend, aqiTrendFilter]
  );


  /** 
  // Option 2: (Uncomment if you want to show gaps for missing 5-minute intervals)
  // Only use if you want to visualize missing data as empty gaps.
  if (!filteredAqiDatatrend.length) return [];
  const sorted = [...filteredAqiDatatrend].sort((a, b) => new Date(a.time) - new Date(b.time));
  const result = [];
  let current = new Date(sorted[0].time);
  const end = new Date(sorted[sorted.length - 1].time);
  let i = 0;
  while (current <= end) {
    if (i < sorted.length && Math.abs(new Date(sorted[i].time) - current) < 3 * 60 * 1000) { // 3 min tolerance
      result.push({ time: sorted[i].time, aqi: sorted[i].aqi });
      i++;
    } else {
      result.push({ time: current.toISOString(), aqi: null });
    }
    current = new Date(current.getTime() + 5 * 60 * 1000);
  }
  return result;
  **/




  // 4. Fetch Breakdown (with polling)
  useEffect(() => {
    if (!selectedDeviceId) return;
    const fetchBreakdown = () => {
      axios
        .get(`${API_BASE_URL}/breakdown/${selectedDeviceId}`)
        .then((res) => setBreakdown(res.data))
        .catch(() => setBreakdown([]));
    };
    fetchBreakdown();
    const interval = setInterval(fetchBreakdown, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [selectedDeviceId]);

  // 5. Fetch Pollutant Averages (with polling)
  useEffect(() => {
    if (!selectedDeviceId) return;
    let startDateFilter = null;
    let endDateFilter = null;
    if (pollutantChartTime === "custom") {
      startDateFilter = pollutantChartCustomStart;
      endDateFilter = pollutantChartCustomEnd;
    } else {
      const now = new Date();
      if (pollutantChartTime === "12h") {
        startDateFilter = new Date(now.getTime() - 12 * 60 * 60 * 1000);
        endDateFilter = now;
      } else if (pollutantChartTime === "24h") {
        startDateFilter = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        endDateFilter = now;
      } else if (pollutantChartTime === "7d") {
        startDateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        endDateFilter = now;
      }
    }
    let params = {};

    // Send the date range to API, converted to Asia/Karachi timezone
    if (startDateFilter && endDateFilter) {
      params.start = toKarachiIsoString(startDateFilter);
      params.end = toKarachiIsoString(endDateFilter);
    }
    const fetchPollutantAverages = () => {
      axios
        .get(`${API_BASE_URL}/pollutant-averages/${selectedDeviceId}`, { params })
        .then((res) => setPollutantAverages(res.data))
        .catch(() => setPollutantAverages([]));
    };
    fetchPollutantAverages();
    const interval = setInterval(fetchPollutantAverages, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [selectedDeviceId, pollutantChartTime, pollutantChartCustomStart, pollutantChartCustomEnd]);

  // 6. Fetch Table Data (paginated, all data, filter client-side, with polling)
  useEffect(() => {
    if (!selectedDeviceId) return;
    let url = `${API_BASE_URL}/data/${selectedDeviceId}?page=${currentPage}`;
    const fetchTableData = () => {
      axios
        .get(url)
        .then((res) => {
          setTableData(res.data.data);
          setTableTotal(res.data.total);
        })
        .catch(() => {
          setTableData([]);
          setTableTotal(0);
        });
    };
    fetchTableData();
    const interval = setInterval(fetchTableData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [selectedDeviceId, currentPage]);

  // Table filter (client-side for date and pollutant)
  const filteredTableData = useMemo(() => {
    let data = tableData;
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
      data = data.filter(
        (item) =>
          new Date(item.created_at) >= from && new Date(item.created_at) <= now
      );
    } else if (startDate && endDate) {
      data = data.filter(
        (item) =>
          new Date(item.created_at) >= startDate &&
          new Date(item.created_at) <= endDate
      );
    }
    if (pollutantFilter) {
      data = data.filter((item) => item.sensor_key === pollutantFilter);
    }
    return data;
  }, [tableData, period, startDate, endDate, pollutantFilter]);

  // Excel export (unchanged)
  const exportToExcel = () => {
    const wsData = [
      ["Sensor Key", "Value", "Created At"],
      ...filteredTableData.map((item) => [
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

  // PDF export (unchanged)
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("AQI Sensor Data", 14, 16);
    doc.autoTable({
      startY: 20,
      head: [["Sensor Key", "Value", "Created At"]],
      body: filteredTableData.map((item) => [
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

  // AQI Trend: filter logic for chart (client-side)
  // const filteredAqiData = useMemo(() => {
  //   if (!aqiTrend || !aqiTrend.length) return [];
  //   const now = new Date();
  //   let from;
  //   if (aqiTrendFilter === "12h") {
  //     from = new Date(now.getTime() - 12 * 60 * 60 * 1000);
  //   } else if (aqiTrendFilter === "24h") {
  //     from = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  //   } else if (aqiTrendFilter === "7d") {
  //     from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  //   } else if (aqiTrendFilter === "custom") {
  //     from = customAqiStart;
  //   }
  //   const to = aqiTrendFilter === "custom" ? customAqiEnd : now;
  //   return aqiTrend.filter(
  //     (item) =>
  //       new Date(item.time) >= from && new Date(item.time) <= to
  //   );
  // }, [aqiTrend, aqiTrendFilter, customAqiStart, customAqiEnd]);



  // Pollutant Bar Chart: filter logic (server-side, changed!)
  const filteredPollutantChartData = useMemo(() => {
    if (!pollutantAverages || !pollutantAverages.length) return [];
    let data = pollutantAverages;
    if (pollutantChartType) {
      data = data.filter(item => item.pollutant === pollutantChartType);
    }
    return data;
  }, [pollutantAverages, pollutantChartType]);

  // Pagination controls (unchanged)
  const totalPages = Math.ceil(tableTotal / PAGE_SIZE);

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    let items = [];
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (currentPage <= 3) {
      endPage = Math.min(5, totalPages);
    }
    if (currentPage > totalPages - 3) {
      startPage = Math.max(totalPages - 4, 1);
    }

    for (let number = startPage; number <= endPage; number++) {
      items.push(
        <Pagination.Item key={number} active={number === currentPage} onClick={() => setCurrentPage(number)}>
          {number}
        </Pagination.Item>
      );
    }

    return (
      <Pagination className="justify-content-center mt-3">
        <Pagination.First onClick={() => setCurrentPage(1)} disabled={currentPage === 1} />
        <Pagination.Prev onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} />
        {startPage > 1 && <Pagination.Ellipsis disabled />}
        {items}
        {endPage < totalPages && <Pagination.Ellipsis disabled />}
        <Pagination.Next onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} />
        <Pagination.Last onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} />
      </Pagination>
    );
  };

  return (
    <Container fluid className="px-0 px-md-4">
      {/* Device picker */}
     {isLoggedIn && ( // <--- Add this conditional rendering
     <DeviceSelector
      deviceLoading={deviceLoading}
      devices={devices}
      selectedDeviceId={selectedDeviceId}
      setSelectedDeviceId={setSelectedDeviceId}
    />
    )}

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
                <Card.Body style={{ position: "relative" }}>
                  <Row className="align-items-center justify-content-center flex-column flex-md-row">
                    {/* AQI Gauge */}
                    <Col xs={12} md={7} className="mb-4 mb-md-0">
                      <div
                        style={{
                          background: "rgba(255,255,255,0.85)",
                          borderRadius: "2rem",
                          boxShadow: "0 8px 32px rgba(44,62,80,0.08)",
                          padding: "2rem 0",
                          position: "relative"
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
                          {latestAQILabel}
                        </div>
                        {/* Date and Time (right-bottom corner) */}
                        {(latestAQIDate || latestAQITime) && (
                          <div
                            style={{
                              position: "absolute",
                              right: 10,
                              bottom: 10,
                              borderRadius: "0.75rem",
                              padding: "0.4rem 1rem",
                              fontSize: 12,
                              color: "#222222c4",
                              fontWeight: 400,
                              minWidth: 110,
                              textAlign: "right",
                              zIndex: 2
                            }}
                          >
                            <div>
                              <span role="img" aria-label="calendar" style={{ marginRight: 4 }}></span>
                              Last Update:{" "}
                              {latestAQIReadableDate || latestAQIDate}
                              <span role="img" aria-label="clock" style={{ marginRight: 4, marginLeft: 4 }}></span>
                              {latestAQITime}
                            </div>
                          </div>
                        )}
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
                    {trendloading ? (
                      <div className="d-flex justify-content-center align-items-center" style={{ height: 240 }}>
                        <Spinner animation="border" variant="primary" />
                      </div>
                    ) : trenderror ? (
                      <div className="text-center text-danger mt-3">{trenderror}</div>
                    ) : chartData.length === 0 ? (
                      <div className="text-center text-muted mt-3">
                        No AQI data available for the selected period.
                      </div>
                    ) : (
                      <>
                        <ResponsiveContainer width="100%" height={320}>
                          <BarChart
                            data={chartData}
                            barCategoryGap="0%" // <-- this makes bars as close as possible
                          >
                            <CartesianGrid stroke="#e0e7ff" strokeDasharray="4 4" />
                            <XAxis
                              dataKey="time"
                              tickFormatter={(tick) => formatXAxisTick(tick, aqiTrendFilter)}
                              interval={
                                aqiTrendFilter === "7d"
                                  ? 0
                                  : aqiTrendFilter === "24h" || aqiTrendFilter === "12h"
                                    ? 3 // try 2, 3, or 4 for best result
                                    : 0
                              }
                              angle={aqiTrendFilter === 'custom' || aqiTrendFilter === "7d" ? -45 : 0}
                              textAnchor={aqiTrendFilter === 'custom' || aqiTrendFilter === "7d" ? 'end' : 'middle'}
                              tick={{ fontSize: 10, fontWeight: 400 }}
                              height={aqiTrendFilter === 'custom' || aqiTrendFilter === "7d" ? 80 : 40}
                            />
                            <Tooltip
                              formatter={(value) => [`${value}`, "AQI"]}
                              labelFormatter={(label) => {
                                const date = new Date(label);
                                return date.toLocaleString('en-US', {
                                  weekday: 'short',
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  hour12: true
                                });
                              }}
                              contentStyle={{
                                background: "rgba(255,255,255,0.97)",
                                borderColor: "#2d3a8c",
                              }}
                            />
                            <Bar dataKey="aqi" radius={[6, 6, 0, 0]} barSize={12}>
                              {chartData.map((entry, idx) => (
                                <Cell key={`cell-${idx}`} fill={getAQIColor(entry.aqi)} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                        <div
                          className="d-flex justify-content-between align-items-center mt-2"
                          style={{ fontSize: 13 }}
                        >
                          <span style={{ color: "#009966" }}>Good</span>
                          <span style={{ color: "#ffde33" }}>Moderate</span>
                          <span style={{ color: "#ff9933" }}>Unhealthy Sensitive Groups</span>
                          <span style={{ color: "#cc0033" }}>Unhealthy</span>
                          <span style={{ color: "#660099" }}>Very Unhealthy</span>
                          <span style={{ color: "#7e0023" }}>Hazardous</span>
                        </div>
                        <div
                          style={{
                            height: 4,
                            width: "100%",
                            margin: "2px 0 16px 0",
                            background:
                              "linear-gradient(to right, #009966 0%, #ffde33 20%, #ff9933 40%, #cc0033 60%, #660099 80%, #7e0023 100%)",
                          }}
                        />
                      </>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* AQI Breakdown Cards */}
          <AirQualityAqiCards sensorData={breakdown} selectedDeviceId={selectedDeviceId} />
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
                          tickFormatter={(value) => {
                            // Clean display names
                            const displayNames = {
                              'PM2.5': 'PM2.5',
                              'PM10': 'PM10',
                              'Sensor1_Temperature': 'Temperature',
                              'Sensor1_Concentration': 'Concentration'
                            };
                            return displayNames[value] || value;
                          }}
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
                          formatter={(value, name) => [`${value}`, "Average Value"]}
                          labelFormatter={(label) => {
                            const displayNames = {
                              'PM2.5': 'PM2.5',
                              'PM10': 'PM10',
                              'Sensor1_Temperature': 'Temperature',
                              'Sensor1_Concentration': 'Concentration'
                            };
                            return `Pollutant: ${displayNames[label] || label}`;
                          }}
                          contentStyle={{
                            background: "rgba(255,255,255,0.97)",
                            borderColor: "#2d3a8c",
                            borderRadius: "8px"
                          }}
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
                          {filteredTableData.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="text-center">
                                No data found for selected filter.
                              </td>
                            </tr>
                          ) : (
                            filteredTableData.map((item, idx) => (
                              <tr key={item.id || `${item.sensor_key}_${item.created_at}_${idx}`}>
                                <td>{(currentPage - 1) * PAGE_SIZE + idx + 1}</td>
                                <td>{item.sensor_key}</td>
                                <td>{item.sensor_value}</td>
                                <td>{item.created_at}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </Table>
                      {renderPagination()}
                      <div className="text-muted" style={{ fontSize: 13, textAlign: "right" }}>
                        Showing {filteredTableData.length > 0 ? (currentPage - 1) * PAGE_SIZE + 1 : 0}
                        {" - "}
                        {Math.min(currentPage * PAGE_SIZE, tableTotal)}
                        {" of "}
                        {tableTotal} entries
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              )}
            </Col>
          </Row>
        </>
      )}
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