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
    email: "",
    mobileNumber: "",
    address: "",
    nodalPoint: "",
    customNodalPoint: "",
  });
  const [nodalPoints, setNodalPoints] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [error, setError] = useState(null);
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
        setError(error);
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

    // Prepare the data to match what the backend expects
    const finalNodalPoint = userData.nodalPoint === "Other" 
      ? userData.customNodalPoint 
      : userData.nodalPoint;
    
    // Create request data with all required fields
    const requestData = {
      id: userId,
      name: userData.name,
      email: userData.email,
      mobileNumber: userData.mobileNumber,
      address: userData.address,
      nodalPoint: finalNodalPoint,
      // Adding status field to indicate this is a new update request
      status: "Pending" // This helps admin identify new requests
    };

    console.log("Sending data to backend:", requestData);

    try {
      setLoading(true);
      setMessage("");
      
      // Add priority flag to the request data to ensure it appears at the top
      const requestDataWithPriority = {
        ...requestData,
        priority: true,
        requestDate: new Date().toISOString() // Add current timestamp to sort by most recent
      };
      
      const response = await axios.put(`${BASE_URL}/api/Users/edit-profile`, requestDataWithPriority, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 200) {
        setMessage("Profile updated successfully. Awaiting admin approval.");
        // Store the updated nodal point
        sessionStorage.setItem("nodalPoint", finalNodalPoint);
        
        setTimeout(() => {
          sessionStorage.clear();
          localStorage.clear();
          navigate("/");
        }, 2000);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      
      // More detailed error reporting
      if (error.response) {
        // The server responded with a status code outside the 2xx range
        console.log("Error response data:", error.response.data);
        console.log("Error response status:", error.response.status);
        console.log("Error response headers:", error.response.headers);
        setMessage(`Error (${error.response.status}): ${error.response.data?.message || "Failed to update profile."}`);
      } else if (error.request) {
        // The request was made but no response was received
        console.log("Error request:", error.request);
        setMessage("No response received from server. Please check your connection.");
      } else {
        // Something happened in setting up the request
        setMessage(`Error: ${error.message}`);
      }
      
      setError(error);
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

        {error && (
          <div className="debug-info">
            <details>
              <summary>Debug Information</summary>
              <pre>{JSON.stringify(error.response?.data || error.message, null, 2)}</pre>
            </details>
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
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={userData.email || ""}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="Enter your email address"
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