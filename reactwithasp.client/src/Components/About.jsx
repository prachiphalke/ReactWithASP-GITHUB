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


      
    </div>
    </div>
  );
  };

export default About;
