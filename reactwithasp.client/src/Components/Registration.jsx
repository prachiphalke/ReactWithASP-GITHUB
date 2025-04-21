import React, { useState, useEffect } from 'react';
import '../assets/styles/registration.css';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, AlertTitle, Snackbar, CircularProgress } from '@mui/material';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

const Registration = () => {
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
  });

  const [errors, setErrors] = useState({
    name: '',
    email: '',
    mobileNumber: '',
    nodalPoint: '',
    customNodalPoint: '',
    address: '',
    password: '',
    confirmPassword: '',
  });

  const [nodalPoints, setNodalPoints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('');
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => {
    const fetchNodalPoints = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/NodalPoint/get-nodal-points`);
        if (!response.ok) {
          throw new Error('Failed to fetch nodal points.');
        }
        const data = await response.json();
        // Add "Other" option to nodal points
        setNodalPoints([...data, { id: 'other', locationName: 'Other' }]);
      } catch (error) {
        setAlertMessage('Error loading nodal points.');
        setAlertType('error');
        setOpenSnackbar(true);
      }
    };
    fetchNodalPoints();
  }, []);


  useEffect(() => {
    let timer;
    if (resendCountdown > 0) {
      timer = setTimeout(() => {
        setResendCountdown(resendCountdown - 1);
      }, 1000);
    } else {
      setResendDisabled(false);
    }
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'name':
        if (!value.trim()) error = 'Full name is required';
        else if (!/^[a-zA-Z\s]{2,50}$/.test(value)) error = 'Name should be 2-50 alphabetic characters';
        break;
      case 'email':
        if (!value.trim()) error = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Invalid email format';
        break;
      case 'mobileNumber':
        if (!value.trim()) error = 'Mobile number is required';
        else if (!/^[0-9]{10}$/.test(value)) error = 'Invalid mobile number (10 digits required)';
        break;
      case 'nodalPoint':
        if (!value) error = 'Please select a nodal point';
        break;
      case 'customNodalPoint':
        if (formData.nodalPoint === 'Other' && !value.trim()) error = 'Custom nodal point is required';
        else if (value && !/^[a-zA-Z0-9\s,.-]{2,100}$/.test(value)) error = 'Invalid nodal point format';
        break;
      case 'address':
        if (!value.trim()) error = 'Address is required';
        else if (value.length < 10) error = 'Address should be at least 10 characters';
        break;
      case 'password':
        if (!value) error = 'Password is required';
        else if (value.length < 8) error = 'Password must be at least 8 characters';
        else if (!/[A-Z]/.test(value)) error = 'Password must contain at least one uppercase letter';
        else if (!/[a-z]/.test(value)) error = 'Password must contain at least one lowercase letter';
        else if (!/[0-9]/.test(value)) error = 'Password must contain at least one number';
        else if (!/[^A-Za-z0-9]/.test(value)) error = 'Password must contain at least one special character';
        break;
      case 'confirmPassword':
        if (!value) error = 'Please confirm your password';
        else if (value !== formData.password) error = 'Passwords do not match';
        break;
      default:
        break;
    }
    
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === "nodalPoint" && value !== "Other" ? { customNodalPoint: "" } : {}),
    }));
    
    if (name !== 'nodalPoint' || value === 'Other') {
      setErrors(prev => ({
        ...prev,
        [name]: validateField(name, value)
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {
      name: validateField('name', formData.name),
      email: validateField('email', formData.email),
      mobileNumber: validateField('mobileNumber', formData.mobileNumber),
      nodalPoint: validateField('nodalPoint', formData.nodalPoint),
      customNodalPoint: validateField('customNodalPoint', formData.customNodalPoint),
      address: validateField('address', formData.address),
      password: validateField('password', formData.password),
      confirmPassword: validateField('confirmPassword', formData.confirmPassword),
    };
    
    setErrors(newErrors);
    
    return !Object.values(newErrors).some(error => error);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setAlertMessage('Please fix the errors in the form');
      setAlertType('error');
      setOpenSnackbar(true);
      return;
    }
  
    setLoading(true);
  
    const payload = {
      name: formData.name,
      email: formData.email,
      mobileNumber: formData.mobileNumber,
      address: formData.address,
      nodalPoint: formData.nodalPoint === 'Other' ? formData.customNodalPoint : formData.nodalPoint,
      password: formData.password,
      confirmPassword: formData.confirmPassword
    };
  
    try {
      const response = await fetch(`${BASE_URL}/api/Users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        // Handle specific error messages from backend
        const errorMsg = data.message || 
                        data.error || 
                        (data.errors ? JSON.stringify(data.errors) : 'Registration failed');
        throw new Error(errorMsg);
      }
  
      setOtpSent(true);
      setAlertMessage('OTP sent to your email.');
      setAlertType('success');
      setOpenSnackbar(true);
      setResendDisabled(true);
      setResendCountdown(300);
    } catch (error) {
      setAlertMessage(error.message || 'An error occurred during registration.');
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
        setResendDisabled(true);
        setResendCountdown(300);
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
        <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
        <div className="navbar-right">
          <Link to="/" className="navbar-link">Home</Link>
          <Link to="/login" className="navbar-link">Login</Link>
          <Link to="/contact" className="navbar-link">Contact</Link>
        </div>
      </div>

      {/* Moved Snackbar here, above the registration form */}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ 
          top: '80px', // Position below the header
          width: '100%',
          maxWidth: '600px',
          left: '50%',
          transform: 'translateX(-50%)'
        }}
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

      <div className="registration-container">
        <div className="registration-box">
          <h2 className="registration-title">Create an Account</h2>

          <form onSubmit={handleSubmit} className="registration-form" noValidate>
            <div className={`form-group reg-full-name ${errors.name ? 'error' : ''}`}>
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={(e) => setErrors(prev => ({...prev, name: validateField('name', e.target.value)}))}
                placeholder="Enter your name"
                required
                disabled={otpSent}
              />
              {errors.name && <span className="error-message1">{errors.name}</span>}
            </div>

            <div className={`form-group reg-address ${errors.email ? 'error' : ''}`}>
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={(e) => setErrors(prev => ({...prev, email: validateField('email', e.target.value)}))}
                placeholder="Enter your email"
                required
                disabled={otpSent}
              />
              {errors.email && <span className="error-message1">{errors.email}</span>}
            </div>

            <div className={`form-group reg-mob ${errors.mobileNumber ? 'error' : ''}`}>
              <label htmlFor="mobileNumber">Mobile Number</label>
              <input
                type="tel"
                id="mobileNumber"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleChange}
                onBlur={(e) => setErrors(prev => ({...prev, mobileNumber: validateField('mobileNumber', e.target.value)}))}
                placeholder="Enter your 10-digit mobile number"
                maxLength="10"
                required
                disabled={otpSent}
              />
              {errors.mobileNumber && <span className="error-message1">{errors.mobileNumber}</span>}
            </div>

            <div className={`form-group reg-add-lab ${errors.address ? 'error' : ''}`}>
              <label htmlFor="address">Address</label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                onBlur={(e) => setErrors(prev => ({...prev, address: validateField('address', e.target.value)}))}
                placeholder="Enter your full address"
                required
                disabled={otpSent}
              />
              {errors.address && <span className="error-message1">{errors.address}</span>}
            </div>

            <div className={`form-group9 ${errors.nodalPoint ? 'error' : ''}`}>
              <label htmlFor="nodalPoint">Select Nodal Point</label>
              <select
                className="nodalPoint"
                name="nodalPoint"
                value={formData.nodalPoint}
                onChange={handleChange}
                onBlur={(e) => setErrors(prev => ({...prev, nodalPoint: validateField('nodalPoint', e.target.value)}))}
                required
                disabled={otpSent}
              >
                <option value="" disabled>Select your nodal point</option>
                {nodalPoints.map((point) => (
                  <option key={point.id} value={point.locationName}>
                    {point.locationName}
                  </option>
                ))}
         
              </select>
              {errors.nodalPoint && <span className="error-message1">{errors.nodalPoint}</span>}
            </div>

            {formData.nodalPoint === 'Other' && (
              <div className={`form-group reg-custom-nodal ${errors.customNodalPoint ? 'error' : ''}`}>
                <label htmlFor="customNodalPoint">Enter Custom Nodal Point</label>
                <input
                  type="text"
                  id="customNodalPoint"
                  name="customNodalPoint"
                  value={formData.customNodalPoint}
                  onChange={handleChange}
                  onBlur={(e) => setErrors(prev => ({...prev, customNodalPoint: validateField('customNodalPoint', e.target.value)}))}
                  placeholder="Enter your custom nodal point"
                  required={formData.nodalPoint === 'Other'}
                  disabled={otpSent}
                />
                {errors.customNodalPoint && <span className="error-message1">{errors.customNodalPoint}</span>}
              </div>
            )}

            <div className={`form-group reg-pass ${errors.password ? 'error' : ''}`}>
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                onBlur={(e) => setErrors(prev => ({...prev, password: validateField('password', e.target.value)}))}
                placeholder="Enter your password"
                required
                disabled={otpSent}
              />
              {errors.password && <span className="error-message1">{errors.password}</span>}
            </div>

            <div className={`form-group ${errors.confirmPassword ? 'error' : ''}`}>
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                onBlur={(e) => setErrors(prev => ({...prev, confirmPassword: validateField('confirmPassword', e.target.value)}))}
                placeholder="Re-enter your password"
                required
                disabled={otpSent}
              />
              {errors.confirmPassword && <span className="error-message1">{errors.confirmPassword}</span>}
            </div>

            {otpSent && (
              <div className="form-group Enter-OTP">
                <label htmlFor="otp">Enter OTP</label>
                <div className="otp-container reg-otp-container">
                  <input
                    type="text"
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter OTP"
                    required
                  />
                  <div className="otp-buttons reg-otp-buttons">
                    <button
                      type="button"
                      className="form-submit-button verify-otp-button reg-verify-otp-button"
                      onClick={handleVerifyOtp}
                      disabled={loading}
                    >
                      {loading ? <CircularProgress size={20} /> : 'Verify OTP'}
                    </button>
                    <button
                      type="button"
                      className="resend-otp-button reg-resend-otp-button"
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
    </div>
  );
};

export default Registration;