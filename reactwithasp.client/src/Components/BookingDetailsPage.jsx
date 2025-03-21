import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../assets/styles/BookingDetailsPage.css';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";
import { FaArrowLeft } from 'react-icons/fa';

const BASE_URL = 'http://localhost:5182';

const BookingDetailsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const confirmedBooking = location.state?.booking;
    const weekDates = location.state?.weekDates; // Fetch weekDates from location state
    const timeSlots = location.state?.timeSlots || []; // Fetch timeSlots from location state
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [loading, setLoading] = useState(false);
    const [userNodalPoint, setUserNodalPoint] = useState("Not specified");

    useEffect(() => {
        const fetchUserNodalPoint = () => {
            const nodalPoint = sessionStorage.getItem("nodalPoint");
            if (nodalPoint) {
                setUserNodalPoint(nodalPoint);
            }
        };

        fetchUserNodalPoint();
    }, []);

    const getShiftTiming = (slotId) => {
        if (slotId === null || slotId === undefined || slotId === 0) {
            return 'Leave'; // Display 'Leave' if no shift is selected
        }
        if (slotId === 'PTO') {
            return 'Leave'; // Display 'Leave' if PTO is selected
        }
        const slot = timeSlots.find(slot => slot.id === slotId);
        return slot ? `${slot.startTime} - ${slot.endTime}` : 'Leave'; // Default to 'Leave' if no slot is found
    };

    const getStatus = (slotId) => {
        if (slotId === null || slotId === undefined || slotId === 0 || slotId === 'PTO') {
            return 'Leave'; // Display 'Leave' if no shift or PTO is selected
        }
        return 'Confirmed'; // Display 'Confirmed' if a shift is selected
    };

    if (!confirmedBooking) {
        return <p className="text-center mt-8">No booking details available.</p>;
    }

    const handleDeleteBooking = async (bookingId) => {
        try {
            setLoading(true);
            console.log('Attempting to delete booking with ID:', bookingId);
            const response = await fetch(`${BASE_URL}/api/Booking/${bookingId}`, {
                method: 'DELETE',
                headers: { 'Accept': '*/*', 'Content-Type': 'application/json' },
            });

            console.log('Delete response status:', response.status);

            if (!response.ok) {
                let errorMessage = 'Failed to delete booking';
                try {
                    const errorData = await response.json();
                    console.error('Delete error response:', errorData);
                    errorMessage = errorData.message || errorData.title || errorMessage;
                } catch (e) {
                    errorMessage = response.statusText || errorMessage;
                }
                throw new Error(errorMessage);
            }

            toast.success('Booking deleted successfully!');
            navigate('/booking-dashboard');
        } catch (error) {
            console.error('Error deleting booking:', error);
            toast.error(error.message || 'Failed to delete booking. Please try again.');
        } finally {
            setLoading(false);
            setShowDeleteConfirmation(false);
        }
    };

    return (
        <div className="booking-details-page">
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />

            <div className="user-dashboard-header">
                <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
                <div className="navbar-right">
                    <button className="navbar-link back-button" onClick={() => navigate(-1)}>
                        <FaArrowLeft className="mr-2" /> Back
                    </button>
                </div>
            </div>

            <div className="container mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
                <div className="header-container">
                    <h3 className="Subject">Your Current Booking</h3>
                    <p className="sub-header">Details of your upcoming scheduled rides</p>
                </div>

                <div className="booking-details-container">
                    <div className="booking-period">
                        <div className="period-title">
                            <span className="calendar-icon">📅</span>
                            Booking Period
                            <span className="active-status">Active</span>
                        </div>
                        <div className="period-dates">
                            <div className="from-date">
                                <span className="date-label">From</span>
                                <span className="date-value">{confirmedBooking.from}</span>
                            </div>
                            <div className="to-date">
                                <span className="date-label">To</span>
                                <span className="date-value">{confirmedBooking.to}</span>
                            </div>
                        </div>
                    </div>

                    <div className="schedule-details">
                        <div className="schedule-title">
                            <span className="clock-icon">🕒</span>
                            Schedule
                        </div>
                        <div className="schedule-items">
                            {weekDates && Object.keys(weekDates).map((day, index) => (
                                <div className="schedule-item" key={index}>
                                    <span className="day-icon">{day.charAt(0)}</span>
                                    <span className="day-name">{day}</span>
                                    <span className="date-month">
                                        {new Date(weekDates[day]).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </span>
                                    <span className="time-slot">
                                        {getShiftTiming(confirmedBooking.slotIds[index])}
                                    </span>
                                    <span className={getStatus(confirmedBooking.slotIds[index]) === 'Confirmed' ? "confirmed-status" : "pending-status"}>
                                        {getStatus(confirmedBooking.slotIds[index])}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="location-details">
                        <div className="location-title">
                            <span className="location-icon">📍</span>
                            Locations
                        </div>
                        <div className="location-items">
                            <div className="location-item">
                                <span className="location-label">Pickup</span>
                                <span className="location-value">{userNodalPoint}</span> {/* Display user's nodal point */}
                            </div>
                            <div className="location-item">
                                <span className="location-label">Drop-off</span>
                                <span className="location-value">Smart Works, 7th Floor, AP81, N Main Road, Near Hard Rock Cafe. Koregoan Park, Mundhwa Pune 411001.</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="button-container">
                    <button className="cancel-button1" onClick={() => setShowDeleteConfirmation(true)}>Delete Booking</button>
                </div>
            </div>

            {showDeleteConfirmation && (
                <div className="confirmation-popup fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center">
                    <div className="confirmation-content bg-white rounded-lg p-8">
                        <h2 className="text-xl font-semibold mb-4">Are you sure?</h2>
                        <p className="mb-4">Do you want to delete this booking?</p>
                        <div className="flex justify-end">
                            <button className="cancel-button bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded mr-2" onClick={() => setShowDeleteConfirmation(false)}>No</button>
                            <button className="confirm-button bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded" onClick={() => handleDeleteBooking(confirmedBooking.id)}>Yes</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingDetailsPage;