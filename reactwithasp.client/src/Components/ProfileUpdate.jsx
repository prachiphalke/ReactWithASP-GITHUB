import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../assets/styles/ProfileUpdate.css";
import BizMoveLogo from "../assets/images/BizMoveLogo.png";
import { MdAccountCircle, MdSave, MdRefresh, MdError } from 'react-icons/md';

const BASE_URL = 'http://localhost:5182';

const EditProfile = () => {
  const [userData, setUserData] = useState({
    id: "",
    name: "",
    mobileNumber: "",
    address: "",
    nodalPoint: "",
  });
  const [nodalPoints, setNodalPoints] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const userId = sessionStorage.getItem("userId") || localStorage.getItem("userId");
    if (!userId) {
      setMessage("User not logged in.");
      return;
    }

    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${BASE_URL}/api/Users/${userId}`);
        if (response && response.data.success) {
          setUserData(response.data.data);
          sessionStorage.setItem("nodalPoint", response.data.data.nodalPoint);
        } else {
          setMessage("Failed to load profile data.");
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        setMessage("Failed to load profile data.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  useEffect(() => {
    const fetchNodalPoints = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/api/NodalPoint/get-nodal-points`);
        setNodalPoints(response.data || []);
      } catch (error) {
        console.error("Error fetching nodal points:", error);
        setMessage("Failed to load nodal points.");
      }
    };

    fetchNodalPoints();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userId = sessionStorage.getItem("userId") || localStorage.getItem("userId");
    if (!userId) {
      setMessage("User not logged in.");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.put(`${BASE_URL}/api/Users/edit-profile`, {
        id: userId,
        ...userData,
      });

      if (response.status === 200) {
        setMessage("Profile updated successfully. Awaiting admin approval.");
        setTimeout(() => {
          sessionStorage.clear();
          localStorage.clear();
          navigate("/");
        }, 2000);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage("Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-update-container">
      <div className="user-dashboard-header">
        <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
        <div className="navbar-right">
          <span className="navbar-link" onClick={() => navigate("/BookingDashboard")}>Dashboard</span>
          <span className="navbar-link" onClick={() => navigate("/")}>Logout</span>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-header">
          <MdAccountCircle className="profile-icon" />
          <div className="edit-profile">
          <h2>Edit Profile</h2>
          </div>
        </div>

        {loading && <div className="loading-message"><MdRefresh className="loading-icon" /> Loading...</div>}
        {message && (
          <div className={`message ${message.includes("successfully") ? "success" : "error"}`}>
            {message.includes("successfully") ? <MdSave className="message-icon success-icon" /> : <MdError className="message-icon error-icon" />}
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-group1">
            <label htmlFor="name">Name:</label>
            <input type="text" id="name" name="name" value={userData.name || ""} onChange={handleChange} required className="input-field" />
          </div>
          <div className="form-group2">
            <label htmlFor="mobileNumber">Mobile Number:</label>
            <input type="tel" id="mobileNumber" name="mobileNumber" value={userData.mobileNumber || ""} onChange={handleChange} required className="input-field" />
          </div>
          <div className="form-group3">
            <label htmlFor="address">Address:</label>
            <textarea id="address" name="address" value={userData.address || ""} onChange={handleChange} required className="input-field" />
          </div>
          <div className="form-group4">
            <label htmlFor="nodalPoint">Nodal Point:</label>
            <select id="nodalPoint" name="nodalPoint" value={userData.nodalPoint || ""} onChange={handleChange} required className="input-field">
              <option value="" disabled>Select your nodal point</option>
              {nodalPoints.map((point) => (
                <option key={point.id} value={point.locationName}>{point.locationName}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="save-button">Save Changes</button>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;