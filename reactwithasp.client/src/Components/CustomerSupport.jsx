// src/components/CustomerSupport.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import '../assets/styles/CustomerSupport.css';

const BASE_URL = 'http://localhost:5182';
const CustomerSupport = () => {
  const [issue, setIssue] = useState("");
  const [description, setDescription] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem('userId');
    localStorage.removeItem('userId');
    navigate('/');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Add your submit logic here (API request or message)
    alert("Support request sent successfully!");
  };

  return (
    <div className="customer-support-page">
      {/* Header consistent with UserDashboard */}
      <div className="user-dashboard-header">
        <div className="navbar-left">BizMove</div>
        <div className="navbar-right">
          <a href="/UserDashboard" className="navbar-link">Dashboard</a>
          <a href="/profile-update" className="navbar-link">Update Profile</a>
          <span className="navbar-link" onClick={handleLogout} role="button" tabIndex="0">
            Logout
          </span>
        </div>
      </div>

      {/* Customer Support Form */}
      <div className="customer-support-form-container">
        <h2>Contact Customer Support</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Issue Type:</label>
            <select value={issue} onChange={(e) => setIssue(e.target.value)} required>
              <option value="Technical">Technical</option>
              <option value="Billing">Billing</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Description:</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="Describe your issue"
            />
          </div>
          
          <button type="submit" className="submit-btn">Submit Request</button>
        </form>
      </div>
    </div>
  );
};

export default CustomerSupport;
