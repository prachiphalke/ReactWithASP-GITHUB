import React from 'react';
import { MapPin, Mail, Phone, Send } from 'lucide-react';
import '../assets/styles/Contact.css'; // Direct CSS import
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const Contact = () => {
  return (
    <div className='contact-page-container'>
      {/* Header */}
      <div className="user-dashboard-header">
        <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
        <div className="navbar-right">
          <a href="/" className="navbar-link">Home</a>
          <a href="/registration" className="navbar-link">Register</a>
          <a href="/login" className="navbar-link">Login</a>
        </div>
      </div>

      {/* Full Screen Contact Section */}
      <div className="contact-full-screen">
        <div className="contact-background-overlay">
          <div className="contact-content-wrapper">
            <div className="contact-card">
              <div className="contact-header">
                <h2 className="animate-fade-in">Contact Our Team</h2>
                <p className="animate-slide-in-up">We're here to support your journey. Connect with us today.</p>
              </div>

              <div className="contact-details-grid">
                {/* Address */}
                <div className="contact-detail-item animate-pop-in">
                  <div className="contact-icon-wrapper">
                    <MapPin className="contact-icon" />
                  </div>
                  <div className="contact-detail-content">
                    <h3>Our Location</h3>
                    <p>Smart Works, 7th Floor, AP81,
                      <br />N Main Road, Near Hard Rock Cafe,
                      <br />Koregaon Park, Mundhwa Pune 411001</p>
                  </div>
                </div>

                {/* Email */}
                <div className="contact-detail-item animate-pop-in delay-1">
                  <div className="contact-icon-wrapper">
                    <Mail className="contact-icon" />
                  </div>
                  <div className="contact-detail-content">
                    <h3>Email Us</h3>
                    <p>AdminIndia@Eversana.com</p>
                    <a href="mailto:AdminIndia@Eversana.com" className="contact-link">
                      Send an Email <Send className="inline-icon" size={16} />
                    </a>
                  </div>
                </div>

                {/* Phone */}
                <div className="contact-detail-item animate-pop-in delay-2">
                  <div className="contact-icon-wrapper">
                    <Phone className="contact-icon" />
                  </div>
                  <div className="contact-detail-content">
                    <h3>Call Us</h3>
                    <p>800-367-5690</p>
                    <a href="tel:8003675690" className="contact-link">
                      Start a Call <Send className="inline-icon" size={16} />
                    </a>
                  </div>
                </div>
              </div>

              {/* Subtle Background Elements */}
              <div className="contact-background-elements">
                <div className="bg-circle bg-circle-1"></div>
                <div className="bg-circle bg-circle-2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;