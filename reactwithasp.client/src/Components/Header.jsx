import React from "react";
import { useLocation } from "react-router-dom";
import "../assets/styles/Header.css"; // Import the correct header-specific styles


const BASE_URL = 'http://localhost:5182';
const Header = () => {
  const location = useLocation();

  // Check if the current page is AddShift
  const isAddShiftPage = location.pathname === "/add-shift";

  return (
    <div className="navbar">
      <div className="navbar-left">BizMove</div>
      <div className="navbar-right">
        {isAddShiftPage ? (
          <>
            <a href="/AdminDashboard" className="navbar-link">Dashboard</a>
            <a href="/CabBooking" className="navbar-link">CabBooking</a>
            <a href="/nodal-point" className="navbar-link">NodalPoint</a>
            <a href="/login" className="navbar-link">Logout</a>
          </>
        ) : (
          <>
            <a href="/" className="navbar-link">Home</a>
            <a href="/login" className="navbar-link">Login</a>
            <a href="/registration" className="navbar-link">Register</a>
            <a href="/contact" className="navbar-link">Contact</a>
            <a href="/about" className="navbar-link">About Us</a>
          </>
        )}
      </div>
    </div>
  );
};

export default Header;
