import React from 'react';
import '../assets/styles/Contact.css';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

const Contact = () => {


  return (
    <div className='app-container'>
     
     <div className="user-dashboard-header">
        <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
        <div className="navbar-right">
        <a href="/" className="navbar-link">Home</a>
        <a href="/registration" className="navbar-link">Register</a>
        <a href="/login" className="navbar-link">Login</a>
        </div>
      </div>


    <div className="contact-container">
      <div className="contact-header">
        <h2>Contact Us</h2>
        <p>We're here to help. Reach out to us through any of the methods below.</p>
      </div>
      <div className="contact-content">
        <div className="contact-details">
          <h3>Contact Information</h3>
          <p><strong>Address:</strong> Smart Works, 7th Floor, AP81, N Main Road, Near Hard Rock Cafe. Koregoan Park, Mundhwa Pune 411001.</p>
          <p><strong>Email:</strong> AdminIndia@Eversana.com </p>
          <p><strong>Phone:</strong> 800-367-5690 </p>
        </div>
        
      </div>
    </div>
    </div>
  );
};

export default Contact;
