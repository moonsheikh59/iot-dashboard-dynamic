import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import API_BASE_URL from "../../apiConfig";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showResendVerification, setShowResendVerification] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Check if redirected after successful email verification
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    if (query.get("verified") === "1") {
      setSuccessMessage("✅ Your email has been verified. You can now log in.");
    } else if (query.get("error") === "1") {
      setErrorMessage("❌ Verification link expired or invalid. Please request a new one.");
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setShowResendVerification(false);

    try {
      const response = await axios.post(`${API_BASE_URL}/login`, {
        email,
        password,
      });

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.userType === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Login failed", error);

      if (error.response?.status === 403) {
        setErrorMessage("Please verify your email before logging in.");
        setShowResendVerification(true);
      } else if (error.response?.data?.message) {
        setErrorMessage(error.response.data.message);
      } else {
        setErrorMessage("Login failed. Please check your credentials.");
      }
    }
  };

  const handleResendVerification = async () => {
    setIsResending(true);
    try {
      await axios.post(
        `${API_BASE_URL}/email/verification-notification`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      alert("Verification email resent! Please check your inbox.");
    } catch (error) {
      alert("Failed to resend verification email.");
    }
    setIsResending(false);
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h2 className="text-center">Login</h2>

              {/* ✅ Success Message after email verification */}
              {successMessage && (
                <div className="alert alert-success" role="alert">
                  {successMessage}
                </div>
              )}

              {errorMessage && (
                <div className="alert alert-danger" role="alert">
                  {errorMessage}
                </div>
              )}

              {showResendVerification && (
                <button
                  className="btn btn-link"
                  type="button"
                  onClick={handleResendVerification}
                  disabled={isResending}
                >
                  {isResending ? "Resending..." : "Resend Verification Email"}
                </button>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label>Email:</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label>Password:</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100">
                  Login
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;