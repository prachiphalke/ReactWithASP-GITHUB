import React from 'react';
import '../assets/styles/Home.css';  
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const Home = () => {
  return (
    <div className="app-container">

      <div className="user-dashboard-header">
      <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
        <div className="navbar-right">
          <a href="/login" className="navbar-link">Login</a>
          <a href="/registration" className="navbar-link">Register</a>
          <a href="/contact" className="navbar-link">Contact</a>
        </div>
      </div>

      <div className="hero-section">
        <h1 className="hero-title">EVERSANA BizMove</h1>
        <p className="hero-description">
          Your Journey, Our Priority.
        </p>
        <div className="cta-buttons">
          <a href="/login" className="cta-btn">Book a Cab</a>
        </div>
      </div>

      
    </div>
  );
};

export default Home;
