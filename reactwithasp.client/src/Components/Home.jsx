import React from 'react';
import '../assets/styles/Home.css';  


const BASE_URL = 'http://localhost:5182';
const Home = () => {
  return (
    <div className="app-container">

      <div className="user-dashboard-header">
        <div className="home-logo">BizMove</div>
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
          <a href="/about" className="cta-btn cta-secondary">Learn More</a>
        </div>
      </div>

      
    </div>
  );
};

export default Home;
