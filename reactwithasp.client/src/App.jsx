import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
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

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registration" element={<Registration />} />
                <Route path="/UserDashboard" element={<UserDashboard />} />
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                <Route path="/CabBooking" element={<CabBookingPage />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/nodal-point" element={<NodalPoint />} />
                <Route path="/profile-update" element={<ProfileUpdate />} />
                <Route path="/ITShiftDashboard" element={<ITShiftDashboard />} />
                <Route path="/add-shift" element={<AddShift />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/re-register" element={<ReRegistration />} />
                <Route path="/bookingDashboard" element={<BookingDashboard />} />
                <Route path="/booking-dashboard" element={<BookingDashboard />} />
        <Route path="/booking-details" element={<BookingDetailsPage />} />

            </Routes>
        </Router>
    );
}

export default App;
