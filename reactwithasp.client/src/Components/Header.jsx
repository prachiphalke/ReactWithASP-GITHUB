import React  from "react";
import "../assets/styles/Header.css"; // Import the correct header-specific styles

const Header = () => {
  return (
    <div className="navbar">
      <div className="navbar-left">BizMove</div>
      <div className="navbar-right">
            <a href="/" className="navbar-link">Home</a>
            <a href="/login" className="navbar-link">Login</a>
            <a href="/registeration" className="navbar-link">Register</a>
            <a href="/contact" className="navbar-link">Contact</a>
            <a href="/about" className="navbar-link">About Us</a>
      </div>
    </div>
  );
};

export default Header;
