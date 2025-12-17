import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";

const Sidebar = ({ sidebarColor, sidebarTextColor, isMobileMenuOpen, setIsMobileMenuOpen }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Check if the user is logged in and their role
    const user = JSON.parse(localStorage.getItem("user"));
    setIsAuthenticated(!!user);
    setIsAdmin(user?.userType === "admin");
  }, [location]);

  // Close mobile menu when route changes
  useEffect(() => {
    if (setIsMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  }, [location, setIsMobileMenuOpen]);

  const navLinks = [
    { to: isAdmin ? "/admin/dashboard" : "/dashboard", label: "Dashboard", icon: "bi-speedometer2" },
    { to: "/devices/show", label: "Devices", icon: "bi-hdd-network" },
    // { to: "/device-graph/aqi", label: "AQI", icon: "bi-hdd-network" },
    { to: "/node-dashboard", label: "Node Dashboard", icon: "bi-hdd-network" },
    { to: "/add-node", label: "Add Node", icon: "bi-hdd-network" },
    // { to: "/water-quality-kit", label: "Water Quality", icon: "bi-hdd-network" },
    ...(isAdmin ? [{ to: "/admin/users", label: "Users", icon: "bi-people" }] : []),
    { to: "/settings", label: "Setting", icon: "bi-gear" },
    { to: "/how-to-connect", label: "How to Connect", icon: "bi-tools" },
  ];

  if (!isAuthenticated || location.pathname === "/") {
    return null;
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="d-lg-none position-fixed w-100 h-100"
          style={{
            top: 0,
            left: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            zIndex: 1050,
          }}
          onClick={() => setIsMobileMenuOpen && setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className="p-3 shadow sidebar-container"
        style={{
          width: "250px",
          backgroundColor: sidebarColor,
          color: sidebarTextColor,
          position: "fixed",
          top: 0,
          left: window.innerWidth >= 992 ? 0 : (isMobileMenuOpen ? 0 : "-250px"),
          height: "100vh",
          zIndex: 1060,
          overflowY: "auto",
          fontFamily: "Segoe UI, sans-serif",
          transition: "left 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        {/* Mobile close button */}
        <div className="d-lg-none d-flex justify-content-end mb-2">
          <button
            className="btn btn-sm"
            onClick={() => setIsMobileMenuOpen && setIsMobileMenuOpen(false)}
            style={{
              color: sidebarTextColor,
              background: "none",
              border: "none",
              padding: "4px 8px",
              borderRadius: "4px",
              transition: "background-color 0.2s ease",
            }}
            aria-label="Close sidebar"
          >
            <i className="bi bi-x-lg" style={{ fontSize: "1.1rem" }}></i>
          </button>
        </div>

        <h4 className="text-center fw-bold mb-4" style={{ fontSize: "1.5rem" }}>
          <i className="bi bi-graph-up-arrow me-2"></i>IOT Dashboard
        </h4>
        
        <ul className="nav flex-column">
          {navLinks.map((link, index) => (
            <li className="nav-item mb-2" key={index}>
              <Link
                to={link.to}
                className={`nav-link d-flex align-items-center ${
                  location.pathname === link.to ? "active" : ""
                }`}
                style={{
                  color: location.pathname === link.to ? "#fff" : sidebarTextColor,
                  backgroundColor: location.pathname === link.to ? "#0d6efd" : "transparent",
                  padding: "12px 15px",
                  borderRadius: "8px",
                  transition: "all 0.2s ease-in-out",
                  textDecoration: "none",
                }}
                onMouseEnter={(e) => {
                  if (location.pathname !== link.to) {
                    e.target.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (location.pathname !== link.to) {
                    e.target.style.backgroundColor = "transparent";
                  }
                }}
              >
                <i className={`${link.icon} me-3`} style={{ fontSize: "1.2rem", minWidth: "20px" }}></i>
                <span>{link.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default Sidebar;