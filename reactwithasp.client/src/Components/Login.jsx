import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Alert, AlertTitle, Snackbar, CircularProgress } from '@mui/material';
import '../assets/styles/Login.css';

const BASE_URL = 'http://localhost:5182';
const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState(null);
  const [alertType, setAlertType] = useState('');
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [role, setRole] = useState('user');
  const [isRejected, setIsRejected] = useState(false);
  const [rejectedEmail, setRejectedEmail] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlertMessage(null);
    setIsRejected(false);

    const loginData = { email, password, role };
    console.log('Login Data:', loginData);

    try {
      const response = await fetch(`${BASE_URL}/api/Login/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        console.log('Response from backend:', data);

        // Handle rejection case first, regardless of response status
        if (data.isRejected) {
          setIsRejected(true);
          setRejectedEmail(email);
          setAlertType('error');
          setAlertMessage('Your registration was rejected. You can re-register with updated information.');
          setOpenSnackbar(true);
          setLoading(false);
          return; // Exit early
        }

        // Then handle other error cases
        if (!response.ok) {
          const errors = data.errors ? Object.values(data.errors).flat().join(", ") : "Unexpected error occurred";
          throw new Error(errors);
        }

        // Success case
        if (data.userId && data.userName) {
          localStorage.setItem('userId', data.userId);
          localStorage.setItem('isAdmin', data.isAdmin);
          localStorage.setItem('username', data.userName);
          localStorage.setItem('email', email);

          setAlertType('success');
          setAlertMessage(data.isAdmin ? 'Admin login successful!' : 'Login successful!');
          setTimeout(() => {
            if (data.shiftType === "IT") {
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
      } else {
        const errorText = await response.text();
        throw new Error(errorText || 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      setAlertType('error');
      setAlertMessage(error.message === 'Invalid credentials' ? 'User Not Found' : error.message || 'An error occurred. Please try again later.');
      console.error('Login error:', error);
    } finally {
      setOpenSnackbar(true);
      setLoading(false);
    }
  };

  const handleReRegister = async () => {
    setLoading(true);
    try {
      console.log("Starting re-registration process for email:", email);
      
      // Step 1: Get registration details
      console.log("Fetching registration details from:", `${BASE_URL}/api/Users/get-registration-details/${email}`);
      const detailsResponse = await fetch(`${BASE_URL}/api/Users/get-registration-details/${email}`);
      
      console.log("Details response status:", detailsResponse.status);
      
      if (!detailsResponse.ok) {
        const errorText = await detailsResponse.text();
        console.error('Details response error:', errorText);
        throw new Error('Could not retrieve your registration details. Please try again.');
      }
      
      const detailsData = await detailsResponse.text();
      console.log("Registration details retrieved:", detailsData.substring(0, 100) + "...");
      
      // Step 2: Send OTP for re-registration
      console.log("Sending OTP request to:", `${BASE_URL}/api/Users/send-otp-re-registration`);
      console.log("Request body:", JSON.stringify({ email }));
      
      const otpResponse = await fetch(`${BASE_URL}/api/Users/send-otp-re-registration`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': '*/*'
        },
        body: JSON.stringify({ email }),
      });
  
      console.log("OTP response received. Status:", otpResponse.status);
      console.log("Response headers:", Object.fromEntries([...otpResponse.headers]));
      
      if (!otpResponse.ok) {
        const errorText = await otpResponse.text();
        console.error('OTP response error:', errorText);
        throw new Error(errorText || 'Failed to start re-registration process. Please try again.');
      }
      
      const responseText = await otpResponse.text();
      console.log('OTP response text:', responseText);
      
      // Success path
      setAlertType('success');
      setAlertMessage('Re-registration process started. Please check your email for OTP.');
      
      setTimeout(() => {
        console.log("Navigating to re-register page with email:", email);
        navigate('/re-register', { state: { email } });
      }, 1500);
    } catch (error) {
      console.error('Re-registration detailed error:', error);
      console.error('Error stack:', error.stack);
      setAlertType('error');
      setAlertMessage(error.message || 'An error occurred while sending OTP.');
    } finally {
      setOpenSnackbar(true);
      setLoading(false);
    }
  };
  
  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  return (
    <div className='app-container'>
      <div className="user-dashboard-header">
        <div className="navbar-left-logo">BizMove</div>
        <div className="navbar-right">
          <a href="/" className="navbar-link">Home</a>
          <a href="/registration" className="navbar-link">Register</a>
          <a href="/contact" className="navbar-link">Contact</a>
        </div>
      </div>

      <div className="login-background">
        <div className="login-card">
          <h2>{role.toUpperCase()} LOGIN</h2>
          <div className="role-selector">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="role-dropdown"
            >
              <option value="user">Employee</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label className="login-email">Email</label>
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

          {isRejected && (
            <div className="rejected-user-section">
              <p className="rejected-message">Your registration was rejected by the admin.</p>
              <button className="re-register-btn" onClick={handleReRegister} disabled={loading}>
                {loading ? <CircularProgress size={20} /> : 'Re-Register with Updated Information'}
              </button>
            </div>
          )}

          <p className="register-link">
            <div className="account">
              Don't have an account? <Link to="/registration">Register</Link>
            </div>
          </p>
          <p className="forgot-password">
            <Link to="/forgot-password">Forgot Password?</Link>
          </p>
        </div>

        <Snackbar
          open={openSnackbar}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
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