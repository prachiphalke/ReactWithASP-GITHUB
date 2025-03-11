import React, { useState, useEffect } from 'react';
import '../assets/styles/registration.css';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, AlertTitle, Snackbar, CircularProgress } from '@mui/material';

const BASE_URL = 'http://localhost:5182';
const Registration = () => {
  const shiftCategories = [
    { id: 'normal', name: 'Standard Shifts' },
    { id: 'IT', name: 'Support Rotational Shifts' },
  ];
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobileNumber: '',
    nodalPoint: '',
    customNodalPoint: '',
    address: '',
    password: '',
    confirmPassword: '',
    shiftType: '',
  });

  const [nodalPoints, setNodalPoints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('');
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  // Fetch nodal points
  useEffect(() => {
    const fetchNodalPoints = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/NodalPoint/get-nodal-points`);
        if (!response.ok) {
          throw new Error('Failed to fetch nodal points.');
        }
        const data = await response.json();
        setNodalPoints(data);
      } catch (error) {
        setErrorMessage('Error loading nodal points.');
      }
    };
    fetchNodalPoints();
  }, []);

  // Countdown timer for resend OTP button
  useEffect(() => {
    let timer;
    if (resendCountdown > 0) {
      timer = setTimeout(() => {
        setResendCountdown(resendCountdown - 1);
      }, 1000);
    } else {
      setResendDisabled(false);
    }

    return () => {
      clearTimeout(timer);
    };
  }, [resendCountdown]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.name.trim()) {
      setAlertMessage("Please fill out this field.");
      setAlertType("error");
      setOpenSnackbar(true);
      setLoading(false);
      return;
    }

    if (!formData.nodalPoint) {
      setAlertMessage("Please select an item in the list.");
      setAlertType("error");
      setOpenSnackbar(true);
      setLoading(false);
      return;
    }

    if (!formData.password || !formData.confirmPassword) {
      setAlertMessage("Password fields cannot be empty.");
      setAlertType("error");
      setOpenSnackbar(true);
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setAlertMessage("Passwords do not match.");
      setAlertType("error");
      setOpenSnackbar(true);
      setLoading(false);
      return;
    }

    if (!formData.shiftType) {
      setAlertMessage("Please select a shift type.");
      setAlertType("error");
      setOpenSnackbar(true);
      setLoading(false);
      return;
    }

    // Prepare the payload including the custom nodal point if 'Other' is selected
    const payload = {
      ...formData,
      shiftType: formData.shiftType === 'IT' ? 1 : 0,
      nodalPoint: formData.nodalPoint === 'Other' ? formData.customNodalPoint : formData.nodalPoint,
    };

    try {
      const response = await fetch(`${BASE_URL}/api/Users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setOtpSent(true);
        setAlertMessage('OTP sent to your email.');
        setAlertType('success');
        setOpenSnackbar(true);
        // Start resend cooldown
        setResendDisabled(true);
        setResendCountdown(60); // 60 seconds cooldown
      } else {
        setAlertMessage(data.message || data.error || 'Registration failed.');
        setAlertType('error');
        setOpenSnackbar(true);
      }
    } catch (error) {
      setAlertMessage('An error occurred during registration.');
      setAlertType('error');
      setOpenSnackbar(true);
    }

    setLoading(false);
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      setAlertMessage("Please enter the OTP.");
      setAlertType("error");
      setOpenSnackbar(true);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/api/Users/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, otpCode: otp }),
      });

      const data = await response.json();

      if (response.ok) {
        setOtpVerified(true);
        setAlertMessage('OTP verified! Registration complete.');
        setAlertType('success');
        setOpenSnackbar(true);
        setTimeout(() => navigate('/login'), 1500);
      } else {
        setAlertMessage(data.message || 'OTP verification failed.');
        setAlertType('error');
        setOpenSnackbar(true);
      }
    } catch (error) {
      setAlertMessage('An error occurred during OTP verification.');
      setAlertType('error');
      setOpenSnackbar(true);
    }

    setLoading(false);
  };



  const handleResendOtp = async () => {
    setResendLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/api/Users/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await response.json();

      if (response.ok) {
        setAlertMessage('New OTP sent to your email.');
        setAlertType('success');
        setOpenSnackbar(true);
        // Start resend cooldown
        setResendDisabled(true);
        setResendCountdown(60); // 60 seconds cooldown
      } else {
        setAlertMessage(data.message || 'Failed to resend OTP.');
        setAlertType('error');
        setOpenSnackbar(true);
      }
    } catch (error) {
      setAlertMessage('An error occurred while resending OTP.');
      setAlertType('error');
      setOpenSnackbar(true);
    }

    setResendLoading(false);
  };

  const handleCloseSnackbar = () => setOpenSnackbar(false);

  return (
    <div className='app-container'>
      <div className="user-dashboard-header">
        <div className="navbar-left-logo">BizMove</div>
        <div className="navbar-right">
          <Link to="/" className="navbar-link">Home</Link>
          <Link to="/login" className="navbar-link">Login</Link>
          <Link to="/contact" className="navbar-link">Contact</Link>
        </div>
      </div>

      <div className="registration-container">
        <div className="registration-box">
          <h2 className="registration-title">Create an Account</h2>

          {/* Shift Section */}
          <div className="form-group">
            <label htmlFor="shiftType"><h5 className='reg-sel-shift'>Select Shift Type</h5></label>
            <select
              id="shiftType"
              name="shiftType"
              value={formData.shiftType}
              onChange={handleChange}
              required
              disabled={otpSent}
            >
              <option value="" disabled >Choose a shift type</option>
              {shiftCategories.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSubmit} className="registration-form">
            <div className="form-group full-name">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
                disabled={otpSent}
              />
            </div>

            <div className="form-group reg-address">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                disabled={otpSent}
              />
            </div>

            <div className="form-group reg-mob">
              <label htmlFor="mobileNumber">Mobile Number</label>
              <input
                type="text"
                id="mobileNumber"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleChange}
                placeholder="Enter your mobile number"
                required
                disabled={otpSent}
              />
            </div>
            <div className="form-group reg-add-lab">
              <label htmlFor="address">Address</label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your address"
                required
                disabled={otpSent}
              />
            </div>

            <div className="form-group">
              <label htmlFor="nodalPoint">Select Nodal Point</label>
              <select
                className="nodalPoint"
                name="nodalPoint"
                value={formData.nodalPoint}
                onChange={handleChange}
                required
                disabled={otpSent}
              >
                <option value="" disabled className='reg-nodal-drop'>Select your nodal point</option>
                {nodalPoints.map((point) => (
                  <option key={point.id} value={point.locationName}>
                    {point.locationName}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>

            {formData.nodalPoint === 'Other' && (
              <div className="form-group reg-custom-nodal">
                <label htmlFor="customNodalPoint" >Enter Custom Nodal Point</label>
                <input
                  type="text"
                  id="customNodalPoint"
                  name="customNodalPoint"
                  value={formData.customNodalPoint}
                  onChange={handleChange}
                  placeholder="Enter your custom nodal point"
                  required
                  disabled={otpSent}
                />
              </div>
            )}

            <div className="form-group reg-pass">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                disabled={otpSent}
              />
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                required
                disabled={otpSent}
              />
            </div>

            {otpSent && (
              <div className="form-group Enter-OTP">
                <label htmlFor="otp">Enter OTP</label>
                <div className="otp-container">
                  <input
                    type="text"
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter OTP"
                    required
                  />
                  <div className="otp-buttons">
                    <button
                      type="button"
                      className="form-submit-button verify-otp-button"
                      onClick={handleVerifyOtp}
                      disabled={loading}
                    >
                      {loading ? <CircularProgress size={20} /> : 'Verify OTP'}
                    </button>
                    <button
                      type="button"
                      className="resend-otp-button"
                      onClick={handleResendOtp}
                      disabled={resendDisabled || resendLoading}
                    >
                      {resendLoading ? <CircularProgress size={20} /> :
                        resendDisabled ? `Resend OTP (${resendCountdown}s)` : 'Resend OTP'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {errorMessage && <p className="form-error">{errorMessage}</p>}

            {!otpSent && (
              <button type="submit" className="form-submit-button-reg" disabled={loading}>
                {loading ? <CircularProgress size={20} /> : 'Sign up'}
              </button>
            )}
          </form>

          <p className="form-footer-reg">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>

      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={alertType}
          sx={{ width: '100%' }}
        >
          <AlertTitle>{alertType === 'error' ? 'Error' : 'Success'}</AlertTitle>
          {alertMessage}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default Registration;