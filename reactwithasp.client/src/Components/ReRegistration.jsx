import React, { useState, useEffect } from 'react';
import '../assets/styles/registration.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Alert, AlertTitle, Snackbar, CircularProgress } from '@mui/material';

const BASE_URL = 'http://localhost:5182';

const ReRegistration = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [step, setStep] = useState('email'); // email -> details -> otp -> verified
    const [otpCooldown, setOtpCooldown] = useState(0); // Cooldown for resend OTP

    const shiftCategories = [
        { id: 'normal', name: 'Standard Shifts' },
        { id: 'IT', name: 'Support Rotational Shifts' },
    ];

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
    const [errorMessage, setErrorMessage] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('');
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [otp, setOtp] = useState('');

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
                setErrorMessage('Error loading nodal points.');
            }
        };
        fetchNodalPoints();
    }, []);

    // Handle OTP cooldown
    useEffect(() => {
        if (otpCooldown > 0) {
            const timer = setTimeout(() => setOtpCooldown(otpCooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [otpCooldown]);

    const fetchUserDetails = async (emailToFetch) => {
        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/Users/get-registration-details/${emailToFetch}`);
            if (!response.ok) {
                throw new Error('Failed to fetch user details.');
            }

            const data = await response.json();
            setFormData({
                ...data,
                shiftType: data.shiftType === 1 ? 'IT' : 'normal',
                email: emailToFetch,
                password: '',
                confirmPassword: '',
            });

            setStep('details');
        } catch (error) {
            setAlertMessage('Error loading user details. Please try again.');
            setAlertType('error');
            setOpenSnackbar(true);
        }
        setLoading(false);
    };

    const handleEmailSubmit = (e) => {
        e.preventDefault();
        if (!email) {
            setAlertMessage('Please enter your email.');
            setAlertType('error');
            setOpenSnackbar(true);
            return;
        }
        fetchUserDetails(email);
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

        // Validation checks
        if (!formData.name.trim() || !formData.nodalPoint || !formData.password || !formData.confirmPassword || !formData.shiftType) {
            setAlertMessage('Please fill all required fields.');
            setAlertType('error');
            setOpenSnackbar(true);
            setLoading(false);
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setAlertMessage('Passwords do not match.');
            setAlertType('error');
            setOpenSnackbar(true);
            setLoading(false);
            return;
        }

        if (!validatePassword(formData.password)) {
            setAlertMessage(
                'Password must be at least 8 characters long and include uppercase, lowercase, numbers, and special characters.'
            );
            setAlertType('error');
            setOpenSnackbar(true);
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`${BASE_URL}/api/Users/send-otp-re-registration`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email }),
            });

            const contentType = response.headers.get('content-type');
            let data;

            if (contentType && contentType.includes('application/json')) {
                data = await response.json();
            } else {
                data = await response.text();
            }

            if (response.ok) {
                setStep('otp');
                setAlertMessage('OTP sent to your email.');
                setAlertType('success');
                setOpenSnackbar(true);
            } else {
                setAlertMessage(data.error || data || 'Failed to send OTP.');
                setAlertType('error');
                setOpenSnackbar(true);
            }
        } catch (error) {
            setAlertMessage('An error occurred while sending OTP.');
            setAlertType('error');
            setOpenSnackbar(true);
        }

        setLoading(false);
    };

    const handleResendOtp = async () => {
        if (otpCooldown > 0 || step === 'verified') return; // Prevent resend if verified

        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/Users/resend-otp-re-registration`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email }),
            });

            const data = await response.json();

            if (response.ok) {
                setOtpCooldown(60);
                setAlertMessage('OTP resent to your email.');
                setAlertType('success');
                setOpenSnackbar(true);
            } else {
                setAlertMessage(data.error || 'Failed to resend OTP.');
                setAlertType('error');
                setOpenSnackbar(true);
            }
        } catch (error) {
            setAlertMessage('An error occurred while resending OTP.');
            setAlertType('error');
            setOpenSnackbar(true);
        }
        setLoading(false);
    };


    const handleVerifyOtp = async () => {
        setLoading(true);
    
        if (!otp) {
            setAlertMessage('Please enter the OTP.');
            setAlertType('error');
            setOpenSnackbar(true);
            setLoading(false);
            return;
        }
    
        try {
            // First verify the OTP
            const response = await fetch(`${BASE_URL}/api/Users/verify-otp-re-registration`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email, otpCode: otp }),
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                setAlertMessage(errorData.error || 'OTP verification failed.');
                setAlertType('error');
                setOpenSnackbar(true);
                setLoading(false);
                return; // Exit early if OTP verification fails
            }
    
            // If OTP verification succeeds, proceed with re-registration
            try {
                const reRegisterResponse = await fetch(`${BASE_URL}/api/Users/re-register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...formData,
                        shiftType: formData.shiftType === 'IT' ? 1 : 0,
                        nodalPoint: formData.nodalPoint === 'Other' ? formData.customNodalPoint : formData.nodalPoint,
                    }),
                });
    
                if (reRegisterResponse.ok) {
                    // Set verified state first
                    setStep('verified');
                    setAlertMessage('Re-registration successful! Your application is pending approval.');
                    setAlertType('success');
                    setOpenSnackbar(true);
                    
                    // Use a reliable timeout for redirection
                    setTimeout(() => {
                        navigate('/login');
                    }, 3000);
                } else {
                    const reRegisterData = await reRegisterResponse.json();
                    setAlertMessage(reRegisterData.error || 'Re-registration failed.');
                    setAlertType('error');
                    setOpenSnackbar(true);
                }
            } catch (error) {
                console.error("Re-registration error:", error);
                setAlertMessage('An error occurred during re-registration.');
                setAlertType('error');
                setOpenSnackbar(true);
            }
        } catch (error) {
            console.error("OTP verification error:", error);
            setAlertMessage('An error occurred during verification.');
            setAlertType('error');
            setOpenSnackbar(true);
        }
    
        setLoading(false);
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
            <div className="form-group">
                <label htmlFor="shiftType"><h5 className='reg-sel-shift'>Select Shift Type</h5></label>
                <select
                    id="shiftType"
                    name="shiftType"
                    value={formData.shiftType}
                    onChange={handleChange}
                    required
                >
                    <option value="" disabled>Choose a shift type</option>
                    {shiftCategories.map((type) => (
                        <option key={type.id} value={type.id}>
                            {type.name}
                        </option>
                    ))}
                </select>
            </div>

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
                    className="readonly-input"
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

            {errorMessage && <p className="form-error">{errorMessage}</p>}

            <button type="submit" className="form-submit-button-reg" disabled={loading}>
                {loading ? <CircularProgress size={20} /> : 'Continue to Verification'}
            </button>
        </form>
    );

    const renderOtpStep = () => (
        <div className="otp-verification-container">
            <div className="form-group Enter-OTP">
                <label htmlFor="otp">Enter OTP sent to your email</label>
                <input
                    type="text"
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter OTP"
                    required
                />
            </div>
    
            <div className="otp-buttons">
                <button
                    type="button"
                    className="form-submit-button"
                    onClick={handleVerifyOtp}
                    disabled={loading}
                >
                    {loading ? <CircularProgress size={20} /> : 'Verify OTP'}
                </button>
    
                <button
                    type="button"
                    className="resend-otp-button"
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
        </div>
    );
    

    // Success message
    const renderVerifiedStep = () => (
        <div className="success-message">
            <h3>Re-registration Successful!</h3>
            <p>Your application has been submitted and is pending approval.</p>
            <p>You will be redirected to the login page shortly...</p>
        </div>
    );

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
                    <h2 className="registration-title">Re-Register Your Account</h2>

                    {step === 'email' && renderEmailStep()}
                    {step === 'details' && renderDetailsStep()}
                    {step === 'otp' && renderOtpStep()}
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