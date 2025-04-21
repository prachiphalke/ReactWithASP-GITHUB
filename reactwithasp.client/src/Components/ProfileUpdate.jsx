import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../assets/styles/ProfileUpdate.css";
import BizMoveLogo from "../assets/images/BizMoveLogo.png";
import { MdAccountCircle, MdSave, MdRefresh, MdError } from 'react-icons/md';

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

const EditProfile = () => {
  const [userData, setUserData] = useState({
    id: "",
    name: "",
    mobileNumber: "",
    address: "",
    nodalPoint: "",
    customNodalPoint: "",
  });
  const [nodalPoints, setNodalPoints] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const navigate = useNavigate();

  const userId = sessionStorage.getItem("userId") || localStorage.getItem("userId");

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin') === 'true';

    if (!userId) {
      setMessage("User not logged in.");
      navigate('/login');
      return;
    }

    if (isAdmin) {
      navigate('/AdminDashboard');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch both user data and nodal points in parallel
        const [userResponse, nodalPointsResponse] = await Promise.all([
          axios.get(`${BASE_URL}/api/Users/${userId}`),
          axios.get(`${BASE_URL}/api/NodalPoint/get-nodal-points`)
        ]);

        if (userResponse?.data?.success) {
          const userNodalPoint = userResponse.data.data.nodalPoint;
          const predefinedPoints = nodalPointsResponse.data || [];
          
          // Check if user's nodal point exists in predefined points
          const isCustomPoint = !predefinedPoints.some(
            point => point.locationName === userNodalPoint
          );

          setUserData({
            ...userResponse.data.data,
            nodalPoint: isCustomPoint ? "Other" : userNodalPoint,
            customNodalPoint: isCustomPoint ? userNodalPoint : ""
          });

          // Add "Other" option to nodal points if it's not already there
          const pointsWithOther = [...predefinedPoints];
          if (!predefinedPoints.some(point => point.locationName === "Other")) {
            pointsWithOther.push({ id: "other", locationName: "Other" });
          }
          
          setNodalPoints(pointsWithOther);
          sessionStorage.setItem("nodalPoint", userNodalPoint);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setMessage("Failed to load profile data.");
      } finally {
        setLoading(false);
        setInitialLoad(false);
      }
    };

    fetchData();
  }, [userId, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setUserData(prev => ({
      ...prev,
      [name]: value,
      ...(name === "nodalPoint" && value !== "Other" ? { customNodalPoint: "" } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      setMessage("User not logged in.");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.put(`${BASE_URL}/api/Users/edit-profile`, {
        id: userId,
        name: userData.name,
        mobileNumber: userData.mobileNumber,
        address: userData.address,
        nodalPoint: userData.nodalPoint === "Other" 
          ? userData.customNodalPoint 
          : userData.nodalPoint,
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
      setMessage(error.response?.data?.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoad) {
    return <div className="loading-message"><MdRefresh className="loading-icon" /> Loading...</div>;
  }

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
          <h2>Edit Profile</h2>
        </div>

        {loading && <div className="loading-message"><MdRefresh className="loading-icon" /> Loading...</div>}
        {message && (
          <div className={`message ${message.includes("successfully") ? "success" : "error"}`}>
            {message.includes("successfully") ? <MdSave className="message-icon success-icon" /> : <MdError className="message-icon error-icon" />}
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={userData.name || ""}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="Enter your full name"
            />
          </div>
          <div className="form-group">
            <label htmlFor="mobileNumber">Mobile Number</label>
            <input
              type="tel"
              id="mobileNumber"
              name="mobileNumber"
              value={userData.mobileNumber || ""}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="Enter your mobile number"
            />
          </div>
          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              name="address"
              value={userData.address || ""}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="Enter your address"
            />
          </div>
          <div className="form-group label">
            <label htmlFor="nodalPoint">Nodal Point</label>
            <select
              id="nodalPoint"
              name="nodalPoint"
              value={userData.nodalPoint || ""}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="" disabled>Select your primary service location</option>
              {nodalPoints.map((point) => (
                <option key={point.id} value={point.locationName}>{point.locationName}</option>
              ))}
            </select>
          </div>

          {userData.nodalPoint === "Other" && (
            <div className="form-group">
              <label htmlFor="customNodalPoint">Custom Nodal Point</label>
              <input
                type="text"
                id="customNodalPoint"
                name="customNodalPoint"
                value={userData.customNodalPoint || ""}
                onChange={handleChange}
                required
                disabled={loading}
                placeholder="Enter your custom nodal point"
              />
            </div>
          )}

          <button type="submit" className="save-button" disabled={loading}>
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;