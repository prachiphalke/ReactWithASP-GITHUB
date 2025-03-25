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
    const [step, setStep] = useState('email'); // email -> details -> verified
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

    // Check if email was passed through navigation
    useEffect(() => {
        if (location.state && location.state.email) {
            setEmail(location.state.email);
            fetchUserDetails(location.state.email);
        }
    }, [location]);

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
                setAlertMessage('Error loading nodal points.');
                setAlertType('error');
                setOpenSnackbar(true);
            }
        };
        fetchNodalPoints();
    }, []);

    // Handle OTP cooldown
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
        
        // Validate the field as user types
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

    const fetchUserDetails = async (emailToFetch) => {
        if (!emailToFetch) return;

        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/Users/get-registration-details/${emailToFetch}`);
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || 'Failed to fetch user details.');
            }

            const data = await response.json();
            setFormData({
                ...data,
                email: emailToFetch,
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

    const handleSubmitDetails = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            setAlertMessage('Please fix the errors in the form');
            setAlertType('error');
            setOpenSnackbar(true);
            return;
        }

        setLoading(true);

        try {
            const finalNodalPoint = formData.nodalPoint === 'Other' ? formData.customNodalPoint : formData.nodalPoint;

            const payload = {
                ...formData,
                nodalPoint: finalNodalPoint,
                customNodalPoint: formData.nodalPoint === 'Other' ? formData.customNodalPoint : '',
                otpCode: otpSent ? otp : "" // Include OTP if sent
            };

            if (otpSent) {
                // If OTP has been sent and entered, proceed with re-registration
                const reRegisterResponse = await fetch(`${BASE_URL}/api/Users/re-register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });

                const responseText = await reRegisterResponse.text();
                console.log("Raw response:", responseText);

                if (!reRegisterResponse.ok) {
                    throw new Error(responseText || 'Re-registration failed.');
                }

                setStep('verified');
                setAlertMessage('Re-registration successful! Your application is pending approval.');
                setAlertType('success');
                setOpenSnackbar(true);

                // Navigate to login after success
                setTimeout(() => {
                    navigate('/login');
                }, 3000);
            } else {
                // If OTP hasn't been sent yet, send OTP first
                const response = await fetch(`${BASE_URL}/api/Users/send-otp-re-registration`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });

                // Parse the response
                let responseData;
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    try {
                        responseData = await response.json();
                    } catch (e) {
                        responseData = await response.text();
                    }
                } else {
                    responseData = await response.text();
                }

                console.log("OTP request response:", responseData);

                if (!response.ok) {
                    let errorMessage = 'Failed to send OTP.';
                    if (typeof responseData === 'object' && responseData.errors) {
                        // Handle validation errors
                        errorMessage = Object.values(responseData.errors)
                            .flat()
                            .join(', ');
                    } else if (typeof responseData === 'string') {
                        errorMessage = responseData;
                    } else if (responseData.error) {
                        errorMessage = responseData.error;
                    }
                    throw new Error(errorMessage);
                }

                setOtpSent(true);
                setOtpCooldown(60); // Start cooldown for resend
                setAlertMessage('OTP sent to your email. Please enter it below to complete re-registration.');
                setAlertType('success');
                setOpenSnackbar(true);
            }
        } catch (error) {
            console.error("Form submission error:", error);
            setAlertMessage(error.message || 'An error occurred. Please try again.');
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
            const response = await fetch(`${BASE_URL}/api/Users/resend-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email }),
            });

            if (!response.ok) {
                const contentType = response.headers.get('content-type');
                let errorMessage;

                if (contentType && contentType.includes('application/json')) {
                    const errorData = await response.json();
                    errorMessage = errorData.error || 'Failed to resend OTP.';
                } else {
                    errorMessage = await response.text();
                }

                throw new Error(errorMessage);
            }

            setOtpCooldown(60);
            setAlertMessage('OTP resent to your email.');
            setAlertType('success');
            setOpenSnackbar(true);
        } catch (error) {
            console.error("Resend OTP error:", error);
            setAlertMessage(error.message || 'An error occurred while resending OTP.');
            setAlertType('error');
            setOpenSnackbar(true);
        } finally {
            setResendLoading(false);
        }
    };

    const handleCloseSnackbar = () => setOpenSnackbar(false);

    // Email input screen
    const renderEmailStep = () => (
        <form onSubmit={handleEmailSubmit} className="registration-form">
            <div className={`form-group reg-address ${errors.email ? 'error' : ''}`}>
                <label htmlFor="email">Enter your email to re-register</label>
                <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={(e) => setErrors({ email: validateField('email', e.target.value) })}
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

    // Details form
    const renderDetailsStep = () => (
        <form onSubmit={handleSubmitDetails} className="registration-form">
            <div className={`form-group full-name ${errors.name ? 'error' : ''}`}>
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

            <div className={`form-group ${errors.nodalPoint ? 'error' : ''}`}>
                <label htmlFor="nodalPoint">Select Nodal Point</label>
                <select
                    className="nodalPoint"
                    id="nodalPoint"
                    name="nodalPoint"
                    value={formData.nodalPoint}
                    onChange={handleChange}
                    onBlur={(e) => setErrors(prev => ({...prev, nodalPoint: validateField('nodalPoint', e.target.value)}))}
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
                        required
                        disabled={otpSent}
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
                    onBlur={(e) => setErrors(prev => ({...prev, password: validateField('password', e.target.value)}))}
                    placeholder="Enter your new password"
                    required
                    disabled={otpSent}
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
                    onBlur={(e) => setErrors(prev => ({...prev, confirmPassword: validateField('confirmPassword', e.target.value)}))}
                    placeholder="Re-enter your password"
                    required
                    disabled={otpSent}
                />
                {errors.confirmPassword && <span className="error-message1">{errors.confirmPassword}</span>}
            </div>

            {/* OTP section appears after the initial form submission */}
            {otpSent && (
                <div className="otp-section re-reg-otp-section">
                    <div className={`form-group Enter-OTP ${!otp ? 'error' : ''}`}>
                        <label htmlFor="otp">Enter OTP sent to your email</label>
                        <input
                            type="text"
                            id="otp"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="Enter OTP"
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
            )}

            <button type="submit" className="form-submit-button-reg" disabled={loading}>
                {loading ? (
                    <CircularProgress size={20} />
                ) : otpSent ? (
                    'Complete Re-registration'
                ) : (
                    'Send Verification OTP'
                )}
            </button>
        </form>
    );

    // Success message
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

export default ReRegistration;