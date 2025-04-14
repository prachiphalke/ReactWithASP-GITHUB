import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import './App.css';

import Home from './Components/Home'
import Login from './Components/Login'
import Registration from './Components/Registration';
import UserDashboard from './Components/UserDashboard';
import AdminDashboard from './Components/AdminDashboard';
import CabBookingPage from './Components/CabBookingPage';
import Contact from './Components/Contact';
import NodalPoint from './Components/NodalPoint';
import ProfileUpdate from './Components/ProfileUpdate';
import ITShiftDashboard from './Components/ITShiftDashboard';
import AddShift from './Components/AddShift';
import ForgotPassword from './Components/ForgotPassword';
import ReRegistration from "./Components/ReRegistration";
import BookingDashboard from './Components/BookingDashboard';
import BookingDetailsPage from './Components/BookingDetailsPage';
import ProtectedRoute from './Components/ProtectedRoute';  

function App() {
    return (
        <Router>
            <Routes>
                {/* Public routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registration" element={<Registration />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/re-register" element={<ReRegistration />} />
                
                {/* Protected routes for Admin only */}
                <Route path="/AdminDashboard" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/nodal-point" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <NodalPoint />
                    </ProtectedRoute>
                } />
                <Route path="/add-shift" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AddShift />
                    </ProtectedRoute>
                } />
                <Route path="/CabBooking" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <CabBookingPage />
                    </ProtectedRoute>
                } />
                <Route path="/ITShiftDashboard" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <ITShiftDashboard />
                    </ProtectedRoute>
                } />
                
                {/* Protected routes for regular users only */}
                <Route path="/UserDashboard" element={
                    <ProtectedRoute allowedRoles={['user']}>
                        <UserDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/profile-update" element={
                    <ProtectedRoute allowedRoles={['user']}>
                        <ProfileUpdate />
                    </ProtectedRoute>
                } />
                <Route path="/bookingDashboard" element={
                    <ProtectedRoute allowedRoles={['user']}>
                        <BookingDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/booking-dashboard" element={
                    <ProtectedRoute allowedRoles={['user']}>
                        <BookingDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/booking-details" element={
                    <ProtectedRoute allowedRoles={['user']}>
                        <BookingDetailsPage />
                    </ProtectedRoute>
                } />
                
                {/* Fallback route */}
                <Route path="*" element={<Navigate to="/login" />} />
            </Routes>
        </Router>
    );
}

export default App;