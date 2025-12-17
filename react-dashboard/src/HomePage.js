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
import UserMainDashboard from "./pages/User/UserMainDashboard";
import UpdateDevicePage from "./pages/User/UpdateDevicePage";
import DevicesPage from "./pages/User/DevicesPage";
import UsersPage from "./pages/Admin/UsersPage";
import ShowDevicesPage from "./pages/User/ShowDevicesPage";
import ShowSensorsData from "./pages/User/ShowSensorsData";
import ControlLedPage from "./pages/ControlLedPage";
import DeviceGraphPage from "./pages/graphs/DeviceGraphPage";
import Aqi from "./pages/AQI/AirQuality";
import Node_dashboard from "./pages/Dynamic/Node_dashboard";
import Add_Node from "./pages/Dynamic/Add_Node";
import HowToConnect from "./pages/User/HowToConnect";

// Admin 
import AdminHome from './pages/Admin/AdminHome';
import WaterQuality from "./pages/WaterQuality/WaterQuality";

const Redirector = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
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
  }, [navigate, location]);

  return null;
};

const HomePage = () => {
  const location = useLocation();
  const [bgColor, setBgColor] = useState("#f8f9fa");
  const [sidebarColor, setSidebarColor] = useState("#343a40");
  const [sidebarTextColor, setSidebarTextColor] = useState("#ffffff");
  const [showSettings, setShowSettings] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 992);
      if (window.innerWidth >= 992) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen && isMobile) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen, isMobile]);

  const noSidebarPaths = ["/", "/register", "/login"];
  const isNoSidebar = noSidebarPaths.includes(location.pathname);
  const isAuthenticated = localStorage.getItem("token");
  const showSidebar = isAuthenticated && !isNoSidebar;

  // Calculate margin based on screen size and sidebar state
  const getMarginLeft = () => {
    if (!showSidebar) return "0";
    if (isMobile) return "0";
    return "250px";
  };

  return (
    <>
      {/* Add responsive CSS */}
      <style>{`
        .container {
          padding-left: 15px;
          padding-right: 15px;
        }
        
        @media (max-width: 767.98px) {
          .container {
            padding-left: 10px;
            padding-right: 10px;
          }
        }

        /* Custom scrollbar for sidebar */
        .sidebar-container::-webkit-scrollbar {
          width: 6px;
        }

        .sidebar-container::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }

        .sidebar-container::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 3px;
        }

        .sidebar-container::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }

        /* Smooth transitions */
        .main-content {
          transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>

      <div className="d-flex" style={{ minHeight: "100vh" }}>
        {/* Sidebar */}
        {showSidebar && (
          <Sidebar
            sidebarColor={sidebarColor}
            sidebarTextColor={sidebarTextColor}
            isMobileMenuOpen={isMobileMenuOpen}
            setIsMobileMenuOpen={setIsMobileMenuOpen}
          />
        )}

        {/* Main Content */}
        <div 
          className="flex-grow-1 main-content"
          style={{
            marginLeft: getMarginLeft(),
            backgroundColor: bgColor,
            minHeight: "100vh",
          }}
        >
          {/* Navbar */}
          <Navbar 
            openSettings={() => setShowSettings(true)}
            isMobileMenuOpen={isMobileMenuOpen}
            setIsMobileMenuOpen={setIsMobileMenuOpen}
          />

          {/* Page Content */}
          <div 
            className="container"
            style={{ 
              paddingTop: showSidebar ? "80px" : "80px",
              maxWidth: "100%",
            }}
          >
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
               <Route path="/device-graph/aqi" element={<Aqi />} />
              {/* Protected User Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<UserMainDashboard />} />
                <Route path="/devices" element={<DevicesPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/devices/show" element={<ShowDevicesPage />} />
                <Route path="/ShowSensorsData" element={<ShowSensorsData />} />
                <Route path="/sensor-data/:deviceId" element={<ShowSensorsData />} />
                <Route path="/control-led/:deviceId" element={<ControlLedPage />} />
                <Route path="/device-graph/:deviceId" element={<DeviceGraphPage />} />
                <Route path="/update-device/:id" element={<UpdateDevicePage />} />
                <Route path="/device-graph/aqi" element={<Aqi />} />
                <Route path="/how-to-connect" element={<HowToConnect />} />
                <Route path="/water-quality-kit" element={<WaterQuality />} />
                <Route path="/node-dashboard" element={<Node_dashboard />} />
                <Route path="/add-node" element={<Add_Node />} />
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
    </>
  );
};

export default HomePage;