import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Alert, AlertTitle, Snackbar, CircularProgress } from '@mui/material';
import '../assets/styles/Login.css';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;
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
  const [errors, setErrors] = useState({
    email: '',
    password: '',
    role: ''
  });
  const navigate = useNavigate();

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      email: '',
      password: '',
      role: ''
    };

    if (!email) {
      newErrors.email = 'Please Enter Your valid email id';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please Enter Your valid email id';
      isValid = false;
    }

    if (!password) {
      newErrors.password = 'Please enter your password';
      isValid = false;
    }

    if (!role) {
      newErrors.role = 'Please select your role';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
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

        if (data.isRejected) {
          setIsRejected(true);
          setRejectedEmail(email);
          setAlertType('error');
          setAlertMessage('Your registration was rejected. You can re-register with updated information.');
          setOpenSnackbar(true);
          setLoading(false);
          return; 
        }

        if (!response.ok) {
          const errors = data.errors ? Object.values(data.errors).flat().join(", ") : "Unexpected error occurred";
          throw new Error(errors);
        }

        if (data.userId && data.userName) {
          localStorage.setItem('userId', data.userId);
          localStorage.setItem('isAdmin', data.isAdmin.toString()); 
          localStorage.setItem('username', data.userName);
          localStorage.setItem('email', email);

          setAlertType('success');
          setAlertMessage(data.isAdmin ? 'Admin login successful!' : 'Login successful!');
          setTimeout(() => {
            navigate(data.isAdmin ? '/AdminDashboard' : '/BookingDashboard');
          }, 1500);
        } else {
          setAlertType('error');
          setAlertMessage('Your account is pending admin approval. Please check back later or contact support for assistance.');
        }
      } else {
        const errorText = await response.text();
        throw new Error(errorText || 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      const message = error.message.toLowerCase();
    
      if (message.includes('invalid') || message.includes('unauthorized')) {
        setAlertType('error');
        setAlertMessage('Incorrect email or password. Please try again.');
      } else if (message.includes('access denied')) {
        setAlertType('error');
        setAlertMessage('Access not granted. Please contact the administrator.');
      } else {
        setAlertType('error');
        setAlertMessage('An unexpected error occurred. Please try again later.');
      }
    
      console.error('Login error:', error);
    } finally {
      setOpenSnackbar(true);
      setLoading(false);
    }}
    
  const handleReRegister = async () => {
    setLoading(true);
    try {
      console.log("Starting re-registration process for email:", email);
      
      setAlertType('info');
      setAlertMessage('Redirecting to re-registration page...');
      setOpenSnackbar(true);
      
      setTimeout(() => {
        navigate('/re-register', { state: { email } });
      }, 1500);
      
    } catch (error) {
      console.error('Re-registration error:', error);
      setAlertType('error');
      setAlertMessage('An error occurred. Please try again later.');
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  // Get the alert style based on type
  const getAlertStyle = (type) => {
    switch(type) {
      case 'success':
        return { bgcolor: '#4caf50', color: '#fff' };
      case 'error':
        return { bgcolor: '#d32f2f', color: '#fff' };  // Changed from light pink to dark red
      case 'info':
        return { bgcolor: '#2196f3', color: '#fff' };
      default:
        return { bgcolor: '#f5f5f5', color: '#333' };
    }
  };

  return (
    <div className='app-container'>
      <div className="user-dashboard-header">
        <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
        <div className="navbar-right">
          <a href="/" className="navbar-link">Home</a>
          <a href="/registration" className="navbar-link">Register</a>
          <a href="/contact" className="navbar-link">Contact</a>
        </div>
      </div>

      <div className="login-background">
        <div className="login-card">
          <h2 className="login-title">Welcome Back</h2>
          <p className="login-subtitle">Sign in to your BizMove account</p>
          
          <div className="login-role-selector">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={`login-role-dropdown ${errors.role ? 'login-input-error' : ''}`}
            >
              <option value="user">Employee</option>
              <option value="admin">Admin</option>
            </select>
            {errors.role && <div className="login-error-message">{errors.role}</div>}
          </div>

          <form onSubmit={handleSubmit} noValidate className="login-form">
            <div className="login-field">
              <label className="login-label1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({...errors, email: ''});
                }}
                className={`login-input ${errors.email ? 'login-input-error' : ''}`}
                placeholder="Enter your email"
              />
              {errors.email && <div className="login-error-message">{errors.email}</div>}
            </div>
            <div className="login-field">
              <label className="login-label2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({...errors, password: ''});
                }}
                className={`login-input ${errors.password ? 'login-input-error' : ''}`}
                placeholder="Enter your password"
              />
              {errors.password && <div className="login-error-message">{errors.password}</div>}
            </div>
            
            <div className="login-forgot-password">
              <Link to="/forgot-password" className="login-link">Forgot password?</Link>
            </div>
            
            <button type="submit" className="login-submit-btn" disabled={loading}>
              {loading ? <CircularProgress size={20} /> : 'Sign in'}
            </button>
          </form>

          {isRejected && (
            <div className="login-rejected-section">
              <p className="login-rejected-message">Your registration was rejected by the admin.</p>
              <button className="login-re-register-btn" onClick={handleReRegister} disabled={loading}>
                {loading ? <CircularProgress size={20} /> : 'Re-Register with Updated Information'}
              </button>
            </div>
          )}

          <div className="login-register-link">
            Don't have an account? <Link to="/registration" className="login-link">Register</Link>
          </div>
        </div>

        <Snackbar
          open={openSnackbar}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          className="login-custom-snackbar"
        >
          <Alert 
            onClose={handleCloseSnackbar} 
            severity={alertType} 
            sx={getAlertStyle(alertType)}
          >
            <AlertTitle>
              {alertType === 'success' ? 'Success' : alertType === 'info' ? 'Info' : 'Error'}
            </AlertTitle>
            {alertMessage}
          </Alert>
        </Snackbar>
      </div>
    </div>
  );
};

export default Login;