import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AlertTitle, Snackbar, CircularProgress } from "@mui/material";
import "../assets/styles/Login.css";
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = "http://localhost:5182";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [step, setStep] = useState(1); // Step 1: Enter email, Step 2: Enter OTP, Step 3: Reset password
    const [loading, setLoading] = useState(false);
    const [alertMessage, setAlertMessage] = useState(null);
    const [alertType, setAlertType] = useState("");
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const navigate = useNavigate();

    const handleCloseSnackbar = () => {
        setOpenSnackbar(false);
    };

    // Step 1: Send OTP to email
    const handleSendOtp = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/ForgotPassword/request-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const text = await response.text(); // Read response as text

            // Try to parse JSON; if it fails, use plain text as message
            let data;
            try {
                data = JSON.parse(text);
            } catch {
                data = { message: text }; // Store text response as message
            }

            if (!response.ok) {
                throw new Error(data?.message || "Failed to send OTP");
            }

            setAlertType("success");
            setAlertMessage("OTP sent to your email. Check your inbox!");
            setStep(2);
        } catch (error) {
            console.error("Error sending OTP:", error); // Debugging
            setAlertType("error");
            setAlertMessage(error.message || "Something went wrong!");
        } finally {
            setOpenSnackbar(true);
            setLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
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
      
          // ✅ Try to parse JSON, fallback to text if it fails
          let data;
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            data = await response.json();
          } else {
            data = await response.text();  // Backend is sending text instead of JSON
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
        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/ForgotPassword/reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    email, 
                    newPassword, 
                    confirmPassword: newPassword  // ✅ Ensure both fields are sent
                }),
            });
    
            // ✅ Check if response is JSON before parsing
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
                <div className="login-card">
                    <h2>Forgot Password</h2>

                    {step === 1 && (
                        <>
                            <div className="login-field">
                                <label>Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your registered email"
                                    required
                                />
                            </div>
                            <button onClick={handleSendOtp} className="login-btn" disabled={loading}>
                                {loading ? <CircularProgress size={20} /> : "Send OTP"}
                            </button>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <div className="login-field">
                                <label>Enter OTP</label>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    placeholder="Enter OTP received on email"
                                    required
                                />
                            </div>
                            <button onClick={handleVerifyOtp} className="login-btn" disabled={loading}>
                                {loading ? <CircularProgress size={20} /> : "Verify OTP"}
                            </button>
                        </>
                    )}

                    {step === 3 && (
                        <>
                            <div className="login-field">
                                <label>New Password</label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Enter new password"
                                    required
                                />
                            </div>
                            <button onClick={handleResetPassword} className="login-btn" disabled={loading}>
                                {loading ? <CircularProgress size={20} /> : "Reset Password"}
                            </button>
                        </>
                    )}
                </div>

                <Snackbar
                    open={openSnackbar}
                    autoHideDuration={2000}
                    onClose={handleCloseSnackbar}
                    anchorOrigin={{ vertical: "top", horizontal: "center" }}
                >
                    <Alert onClose={handleCloseSnackbar} severity={alertType}>
                        <AlertTitle>{alertType === "success" ? "Success" : "Error"}</AlertTitle>
                        {alertMessage}
                    </Alert>
                </Snackbar>
            </div>
        </div>
    );
};

export default ForgotPassword;
