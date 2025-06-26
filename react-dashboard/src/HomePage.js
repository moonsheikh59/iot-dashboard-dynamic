import React, { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Settings from "./components/Settings";

import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Home from "./pages/User/Home";

import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./components/Admin/AdminRoute";

// User Pages
import DashboardPage from "./pages/User/DashboardPage";
import UpdateDevicePage from "./pages/User/UpdateDevicePage";
import DevicesPage from "./pages/User/DevicesPage";
import UsersPage from "./pages/Admin/UsersPage";
import ShowDevicesPage from "./pages/User/ShowDevicesPage";
import ShowSensorsData from "./pages/User/ShowSensorsData";
import ControlLedPage from "./pages/ControlLedPage";
import DeviceGraphPage from "./pages/graphs/DeviceGraphPage";
import Aqi from "./pages/AQI/AirQuality";

// Admin 
import AdminHome from './pages/Admin/AdminHome';

const Redirector = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    // Only redirect if on root path and not already redirected in this session
    if (
      location.pathname === "/" &&
      token &&
      user &&
      !sessionStorage.getItem("alreadyRedirected")
    ) {
      const userType = JSON.parse(user).userType;
      sessionStorage.setItem("alreadyRedirected", "true");
      if (userType === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    }
    // If not logged in, or already redirected, stay on Home
  }, [navigate, location]);

  return null;
};

const HomePage = () => {
  const location = useLocation();
  const [bgColor, setBgColor] = useState("#f8f9fa");
  const [sidebarColor, setSidebarColor] = useState("#343a40");
  const [sidebarTextColor, setSidebarTextColor] = useState("#ffffff");
  const [showSettings, setShowSettings] = useState(false);

  const noSidebarPaths = ["/", "/register", "/login"];
const isNoSidebar = noSidebarPaths.includes(location.pathname);

return (
  <div
    className="d-flex"
    style={{
      height: "100vh",
      marginLeft: !isNoSidebar ? "250px" : "0",
      backgroundColor: bgColor,
    }}
  >
    {!isNoSidebar && (
      <Sidebar
        sidebarColor={sidebarColor}
        sidebarTextColor={sidebarTextColor}
      />
    )}
      <div className="flex-grow-1">
        <Navbar openSettings={() => setShowSettings(true)} />
        <div className="container mt-4" style={{ paddingTop: "40px" }}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected User Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/devices" element={<DevicesPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/devices/show" element={<ShowDevicesPage />} />
              <Route path="/ShowSensorsData" element={<ShowSensorsData />} />
              <Route path="/sensor-data/:deviceId" element={<ShowSensorsData />} />
              <Route path="/control-led/:deviceId" element={<ControlLedPage />} />
              <Route path="/device-graph/:deviceId" element={<DeviceGraphPage />} />
              <Route path="/update-device/:id" element={<UpdateDevicePage />} />
              <Route path="/device-graph/aqi" element={<Aqi />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<AdminRoute />}>
              <Route path="/admin/dashboard" element={<AdminHome />} />
              <Route path="/admin/users" element={<UsersPage />} />
            </Route>
          </Routes>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <Settings
          bgColor={bgColor}
          setBgColor={setBgColor}
          sidebarColor={sidebarColor}
          setSidebarColor={setSidebarColor}
          sidebarTextColor={sidebarTextColor}
          setSidebarTextColor={setSidebarTextColor}
          setShowSettings={setShowSettings}
        />
      )}
      <Redirector />
    </div>
  );
};

export default HomePage;