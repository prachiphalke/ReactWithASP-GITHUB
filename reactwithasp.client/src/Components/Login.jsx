import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Alert, AlertTitle, Snackbar, CircularProgress } from '@mui/material';
import '../assets/styles/Login.css';


const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState(null);
  const [alertType, setAlertType] = useState('');
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [role, setRole] = useState('user'); // Correctly declare the role state
  const navigate = useNavigate();
  // const [shiftCategory, setShiftCategory] = useState('normal'); // New state for shift selection
 

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlertMessage(null);

    const loginData = { email, password, role };
    console.log('Login Data:', loginData);


    try {
        const response = await fetch('https://localhost:7160/api/Login/login', {
        
          method: 'POST', 
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();
      console.log('Response from backend:', data);

      if (!response.ok) {
        // Handle 400+ response codes
        const errors = data.errors ? Object.values(data.errors).flat().join(", ") : "Unexpected error occurred";
        throw new Error(errors);
      }

      if (data.userId && data.userName) {
        // Save to localStorage
        localStorage.setItem('userId', data.userId);
        localStorage.setItem('isAdmin', data.isAdmin);
        localStorage.setItem('username', data.userName);
  
        // Show success message and navigate
        setAlertType('success');
        setAlertMessage(data.isAdmin ? 'Admin login successful!' : 'Login successful!');
  
        // Navigate based on role and shift category
        setTimeout(() => {
          if (data.shiftType === "IT") { // Adjusted comparison
            navigate('/ITShiftDashboard');
          } else if (role === 'admin') {
            navigate('/AdminDashboard');
          } else {
            navigate('/UserDashboard');
          }
        }, 1500);
      } else {
        setAlertType('error');
        setAlertMessage('Invalid credentials. Please try again.');
      }
    } catch (error) {
      setAlertType('error');
      setAlertMessage(error.message || 'An error occurred. Please try again later.');
      console.error('Login error:', error);
    } finally {
      setOpenSnackbar(true);
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);  // Close the Snackbar after timeout
  };


  return (
    <div className='app-container'>
     
     
     <div className="user-dashboard-header">
        <div className="navbar-left-logo">BizMove</div>
        <div className="navbar-right">
        <a href="/" className="navbar-link">Home</a>
        <a href="/registeration" className="navbar-link">Register</a>
            <a href="/contact" className="navbar-link">Contact</a>
            <a href="/about" className="navbar-link">About Us</a>
          
        </div>
      </div>


    <div className="login-background">
      <div className="login-card">
        <h2>{role.toUpperCase()} LOGIN</h2>

        {/* Dropdown for role selection */}
        <div className="role-selector">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="role-dropdown"
>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

        {/* Dropdown for shift selection
        <div className="shift-selector">
            <select 
              value={shiftCategory} 
              onChange={(e) => setShiftCategory(e.target.value)} 
              className="shift-dropdown"
            >
              <option value="Normal">Normal Shift</option>
              <option value="IT">IT Shift</option>
            </select>
          </div> */}

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
          <div className="login-field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : 'Login'}
          </button>
        </form>
        <p className="register-link">
          <div className="account">
            Don't have an account? <Link to="/registeration">Register</Link>
          </div>
        </p>
      </div>

      {/* Snackbar positioned at the top of the page */}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={1000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}  // Position at top-center
        className="custom-snackbar"
      >
        <Alert onClose={handleCloseSnackbar} severity={alertType} sx={{ width: '500px' }}>
          <AlertTitle>{alertType === 'success' ? 'Success' : 'Error'}</AlertTitle>
          {alertMessage}
        </Alert>
      </Snackbar>
    </div>
  </div>
  );
};

export default Login;
