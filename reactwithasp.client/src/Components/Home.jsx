import React from 'react';
import '../assets/styles/Home.css';  // Import your updated styles


const Home = () => {
  return (
    <div className="app-container">
      {/* Navigation Bar */}
      <div className="user-dashboard-header">
        <div className="home-logo">BizMove</div>
        <div className="navbar-right">
          <a href="/login" className="navbar-link">Login</a>
          <a href="/registration" className="navbar-link">Register</a>
          <a href="/contact" className="navbar-link">Contact</a>
          <a href="/about" className="navbar-link">About Us</a>
        </div>
      </div>

      {/* Hero Section */}
      <div className="hero-section">
        <h1 className="hero-title">EVERSANA BizMove</h1>
        <p className="hero-description">
        Your Journey, Our Priority.
        </p>
        <div className="cta-buttons">
          <a href="/login" className="cta-btn">Book a Cab</a>
          <a href="/about" className="cta-btn cta-secondary">Learn More</a>
        </div>
      </div>

      {/* Footer (optional) */}
      {/* <footer className="footer">
        <p>&copy; 2024 SmartRoute, Inc. | All Rights Reserved</p>
      </footer> */}

<div className="footer">
  <span>&copy; 2025 SmartRoute. All Rights Reserved.</span>
  <a href="/terms">Terms of Service</a>
  |
  <a href="/privacy">Privacy Policy</a>
</div>

    </div>
  );
};

export default Home;
