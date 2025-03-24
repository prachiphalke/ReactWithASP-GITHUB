// RoleSelection.js

import React from 'react';
import '../assets/styles/RoleSelection.css';

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

const RoleSelection = ({ setUserRole }) => {
  return (
    <div className="role-selection">
      <h2>Select Your Role</h2>
      <button onClick={() => setUserRole("admin")} className="role-btn">
        Admin Login
      </button>
      <button onClick={() => setUserRole("user")} className="role-btn">
        User Login
      </button>
    </div>
  );
};

export default RoleSelection;
