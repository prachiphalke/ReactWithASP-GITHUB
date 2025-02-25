import React from 'react';
import '../assets/styles/about.css';

const BASE_URL = 'http://localhost:5182';

const About = () => {


  return (
    <div className='app-container'>
     

     <div className="user-dashboard-header">
        <div className="navbar-left-logo">BizMove</div>
        <div className="navbar-right">
        <a href="/" className="navbar-link">Home</a>
        <a href="/registration" className="navbar-link">Register</a>
        <a href="/login" className="navbar-link">Login</a>
            <a href="/contact" className="navbar-link">Contact</a>
        </div>
      </div>


    <div className="about-container">
      {/* Hero Section */}
      <div className="about-hero">
        <h1>About Us</h1>
        <p>Discover what makes SmartRoute your ideal choice for cab booking solutions.</p>
      </div>

      {/* Our Story Section */}
      <div className="about-section">
        <div className="about-image about-mission-image"></div>
        <div className="about-text">
          <h2>Our Story</h2>
          <p>
            SmartRoute was born from the idea of revolutionizing urban mobility. Our mission is simple: 
            to connect people with convenient, safe, and reliable transportation options through 
            cutting-edge technology and user-focused solutions. We started with a small team of visionaries and have 
            grown into a service trusted by thousands.
          </p>
        </div>
      </div>

      {/* Vision & Mission Section */}
      <div className="about-section reverse">
        <div className="about-text">
          <h2>Our Vision</h2>
          <p>
            To shape the future of transportation by introducing innovative solutions that enhance 
            accessibility, sustainability, and convenience for all.
          </p>
        </div>
        <div className="about-image about-vision-image"></div>
      </div>

      <div className="about-section">
        <div className="about-image about-team-image"></div>
        <div className="about-text">
          <h2>Our Mission</h2>
          <p>
            To offer a platform that simplifies daily commutes for passengers and drivers alike, 
            ensuring reliability and customer satisfaction every step of the way.
          </p>
        </div>
      </div>

      {/* Meet the Team Section */}
      <div className="about-team">
        <h2>Meet Our Team</h2>
        <p>
          At SmartRoute, we're driven by a team of passionate professionals dedicated to bringing 
          you an unparalleled cab booking experience.
        </p>
        <div className="team-grid">
          <div className="team-card">
            <div className="team-photo team-photo-1"></div>
            <h3>Jane Doe</h3>
            <p>CEO & Founder</p>
          </div>
          <div className="team-card">
            <div className="team-photo team-photo-2"></div>
            <h3>John Smith</h3>
            <p>Head of Technology</p>
          </div>
          <div className="team-card">
            <div className="team-photo team-photo-3"></div>
            <h3>Emily White</h3>
            <p>Customer Experience Lead</p>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
  };

export default About;
