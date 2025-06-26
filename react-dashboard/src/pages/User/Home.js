import React from "react";

// You can replace this with your own image in the public folder or use an online image
const heroBg =
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1500&q=80";

const Home = () => (
  <div style={{ fontFamily: "Segoe UI, sans-serif", background: "#f8fafc" }}>
    {/* Hero Section */}
    <section
      style={{
      background: `linear-gradient(rgba(20,30,70,0.7),rgba(20,30,70,0.7)), url(${heroBg}) center/cover no-repeat`,
        color: "#fff",
        minHeight: "60vh",
        width: "100vw", // Make hero section full width
        margin: 0,
        position: "relative",
        left: "50%",
        right: "50%",
        transform: "translate(-50%, 0)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        textAlign: "center",
        padding: "60px 20px 40px 20px",
      }}
    >
      <h1 style={{ fontSize: "3rem", fontWeight: 800, letterSpacing: 2 }}>
        Welcome to the IOT Dashboard
      </h1>
      <p style={{ fontSize: "1.5rem", maxWidth: 700, margin: "20px auto" }}>
        Real-time monitoring, analytics, and control for your smart devices and environmental sensors. 
        <br />
        <span style={{ color: "#ffd600", fontWeight: 600 }}>
          Empowering innovation for a smarter, cleaner world.
        </span>
      </p>
      <a
        href="/register"
        style={{
          background: "linear-gradient(90deg,#2193b0,#6dd5ed)",
          color: "#fff",
          padding: "14px 38px",
          borderRadius: "30px",
          fontSize: "1.2rem",
          fontWeight: 600,
          textDecoration: "none",
          boxShadow: "0 4px 16px rgba(33,147,176,0.2)",
          marginTop: 20,
          display: "inline-block",
          transition: "background 0.3s",
        }}
      >
        Get Started
      </a>
    </section>

    {/* About Us Section */}
    <section
      style={{
       background: "#fff",
        padding: "60px 0 40px 0",
        borderBottom: "1px solid #e0e7ef",
        width: "100vw", // Make section full width
        margin: 0,
        position: "relative",
        left: "50%",
        right: "50%",
        transform: "translate(-50%, 0)",
      }}
    >
      <div className="container" style={{ maxWidth: 1100, margin: "0 auto" }}>
        <h2 className="text-center mb-4" style={{ fontWeight: 700, color: "#2d3a8c" }}>
          About Us
        </h2>
        <p className="text-center" style={{ fontSize: "1.2rem", color: "#444", maxWidth: 800, margin: "0 auto" }}>
          Our IOT Dashboard is designed to help you seamlessly monitor, analyze, and control your IoT devices and environmental sensors. 
          Whether you are a smart city innovator, a researcher, or a tech enthusiast, our platform provides real-time data visualization, device management, and actionable insights to drive smarter decisions and a cleaner environment.
        </p>
      </div>
    </section>

    {/* Features Section */}
    <section
      style={{
        background: "linear-gradient(90deg,#e0e7ff 0%,#f8fafc 100%)",
        padding: "60px 0 40px 0",
      }}
    >
      <div className="container" style={{ maxWidth: 1100, margin: "0 auto" }}>
        <h2 className="text-center mb-5" style={{ fontWeight: 700, color: "#2d3a8c" }}>
          Key Features
        </h2>
        <div className="row text-center">
          <div className="col-md-4 mb-4">
            <div
              style={{
                background: "#fff",
                borderRadius: "1rem",
                boxShadow: "0 4px 16px rgba(33,147,176,0.07)",
                padding: "32px 18px",
                minHeight: 220,
              }}
            >
              <span style={{ fontSize: 40, color: "#2193b0" }}>
                <i className="bi bi-bar-chart-line-fill"></i>
              </span>
              <h5 className="mt-3 mb-2" style={{ fontWeight: 600 }}>
                Real-Time Analytics
              </h5>
              <p style={{ color: "#555" }}>
                Visualize live sensor data and device status with beautiful, interactive charts and dashboards.
              </p>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div
              style={{
                background: "#fff",
                borderRadius: "1rem",
                boxShadow: "0 4px 16px rgba(33,147,176,0.07)",
                padding: "32px 18px",
                minHeight: 220,
              }}
            >
              <span style={{ fontSize: 40, color: "#43cea2" }}>
                <i className="bi bi-cpu-fill"></i>
              </span>
              <h5 className="mt-3 mb-2" style={{ fontWeight: 600 }}>
                Device Management
              </h5>
              <p style={{ color: "#555" }}>
                Add, update, and control your IoT devices with ease. Stay informed about device health and connectivity.
              </p>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div
              style={{
                background: "#fff",
                borderRadius: "1rem",
                boxShadow: "0 4px 16px rgba(33,147,176,0.07)",
                padding: "32px 18px",
                minHeight: 220,
              }}
            >
              <span style={{ fontSize: 40, color: "#f7971e" }}>
                <i className="bi bi-cloud-sun-fill"></i>
              </span>
              <h5 className="mt-3 mb-2" style={{ fontWeight: 600 }}>
                Environmental Insights
              </h5>
              <p style={{ color: "#555" }}>
                Track air quality, temperature, humidity, and more. Get alerts for abnormal readings and trends.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* How It Works Section */}
    <section
      style={{
        background: "#fff",
        padding: "60px 0 40px 0",
        borderBottom: "1px solid #e0e7ef",
      }}
    >
      <div className="container" style={{ maxWidth: 1100, margin: "0 auto" }}>
        <h2 className="text-center mb-5" style={{ fontWeight: 700, color: "#2d3a8c" }}>
          How It Works
        </h2>
        <div className="row text-center">
          <div className="col-md-4 mb-4">
            <div style={{ fontSize: 32, color: "#2193b0" }}>
              <i className="bi bi-person-plus-fill"></i>
            </div>
            <h6 className="mt-3 mb-2" style={{ fontWeight: 600 }}>
              1. Register & Login
            </h6>
            <p style={{ color: "#555" }}>
              Create your account and log in to access your personalized dashboard.
            </p>
          </div>
          <div className="col-md-4 mb-4">
            <div style={{ fontSize: 32, color: "#43cea2" }}>
              <i className="bi bi-hdd-network-fill"></i>
            </div>
            <h6 className="mt-3 mb-2" style={{ fontWeight: 600 }}>
              2. Connect Devices
            </h6>
            <p style={{ color: "#555" }}>
              Add your IoT devices and sensors to start collecting real-time data.
            </p>
          </div>
          <div className="col-md-4 mb-4">
            <div style={{ fontSize: 32, color: "#f7971e" }}>
              <i className="bi bi-bar-chart-steps"></i>
            </div>
            <h6 className="mt-3 mb-2" style={{ fontWeight: 600 }}>
              3. Monitor & Analyze
            </h6>
            <p style={{ color: "#555" }}>
              Visualize, analyze, and act on your data from anywhere, anytime.
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* Contact Us Section */}
    <section
      style={{
         background: "linear-gradient(90deg,#2193b0 0%,#6dd5ed 100%)",
    color: "#fff",
    padding: "60px 0 40px 0",
    width: "100vw", // Make section full width
    margin: 0,
    position: "relative",
    left: "50%",
    right: "50%",
    transform: "translate(-50%, 0)",
      }}
    >
      <div className="container" style={{ maxWidth: 900, margin: "0 auto" }}>
        <h2 className="text-center mb-4" style={{ fontWeight: 700 }}>
          Contact Us
        </h2>
        <div className="row justify-content-center">
          <div className="col-md-8">
            <form>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Your Name"
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Your Email"
                    required
                  />
                </div>
              </div>
              <div className="mb-3">
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Your Message"
                  required
                ></textarea>
              </div>
              <div className="text-center">
                <button
                  type="submit"
                  className="btn"
                  style={{
                    background: "#fff",
                    color: "#2193b0",
                    fontWeight: 600,
                    borderRadius: "30px",
                    padding: "10px 36px",
                    fontSize: "1.1rem",
                    boxShadow: "0 4px 16px rgba(33,147,176,0.09)",
                  }}
                >
                  Send Message
                </button>
              </div>
            </form>
            <div className="text-center mt-4" style={{ fontSize: "1.1rem" }}>
              <i className="bi bi-envelope-fill me-2"></i>
              Email: <a href="mailto:info@iotdashboard.com" style={{ color: "#fff", textDecoration: "underline" }}>info@iotdashboard.com</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Footer */}
    <footer
      style={{
        background: "#2d3a8c",
       width: "100vw", // Make footer full width
    margin: 0,
    position: "relative",
    left: "50%",
    right: "50%",
    transform: "translate(-50%, 0)",
    background: "#2d3a8c",
    color: "#fff",
    padding: "18px 0",
    textAlign: "center",
    letterSpacing: 1,
    fontWeight: 500,
    fontSize: "1.05rem",
    boxShadow: "0 -2px 16px rgba(44,62,80,0.07)",
    zIndex: 10
      }}
    >
      &copy; {new Date().getFullYear()} IOT Dashboard. All rights reserved.
    </footer>
  </div>
);

export default Home;