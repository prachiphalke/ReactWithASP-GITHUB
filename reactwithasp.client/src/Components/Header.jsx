import React from "react";
import { useLocation } from "react-router-dom";
import "../assets/styles/Header.css"; 


const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;
const Header = () => {
  const location = useLocation();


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
          </>
        )}
      </div>
    </div>
  );
};

export default Header;
