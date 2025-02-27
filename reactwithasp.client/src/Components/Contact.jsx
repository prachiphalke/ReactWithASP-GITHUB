import React from 'react';
import '../assets/styles/Contact.css';

const BASE_URL = 'http://localhost:5182';

const Contact = () => {


  return (
    <div className='app-container'>
     
     <div className="user-dashboard-header">
        <div className="navbar-left-logo">BizMove</div>
        <div className="navbar-right">
        <a href="/" className="navbar-link">Home</a>
        <a href="/registration" className="navbar-link">Register</a>
        <a href="/login" className="navbar-link">Login</a>
            <a href="/about" className="navbar-link">About Us</a>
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
          <p><strong>Address:</strong> 123 SmartRoute Street, Tech City, 56789</p>
          <p><strong>Email:</strong> support@smartroute.com</p>
          <p><strong>Phone:</strong> +1 987 654 3210</p>
        </div>
        
      </div>
    </div>
    </div>
  );
};

export default Contact;
