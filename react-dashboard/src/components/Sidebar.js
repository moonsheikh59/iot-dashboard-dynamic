import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";

const Sidebar = ({ sidebarColor, sidebarTextColor }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Check if the user is logged in and their role
    const user = JSON.parse(localStorage.getItem("user"));
    setIsAuthenticated(!!user);
    setIsAdmin(user?.userType === "admin");
  }, [location]); // Re-run this check whenever the location changes

   const navLinks = [
    { to: isAdmin ? "/admin/dashboard" : "/dashboard", label: "Dashboard", icon: "bi-speedometer2" },
    { to: "/devices/show", label: "Devices", icon: "bi-hdd-network" },
    { to: "/device-graph/aqi", label: "AQI", icon: "bi-hdd-network" },
    ...(isAdmin
      ? [{ to: "/admin/users", label: "Users", icon: "bi-people" }]
      : []),
    { to: "/settings", label: "Settings", icon: "bi-gear" },
  ];

 if (!isAuthenticated || location.pathname === "/") {
  return null; // Do not render the sidebar if the user is not authenticated or on the home page
}
  return (
    <div
      className="p-3 shadow"
      style={{
        width: "250px",
        backgroundColor: sidebarColor,
        color: sidebarTextColor,
        position: "fixed",
        top: 0,
        left: 0,
        height: "100vh",
        zIndex: 1000,
        overflowY: "auto",
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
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
                color:
                  location.pathname === link.to ? "#fff" : sidebarTextColor,
                backgroundColor:
                  location.pathname === link.to ? "#0d6efd" : "transparent",
                padding: "10px 15px",
                borderRadius: "8px",
                transition: "0.2s ease-in-out",
              }}
            >
              <i className={`${link.icon} me-2`} style={{ fontSize: "1.2rem" }}></i>
              <span>{link.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;