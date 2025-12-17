import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";
import { FaCog, FaSignOutAlt, FaUserPlus, FaSignInAlt } from "react-icons/fa";

const Navbar = ({ openSettings, isMobileMenuOpen, setIsMobileMenuOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.reload();
  };

  // Check if we should show sidebar
  const noSidebarPaths = ["/", "/register", "/login"];
  const showSidebar = isAuthenticated && !noSidebarPaths.includes(location.pathname);

  return (
    <nav
      className="navbar navbar-expand-lg navbar-light px-3"
      style={{
        position: "fixed",
        top: 0,
        left: showSidebar && window.innerWidth >= 992 ? "250px" : "0",
        right: "0",
        width: showSidebar && window.innerWidth >= 992 ? "calc(100% - 250px)" : "100%",
        zIndex: 1001,
        background: "linear-gradient(to right,rgb(2, 6, 53),rgb(5, 30, 130))",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        transition: "left 0.3s ease, width 0.3s ease",
      }}
    >
      {/* Mobile Menu Toggle - Only show when authenticated and not on excluded paths */}
      {showSidebar && (
        <button
          className="btn btn-link d-lg-none me-2 p-0"
          onClick={() => setIsMobileMenuOpen && setIsMobileMenuOpen(!isMobileMenuOpen)}
          style={{
            color: "white",
            border: "none",
            fontSize: "1.2rem",
          }}
          aria-label="Toggle sidebar"
        >
          <i className={`bi ${isMobileMenuOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
        </button>
      )}

      <span className="navbar-brand d-flex align-items-center text-white">
        <img
          src={logo}
          alt="Logo"
          style={{ height: "40px", marginRight: "10px" }}
        />
        <span className="d-none d-md-inline">Government Innovation Lab</span>
        <span className="d-md-none">GIL</span>
      </span>
      
      <div className="ms-auto">
        {!isAuthenticated ? (
          <div className="d-flex">
            <button
              className="btn btn-outline-light me-2 btn-sm d-none d-sm-inline-block"
              onClick={() => navigate("/register")}
              style={{
                borderRadius: "50px",
                transition: "background 0.3s, color 0.3s",
              }}
            >
              <FaUserPlus className="me-1" />
              Register
            </button>
            <button
              className="btn btn-success btn-sm"
              onClick={() => navigate("/login")}
              style={{
                borderRadius: "50px",
                transition: "background 0.3s, color 0.3s",
              }}
            >
              <FaSignInAlt className="me-1 d-none d-sm-inline" />
              Login
            </button>
          </div>
        ) : (
          <div className="d-flex">
            <button
              className="btn btn-light me-2 btn-sm"
              onClick={openSettings}
              style={{
                borderRadius: "50px",
                transition: "background 0.3s, color 0.3s",
              }}
            >
              <FaCog className="me-1 d-none d-sm-inline" />
              <span className="d-none d-sm-inline">Settings</span>
              <FaCog className="d-sm-none" />
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={handleLogout}
              style={{
                borderRadius: "50px",
                transition: "background 0.3s, color 0.3s",
              }}
            >
              <FaSignOutAlt className="me-1 d-none d-sm-inline" />
              <span className="d-none d-sm-inline">Logout</span>
              <FaSignOutAlt className="d-sm-none" />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;