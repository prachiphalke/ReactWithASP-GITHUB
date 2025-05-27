import React, { useState, useEffect } from 'react';
import '../assets/styles/registration.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Alert, AlertTitle, Snackbar, CircularProgress } from '@mui/material';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

const ReRegistration = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [step, setStep] = useState('email'); 
    const [otpCooldown, setOtpCooldown] = useState(0);
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');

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

    const [errors, setErrors] = useState({});
    const [nodalPoints, setNodalPoints] = useState([]);
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('');
    const [openSnackbar, setOpenSnackbar] = useState(false);

    useEffect(() => {
        if (location.state && location.state.email) {
            setEmail(location.state.email);
            fetchUserDetails(location.state.email);
        }
    }, [location]);

    useEffect(() => {
        const fetchNodalPoints = async () => {
            try {
                const response = await fetch(`${BASE_URL}/api/NodalPoint/get-nodal-points`);
                if (response.ok) {
                    const data = await response.json();
                    setNodalPoints(data);
                }
            } catch (error) {
                console.error('Error loading nodal points:', error);
            }
        };
        fetchNodalPoints();
    }, []);

    useEffect(() => {
        let timer;
        if (otpCooldown > 0) {
            timer = setTimeout(() => setOtpCooldown(otpCooldown - 1), 1000);
        }
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [otpCooldown]);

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
        
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: validateField(name, value)
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        // Validate all required fields
        const fieldsToValidate = ['name', 'email', 'mobileNumber', 'nodalPoint', 'address', 'password', 'confirmPassword'];
        
        fieldsToValidate.forEach(field => {
            const error = validateField(field, formData[field]);
            if (error) newErrors[field] = error;
        });
        
        // Validate custom nodal point if "Other" is selected
        if (formData.nodalPoint === 'Other') {
            const customError = validateField('customNodalPoint', formData.customNodalPoint);
            if (customError) newErrors.customNodalPoint = customError;
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const fetchUserDetails = async (emailToFetch) => {
        if (!emailToFetch) return;

        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/users/get-registration-details/${emailToFetch}`);
            if (!response.ok) {
                throw new Error('Failed to fetch user details.');
            }

            const data = await response.json();
            
            // Only set the fields we need, excluding any extra fields like shiftId
            setFormData({
                name: data.name || '',
                email: emailToFetch,
                mobileNumber: data.mobileNumber || '',
                nodalPoint: data.nodalPoint || '',
                customNodalPoint: data.customNodalPoint || '',
                address: data.address || '',
                password: '',
                confirmPassword: '',
            });

            setStep('details');
        } catch (error) {
            console.error("Error fetching user details:", error);
            setAlertMessage(`Error loading user details: ${error.message}`);
            setAlertType('error');
            setOpenSnackbar(true);
        } finally {
            setLoading(false);
        }
    };

    const handleEmailSubmit = (e) => {
        e.preventDefault();
        
        const emailError = validateField('email', email);
        if (emailError) {
            setErrors({ email: emailError });
            setAlertMessage(emailError);
            setAlertType('error');
            setOpenSnackbar(true);
            return;
        }

        fetchUserDetails(email.trim());
    };

    // SEND OTP FUNCTION - Separate from re-register
    const handleSendOTP = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            setAlertMessage('Please fix the errors in the form');
            setAlertType('error');
            setOpenSnackbar(true);
            return;
        }

        setLoading(true);
        console.log("Sending OTP...");

        try {
            const finalNodalPoint = formData.nodalPoint === 'Other' ? formData.customNodalPoint : formData.nodalPoint;

            const payload = {
                name: formData.name,
                email: formData.email,
                mobileNumber: formData.mobileNumber,
                nodalPoint: finalNodalPoint,
                customNodalPoint: formData.nodalPoint === 'Other' ? formData.customNodalPoint : '',
                address: formData.address,
                password: formData.password,
                confirmPassword: formData.confirmPassword,
                otpCode: ""
            };

            console.log("OTP Payload:", payload);

            const response = await fetch(`${BASE_URL}/api/users/send-otp-re-registration`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            console.log("OTP Response status:", response.status);

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || 'Failed to send OTP.');
            }

            setOtpSent(true);
            setOtpCooldown(300);
            setAlertMessage('OTP sent to your email. Please enter it below to complete re-registration.');
            setAlertType('success');
            setOpenSnackbar(true);

        } catch (error) {
            console.error("Send OTP error:", error);
            setAlertMessage(error.message || 'Failed to send OTP.');
            setAlertType('error');
            setOpenSnackbar(true);
        } finally {
            setLoading(false);
        }
    };

    // RE-REGISTER FUNCTION - Separate and simple
    const handleReRegister = async (e) => {
        e.preventDefault();
        
        if (!otp.trim()) {
            setAlertMessage('Please enter the OTP');
            setAlertType('error');
            setOpenSnackbar(true);
            return;
        }

        setLoading(true);
        console.log("=== CALLING RE-REGISTER ENDPOINT ===");

        try {
            const finalNodalPoint = formData.nodalPoint === 'Other' ? formData.customNodalPoint : formData.nodalPoint;

            const payload = {
                name: formData.name,
                email: formData.email,
                mobileNumber: formData.mobileNumber,
                nodalPoint: finalNodalPoint,
                customNodalPoint: formData.nodalPoint === 'Other' ? formData.customNodalPoint : '',
                address: formData.address,
                password: formData.password,
                confirmPassword: formData.confirmPassword,
                otpCode: otp.trim()
            };

            console.log("Re-register Payload:", payload);

            const response = await fetch(`${BASE_URL}/api/users/re-register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            console.log("Re-register Response status:", response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.log("Re-register Error response:", errorText);
                throw new Error(errorText || 'Re-registration failed.');
            }

            setStep('verified');
            setAlertMessage('Re-registration successful! Your application is pending approval.');
            setAlertType('success');
            setOpenSnackbar(true);

            setTimeout(() => {
                navigate('/login');
            }, 3000);

        } catch (error) {
            console.error("Re-register error:", error);
            setAlertMessage(error.message || 'Re-registration failed.');
            setAlertType('error');
            setOpenSnackbar(true);
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (otpCooldown > 0) return;

        setResendLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/users/resend-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email }),
            });

            if (!response.ok) {
                throw new Error('Failed to resend OTP.');
            }

            setOtpCooldown(300);
            setAlertMessage('OTP resent to your email.');
            setAlertType('success');
            setOpenSnackbar(true);
        } catch (error) {
            console.error("Resend OTP error:", error);
            setAlertMessage('Failed to resend OTP.');
            setAlertType('error');
            setOpenSnackbar(true);
        } finally {
            setResendLoading(false);
        }
    };

    const handleCloseSnackbar = () => setOpenSnackbar(false);

    const renderEmailStep = () => (
        <form onSubmit={handleEmailSubmit} className="registration-form">
            <div className={`form-group reg-address ${errors.email ? 'error' : ''}`}>
                <label htmlFor="email">Enter your email to re-register</label>
                <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                />
                {errors.email && <span className="error-message1">{errors.email}</span>}
            </div>
            <button type="submit" className="form-submit-button-reg" disabled={loading}>
                {loading ? <CircularProgress size={20} /> : 'Continue'}
            </button>
        </form>
    );

    const renderDetailsStep = () => {
        if (!otpSent) {
            // Show form to send OTP
            return (
                <form onSubmit={handleSendOTP} className="registration-form">
                    <div className={`form-group full-name ${errors.name ? 'error' : ''}`}>
                        <label htmlFor="name">Full Name</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your name"
                            required
                        />
                        {errors.name && <span className="error-message1">{errors.name}</span>}
                    </div>

                    <div className="form-group reg-address">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            readOnly
                            className="readonly-input re-reg-readonly-input"
                        />
                    </div>

                    <div className={`form-group reg-mob ${errors.mobileNumber ? 'error' : ''}`}>
                        <label htmlFor="mobileNumber">Mobile Number</label>
                        <input
                            type="tel"
                            id="mobileNumber"
                            name="mobileNumber"
                            value={formData.mobileNumber}
                            onChange={handleChange}
                            placeholder="Enter your 10-digit mobile number"
                            maxLength="10"
                            required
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
                            placeholder="Enter your full address"
                            required
                        />
                        {errors.address && <span className="error-message1">{errors.address}</span>}
                    </div>

                    <div className={`form-group9 ${errors.nodalPoint ? 'error' : ''}`}>
                        <label htmlFor="nodalPoint">Select Nodal Point</label>
                        <select
                            className="nodalPoint"
                            id="nodalPoint"
                            name="nodalPoint"
                            value={formData.nodalPoint}
                            onChange={handleChange}
                            required
                        >
                            <option value="" disabled>Select your nodal point</option>
                            {nodalPoints.map((point) => (
                                <option key={point.id} value={point.locationName}>
                                    {point.locationName}
                                </option>
                            ))}
                            <option value="Other">Other</option>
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
                                placeholder="Enter your custom nodal point"
                                required
                            />
                            {errors.customNodalPoint && <span className="error-message1">{errors.customNodalPoint}</span>}
                        </div>
                    )}

                    <div className={`form-group reg-pass ${errors.password ? 'error' : ''}`}>
                        <label htmlFor="password">New Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your new password"
                            required
                        />
                        {errors.password && <span className="error-message1">{errors.password}</span>}
                        <small className="password-hint">
                            Password must be at least 8 characters long and include uppercase, lowercase,
                            numbers, and special characters.
                        </small>
                    </div>

                    <div className={`form-group ${errors.confirmPassword ? 'error' : ''}`}>
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Re-enter your password"
                            required
                        />
                        {errors.confirmPassword && <span className="error-message1">{errors.confirmPassword}</span>}
                    </div>

                    <button type="submit" className="form-submit-button-reg" disabled={loading}>
                        {loading ? <CircularProgress size={20} /> : 'Send Verification OTP'}
                    </button>
                </form>
            );
        } else {
            // Show OTP form
            return (
                <form onSubmit={handleReRegister} className="registration-form">
                    <div className="otp-section re-reg-otp-section">
                        <div className="form-group Enter-OTP">
                            <label htmlFor="otp">Enter OTP sent to your email</label>
                            <input
                                type="text"
                                id="otp"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="Enter 6-digit OTP"
                                maxLength="6"
                                required
                            />
                        </div>

                        <button
                            type="button"
                            className="resend-otp-button re-reg-resend-otp-button"
                            onClick={handleResendOtp}
                            disabled={resendLoading || otpCooldown > 0}
                        >
                            {resendLoading ? (
                                <CircularProgress size={20} />
                            ) : otpCooldown > 0 ? (
                                `Resend OTP in ${otpCooldown}s`
                            ) : (
                                'Resend OTP'
                            )}
                        </button>
                    </div>

                    <button type="submit" className="form-submit-button-reg" disabled={loading}>
                        {loading ? <CircularProgress size={20} /> : 'Complete Re-registration'}
                    </button>
                </form>
            );
        }
    };

    const renderVerifiedStep = () => (
        <div className="success-message re-reg-success-message">
            <h3>Re-registration Successful!</h3>
            <p>Your application has been submitted and is pending approval.</p>
            <p>You will be redirected to the login page shortly...</p>
        </div>
    );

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
    
            <div className="registration-container">
                <Snackbar
                    open={openSnackbar}
                    autoHideDuration={6000}
                    onClose={handleCloseSnackbar}
                    anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                    className="snackbar-top"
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
    
                <div className="registration-box">
                    <h2 className="registration-title">Re-Register Your Account</h2>
    
                    {step === 'email' && renderEmailStep()}
                    {step === 'details' && renderDetailsStep()}
                    {step === 'verified' && renderVerifiedStep()}
    
                    <p className="form-footer-reg">
                        Back to <Link to="/login">Login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ReRegistration;