import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../assets/styles/BookingDetailsPage.css';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";
import { FaArrowLeft, FaTrashAlt } from 'react-icons/fa'; // Import icons

const BASE_URL = 'http://localhost:5182';

const BookingDetailsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const confirmedBooking = location.state?.booking;
    const weekDates = location.state?.weekDates;
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [loading, setLoading] = useState(false);

    const getShiftTiming = (slotId) => {
        if (slotId === null || slotId === undefined || slotId === 0) {
            return 'Leave';
        }
        if (slotId === 'PTO') {
            return 'PTO';
        }
        const slot = location.state?.timeSlots.find(slot => slot.id === slotId);
        return slot ? `${slot.startTime} - ${slot.endTime}` : 'Leave';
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
                <h3 className="text-2xl font-semibold mb-6 text-center">Your Booking Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="detail-item">
                        <span className="detail-label"><b>📅 From : </b> </span>
                        <span className="detail-value1">{confirmedBooking.from}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label"><b>📅 To : </b></span>
                        <span className="detail-value1">{confirmedBooking.to}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label"><b>Monday</b> ({weekDates.Monday}):</span>
                        <span className="detail-value">{confirmedBooking.slotIds ? getShiftTiming(confirmedBooking.slotIds[0]) : 'Leave'}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label"><b>Tuesday </b> ({weekDates.Tuesday}):</span>
                        <span className="detail-value">{confirmedBooking.slotIds ? getShiftTiming(confirmedBooking.slotIds[1]) : 'Leave'}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label"><b>Wednesday</b> ({weekDates.Wednesday}):</span>
                        <span className="detail-value">{confirmedBooking.slotIds ? getShiftTiming(confirmedBooking.slotIds[2]) : 'Leave'}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label"><b>Thursday </b> ({weekDates.Thursday}):</span>
                        <span className="detail-value">{confirmedBooking.slotIds ? getShiftTiming(confirmedBooking.slotIds[3]) : 'Leave'}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label"><b>Friday</b> ({weekDates.Friday}):</span>
                        <span className="detail-value">{confirmedBooking.slotIds ? getShiftTiming(confirmedBooking.slotIds[4]) : 'Leave'}</span>
                    </div>
                </div>
                <div className="mt-6 text-center">
                    <button className="delete-button1 bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded flex items-center justify-center mx-auto" onClick={() => setShowDeleteConfirmation(true)}>
                        <FaTrashAlt className="mr-2" /> Delete Booking
                    </button>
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