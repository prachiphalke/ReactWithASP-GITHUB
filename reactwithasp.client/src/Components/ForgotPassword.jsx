import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AlertTitle, Snackbar, CircularProgress } from "@mui/material";
import "../assets/styles/Login.css";
import BizMoveLogo from "../assets/images/BizMoveLogo.png";
import "../assets/styles/ForgotPassword.css";

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;;

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [step, setStep] = useState(1); 
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [alertMessage, setAlertMessage] = useState(null);
    const [alertType, setAlertType] = useState("");
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [resendDisabled, setResendDisabled] = useState(false);
    const [resendCountdown, setResendCountdown] = useState(0);
    const navigate = useNavigate();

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

    const handleCloseSnackbar = () => {
        setOpenSnackbar(false);
    };

    const handleSendOtp = async () => {
        if (!email) {
            setAlertType("error");
            setAlertMessage("Please enter your email address");
            setOpenSnackbar(true);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/ForgotPassword/request-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const text = await response.text();
            
            let data;
            try {
                data = JSON.parse(text);
            } catch {
                data = { message: text }; 
            }

            if (!response.ok) {
                throw new Error(data?.message || "Failed to send OTP");
            }

            setAlertType("success");
            setAlertMessage("OTP sent to your email. Check your inbox!");
            setStep(2);
            setResendDisabled(true);
            setResendCountdown(300);
        } catch (error) {
            console.error("Error sending OTP:", error); 
            setAlertType("error");
            setAlertMessage(error.message || "Something went wrong!");
        } finally {
            setOpenSnackbar(true);
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        setResendLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/Users/resend-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const text = await response.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch {
                data = { message: text };
            }

            if (!response.ok) {
                throw new Error(data?.message || "Failed to resend OTP");
            }

            setAlertType("success");
            setAlertMessage("New OTP sent to your email!");
            setResendDisabled(true);
            setResendCountdown(300);
        } catch (error) {
            setAlertType("error");
            setAlertMessage(error.message || "Failed to resend OTP");
        } finally {
            setOpenSnackbar(true);
            setResendLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!otp) {
            setAlertType("error");
            setAlertMessage("Please enter the OTP");
            setOpenSnackbar(true);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/ForgotPassword/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email.trim(),  
                    otpCode: parseInt(otp, 10),
                }),
            });
        
            let data;
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
                data = await response.json();
            } else {
                data = await response.text();  
            }
        
            if (!response.ok) throw new Error(data.message || data || "Invalid OTP");
        
            setAlertType("success");
            setAlertMessage("OTP verified! Please enter a new password.");
            setStep(3);
        } catch (error) {
            setAlertType("error");
            setAlertMessage(error.message);
        } finally {
            setOpenSnackbar(true);
            setLoading(false);
        }
    };
      
    const handleResetPassword = async () => {
        if (!newPassword) {
            setAlertType("error");
            setAlertMessage("Please enter a new password");
            setOpenSnackbar(true);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/ForgotPassword/reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    email, 
                    newPassword, 
                    confirmPassword: newPassword  
                }),
            });
    
            const contentType = response.headers.get("content-type");
            const data = contentType && contentType.includes("application/json") ? await response.json() : null;
            
            if (!response.ok) throw new Error(data?.message || "Failed to reset password");
    
            setAlertType("success");
            setAlertMessage("Password reset successful! Redirecting to login...");
            setTimeout(() => navigate("/login"), 2000);
        } catch (error) {
            setAlertType("error");
            setAlertMessage(error.message);
        } finally {
            setOpenSnackbar(true);
            setLoading(false);
        }
    };

    return (
        <div className="app-container">
            <div className="user-dashboard-header">
                <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
                <div className="navbar-right">
                    <a href="/" className="navbar-link">Home</a>
                    <a href="/login" className="navbar-link">Login</a>
                </div>
            </div>

            <div className="login-background">
                <div className="forgot-card">
                    <h2 className="login-title">Forgot Password</h2>

                    {step === 1 && (
                        <>
                            <div className="login-field">
                                <label className="forgot-email-label">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your registered email"
                                    className="login-input"
                                    required
                                />
                            </div>
                            <button 
                                onClick={handleSendOtp} 
                                className="forgot-submit-btn" 
                                disabled={loading}
                            >
                                {loading ? <CircularProgress size={20} /> : "Send OTP"}
                            </button>
                        </>
                    )}

{step === 2 && (
    <>
        <div className="login-field">
            <label className="forgot-label">Enter OTP</label>
            <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter OTP received on email"
                className="login-input"
                required
            />
        </div>
        <div className="otp-buttons">
            <button 
                onClick={handleVerifyOtp} 
                className="forgot-submit-btn verify-btn"
                disabled={loading}
            >
                {loading ? <CircularProgress size={20} /> : "Verify OTP"}
            </button>
            <button
                onClick={handleResendOtp}
                className="forgot-resend-otp-btn"
                disabled={resendDisabled || resendLoading}
            >
                {resendLoading ? <CircularProgress size={20} /> :
                resendDisabled ? `Resend OTP (${resendCountdown}s)` : 'Resend OTP'}
            </button>
        </div>
    </>
)}

                    {step === 3 && (
                        <>
                            <div className="login-field">
                                <label className="forgot-label2">New Password</label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Enter new password"
                                    className="login-input"
                                    required
                                />
                            </div>
                            <button 
                                onClick={handleResetPassword} 
                                className="forgot-reset-button"
                                disabled={loading}
                            >
                                {loading ? <CircularProgress size={20} /> : "Reset Password"}
                            </button>
                        </>
                    )}
                </div>

                <Snackbar
                    open={openSnackbar}
                    autoHideDuration={6000}
                    onClose={handleCloseSnackbar}
                    anchorOrigin={{ vertical: "top", horizontal: "center" }}
                    className="login-custom-snackbar"
                >
                    <Alert 
                        onClose={handleCloseSnackbar} 
                        severity={alertType} 
                        sx={{ width: '500px', bgcolor: alertType === 'success' ? '#4caf50' : '' , color: '#fff' }}
                    >
                        <AlertTitle>
                            {alertType === "success" ? "Success" : "Error"}
                        </AlertTitle>
                        {alertMessage}
                    </Alert>
                </Snackbar>
            </div>
        </div>
    );
};

export default ForgotPassword;