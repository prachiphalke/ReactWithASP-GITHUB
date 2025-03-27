import React from 'react';
import '../assets/styles/Home.css';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";
import HeroImage from "../assets/images/home-img.png";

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
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="bizMove-hero-title">
              <span className="ev-thin">EV</span>
              <span className="er-normal">ER</span>
              <span className="sa-bold">SA</span>
              <span className="na-bolder">NA</span> 
              {' '}
              <span className="biz-bolder">B</span>
              <span className="iz-normal">iz</span>
              <span className="move-bolder">M</span>
              <span className="ove-normal">ove</span>
            </h1>
            <p className="hero-description">
              Your Journey, Our Priority.
            </p>
            <div className="cta-buttons">
              <a href="/login" className="cta-btn">Book a Cab</a>
            </div>
          </div>
          <div className="hero-image-container">
            <img src={HeroImage} alt="Taxi Booking" className="hero-image" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;