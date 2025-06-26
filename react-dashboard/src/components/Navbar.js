import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";
import { FaCog, FaSignOutAlt, FaUserPlus, FaSignInAlt } from "react-icons/fa";

const Navbar = ({ openSettings }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.reload();
  };

  return (
    <nav
      className="navbar navbar-expand-lg navbar-light px-3"
      style={{
        position: "fixed",
        top: 0,
        left:
          isAuthenticated && location.pathname !== "/"
            ? "250px"
            : "0",
        right: "0",
        width:
          isAuthenticated && location.pathname !== "/"
            ? "calc(100% - 250px)"
            : "100%",
        zIndex: 1001,
        background: "linear-gradient(to right,rgb(2, 6, 53),rgb(5, 30, 130))",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        transition: "left 0.3s ease, width 0.3s ease",
      }}
    >
      <span className="navbar-brand d-flex align-items-center text-white">
        <img
          src={logo}
          alt="Logo"
          style={{ height: "40px", marginRight: "10px" }}
        />
        Government Innovation Lab
      </span>
      <div className="ms-auto">
        {!isAuthenticated ? (
          <>
            <button
              className="btn btn-outline-light me-2"
              onClick={() => navigate("/register")}
              style={{
                borderRadius: "50px",
                transition: "background 0.3s, color 0.3s",
              }}
            >
              <FaUserPlus className="me-2" />
              Register
            </button>
            <button
              className="btn btn-success me-2"
              onClick={() => navigate("/login")}
              style={{
                borderRadius: "50px",
                transition: "background 0.3s, color 0.3s",
              }}
            >
              <FaSignInAlt className="me-2" />
              Login
            </button>
          </>
        ) : (
          <>
            <button
              className="btn btn-light me-2"
              onClick={openSettings}
              style={{
                borderRadius: "50px",
                transition: "background 0.3s, color 0.3s",
              }}
            >
              <FaCog className="me-2" />
              Settings
            </button>
            <button
              className="btn btn-danger"
              onClick={handleLogout}
              style={{
                borderRadius: "50px",
                transition: "background 0.3s, color 0.3s",
              }}
            >
              <FaSignOutAlt className="me-2" />
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;