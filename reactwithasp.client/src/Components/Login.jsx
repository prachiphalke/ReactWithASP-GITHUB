import React, { useState } from 'react';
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

        if (!response.ok) {
          if (data.isRejected) {
            setIsRejected(true); 
            setAlertType('error');
            setAlertMessage('Your registration was rejected. You can re-register.');
            return;
          }

          const errors = data.errors ? Object.values(data.errors).flat().join(", ") : "Unexpected error occurred";
          throw new Error(errors);
        }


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
      const response = await fetch(`${BASE_URL}/api/Login/re-register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (response.ok) {
        setAlertType('success');
        setAlertMessage(data.message || 'Re-registration started. Verify OTP.');
        
        // Redirect to registration with pre-filled details
        setTimeout(() => {
          navigate('/registration', { state: { email } });
        }, 1500);
      } else {
        throw new Error(data.message || 'Re-registration failed. Please try again.');
      }
    } catch (error) {
      setAlertType('error');
      setAlertMessage(error.message);
      console.error('Re-registration error:', error);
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
            <button className="re-register-btn" onClick={handleReRegister} disabled={loading}>
              {loading ? <CircularProgress size={20} /> : 'Re-Register'}
            </button>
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
          autoHideDuration={1000}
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