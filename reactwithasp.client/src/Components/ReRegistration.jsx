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

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobileNumber: '',
        nodalPoint: '',
        customNodalPoint: '',
        address: '',
        password: '',
        confirmPassword: '',
        otpCode: '' // This field is required by the backend
    });

    const [nodalPoints, setNodalPoints] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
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
                console.error("Error fetching nodal points:", error);
                setErrorMessage('Error loading nodal points.');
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
                otpCode: ''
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
        if (!email || !email.trim()) {
            setAlertMessage('Please enter your email.');
            setAlertType('error');
            setOpenSnackbar(true);
            return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setAlertMessage('Please enter a valid email address.');
            setAlertType('error');
            setOpenSnackbar(true);
            return;
        }

        fetchUserDetails(email.trim());
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const validatePassword = (password) => {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumber = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

        return (
            password.length >= minLength &&
            hasUpperCase &&
            hasLowerCase &&
            hasNumber &&
            hasSpecialChar
        );
    };

    const handleSubmitDetails = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Validation checks
            // Change this validation section
            if (!formData.name.trim() ||
                !formData.mobileNumber.trim() ||
                !formData.address.trim() ||
                !formData.nodalPoint ||
                !formData.password ||
                !formData.confirmPassword ||
                (formData.nodalPoint === 'Other' && !formData.customNodalPoint.trim())) {
                throw new Error('Please fill all required fields.');
            }

            if (formData.password !== formData.confirmPassword) {
                throw new Error('Passwords do not match.');
            }

            if (!validatePassword(formData.password)) {
                throw new Error(
                    'Password must be at least 8 characters long and include uppercase, lowercase, numbers, and special characters.'
                );
            }

            // If OTP has been sent and entered, proceed with re-registration
            if (otpSent && formData.otpCode) {
                const finalNodalPoint = formData.nodalPoint === 'Other' ? formData.customNodalPoint : formData.nodalPoint;

                const reRegistrationData = {
                    ...formData,
                    nodalPoint: finalNodalPoint,
                    customNodalPoint: formData.nodalPoint === 'Other' ? formData.customNodalPoint : '' // Always include this field
                };

                console.log("Sending data to re-register endpoint:", reRegistrationData);

                const reRegisterResponse = await fetch(`${BASE_URL}/api/Users/re-register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(reRegistrationData),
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
                const finalNodalPoint = formData.nodalPoint === 'Other' ? formData.customNodalPoint : formData.nodalPoint;

                // Include an empty otpCode field for the initial OTP request
                const otpRequestData = {
                    name: formData.name,
                    email: formData.email,
                    mobileNumber: formData.mobileNumber,
                    address: formData.address,
                    nodalPoint: finalNodalPoint,
                    customNodalPoint: formData.nodalPoint === 'Other' ? formData.customNodalPoint : '', // Always include customNodalPoint
                    password: formData.password,
                    confirmPassword: formData.confirmPassword,
                    otpCode: "" // Include empty OTP field to satisfy the API requirement
                };

                console.log("Sending OTP request data:", otpRequestData);

                const response = await fetch(`${BASE_URL}/api/Users/send-otp-re-registration`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(otpRequestData),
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

        setLoading(true);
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
            setLoading(false);
        }
    };

    const handleCloseSnackbar = () => setOpenSnackbar(false);

    // Email input screen
    const renderEmailStep = () => (
        <form onSubmit={handleEmailSubmit} className="registration-form">
            <div className="form-group reg-address">
                <label htmlFor="email">Enter your email to re-register</label>
                <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                />
            </div>
            <button type="submit" className="form-submit-button-reg" disabled={loading}>
                {loading ? <CircularProgress size={20} /> : 'Continue'}
            </button>
        </form>
    );

    // Details form
    const renderDetailsStep = () => (
        <form onSubmit={handleSubmitDetails} className="registration-form">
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
                />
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
                />
            </div>

            <div className="form-group">
                <label htmlFor="nodalPoint">Select Nodal Point</label>
                <select
                    className="nodalPoint"
                    id="nodalPoint"
                    name="nodalPoint"
                    value={formData.nodalPoint}
                    onChange={handleChange}
                    required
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
                </div>
            )}

            <div className="form-group reg-pass">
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
                <small className="password-hint">
                    Password must be at least 8 characters long and include uppercase, lowercase,
                    numbers, and special characters.
                </small>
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
                />
            </div>

            {/* OTP section appears after the initial form submission */}
            {otpSent && (
                <div className="otp-section re-reg-otp-section">
                    <div className="form-group Enter-OTP">
                        <label htmlFor="otpCode">Enter OTP sent to your email</label>
                        <input
                            type="text"
                            id="otpCode"
                            name="otpCode"
                            value={formData.otpCode}
                            onChange={handleChange}
                            placeholder="Enter OTP"
                            required
                        />
                    </div>

                    <button
                        type="button"
                        className="resend-otp-button re-reg-resend-otp-button"
                        onClick={handleResendOtp}
                        disabled={loading || otpCooldown > 0}
                    >
                        {loading ? (
                            <CircularProgress size={20} />
                        ) : otpCooldown > 0 ? (
                            `Resend OTP in ${otpCooldown}s`
                        ) : (
                            'Resend OTP'
                        )}
                    </button>
                </div>
            )}

            {errorMessage && <p className="form-error">{errorMessage}</p>}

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