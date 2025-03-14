import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../assets/styles/BookingDashboard.css';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = 'http://localhost:5182';

const BookingDashboard = () => {
  const [timeSlots, setTimeSlots] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState({});
  const [isBookingActive, setIsBookingActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [showDropdown, setShowDropdown] = useState(null);
  const [userName, setUserName] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTimeSlots();
    calculateFutureWeekDates();
    fetchUserName();
    fetchBookingData();
  }, []);

  const fetchBookingData = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        console.warn('User ID not found in localStorage.');
        return;
      }
  
      const response = await fetch(`${BASE_URL}/api/Booking/user/${userId}`);
      //if (!response.ok) throw new Error('Failed to fetch booking data');
  
      const data = await response.json();
      if (data) {
        setConfirmedBooking(data);
        setIsBookingActive(true);
        localStorage.setItem('bookingData', JSON.stringify(data)); // Store user-specific booking data
      } else {
        setConfirmedBooking(null);
        setIsBookingActive(false);
        localStorage.removeItem('bookingData'); // Clear booking data if no booking exists
      }
    } catch (error) {
      console.error('Error fetching booking data:', error);
      //toast.error('Failed to fetch booking data');
    }
  };

  const fetchTimeSlots = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/api/timeslot`);
      if (!response.ok) throw new Error('Failed to fetch time slots');
      const data = await response.json();
      if (Array.isArray(data)) {
        setTimeSlots(data);
      } else {
        console.error('Invalid API response format:', data);
      }
    } catch (error) {
      console.error('Error fetching time slots:', error);
      toast.error('Error fetching time slots');
    } finally {
      setLoading(false);
    }
  };

  const calculateFutureWeekDates = () => {
    const currentDate = new Date();
    const currentDay = currentDate.getDay();
    const daysToNextMonday = currentDay === 0 ? 1 : 8 - currentDay;
    const nextMonday = new Date(currentDate);
    nextMonday.setDate(currentDate.getDate() + daysToNextMonday);
    setStartDate(nextMonday);
  };

  const fetchUserName = () => {
    const name = localStorage.getItem('userName'); // Ensure this matches the key used in Login
    if (name) {
      setUserName(name);
    } else {
      console.warn('Username not found in localStorage. Using default name.');
      setUserName('User');
    }
  };

  const getDayNumber = (dayIndex) => {
    if (!startDate) return '';
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + dayIndex);
    return date.getDate();
  };

  const handleSlotSelect = (day, slotId, isPTO = false) => {
    setSelectedSlots({ ...selectedSlots, [day]: isPTO ? 'PTO' : slotId });
    setShowDropdown(null);
  };

  const toggleDropdown = (day) => {
    setShowDropdown(showDropdown === day ? null : day);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem('userId') || '97935b27-5049-404d-b603-a40e7a2fbca7';
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 4);
      
      const bookingData = {
        userId,
        from: startDate.toISOString().split('T')[0],
        to: endDate.toISOString().split('T')[0],
        mondaySlotId: selectedSlots.MON === 'PTO' ? null : selectedSlots.MON || null,
        tuesdaySlotId: selectedSlots.TUE === 'PTO' ? null : selectedSlots.TUE || null,
        wednesdaySlotId: selectedSlots.WED === 'PTO' ? null : selectedSlots.WED || null,
        thursdaySlotId: selectedSlots.THUR === 'PTO' ? null : selectedSlots.THUR || null,
        fridaySlotId: selectedSlots.FRI === 'PTO' ? null : selectedSlots.FRI || null,
        isPTO: {
          MON: selectedSlots.MON === 'PTO',
          TUE: selectedSlots.TUE === 'PTO',
          WED: selectedSlots.WED === 'PTO',
          THUR: selectedSlots.THUR === 'PTO',
          FRI: selectedSlots.FRI === 'PTO',
        },
      };
      

      setBookingDetails(bookingData);
      setShowConfirmation(true);

    } catch (error) {
      console.error('Error submitting booking:', error);
      toast.error('Failed to submit booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/Booking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingDetails)
      });
  
      if (!response.ok) throw new Error('Failed to submit booking');
      const result = await response.json();
      toast.success('Booking confirmed successfully!');
      setConfirmedBooking(result);
      setSelectedSlots({});
      setShowConfirmation(false);
      setIsBookingActive(true); 
      localStorage.setItem('bookingData', JSON.stringify(result)); // Store booking data in localStorage
    } catch (error) {
      console.error('Error confirming booking:', error);
      toast.error('Failed to confirm booking. Please try again.');
    }
  };

  const handleCancel = () => {
    setShowConfirmation(false);
  };

  const handleDeleteBooking = async (bookingId) => {
    try {
      const response = await fetch(`${BASE_URL}/api/Booking/${bookingId}`, {
        method: 'DELETE',
        headers: { 'accept': '*/*' },
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Failed to delete booking:', errorData);
        throw new Error(errorData.message || 'Failed to delete booking');
      }
  
      const result = await response.json();
      toast.success('Booking deleted successfully!'); // Use toast.success for green color
      setConfirmedBooking(null);
      setShowDeleteConfirmation(false);
      setIsBookingActive(false); 
      localStorage.removeItem('bookingData'); 
    } catch (error) {
      console.error('Error deleting booking:', error);
      
    }
  };
  
  const getShiftTiming = (slotId) => {
    if (slotId === 'PTO') return 'PTO';
    const slot = timeSlots.find(slot => slot.id === slotId);
    return slot ? `${slot.startTime} - ${slot.endTime}` : 'Leave';
  };

  const days = ['MON', 'TUE', 'WED', 'THUR', 'FRI'];

  return (
    <div>
      {/* Toast Container */}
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
          <a href="/profile-update" className="navbar-link">Update Profile</a>
          <span className="navbar-link" onClick={() => navigate("/")}>Logout</span>
        </div>
      </div>

      <div className="booking-container">
        <h1>Book Your Cab for Next Week</h1>
        <h4 className="choose-tag">Welcome, {userName}!</h4>

        <div className="week-view">
          {days.map((day, index) => (
            <div key={day} className="day-column">
              <div className="day-card">
                <div className="day-number">{getDayNumber(index)}</div>
                <div className="day-name">{day}</div>
              </div>

              <div className="time-slot-container">
                <div className="time-slot-selector" onClick={() => !isBookingActive && toggleDropdown(day)}>
                  {selectedSlots[day] 
                    ? selectedSlots[day] === 'PTO' 
                      ? 'PTO' 
                      : `${timeSlots.find(slot => slot.id === selectedSlots[day])?.startTime} - ${timeSlots.find(slot => slot.id === selectedSlots[day])?.endTime}`
                    : 'Select Shift'}
                  <span className="dropdown-icon">▼</span>
                </div>

                {showDropdown === day && (
                  <div className="dropdown-menu">
                    {timeSlots.length > 0 ? (
                      timeSlots.map(slot => (
                        <div key={slot.id} className="dropdown-item" onClick={() => !isBookingActive && handleSlotSelect(day, slot.id)}>
                          {slot.startTime} - {slot.endTime}
                        </div>
                      ))
                    ) : (
                      <div className="dropdown-item">No Shifts Available</div>
                    )}
                    <div className="dropdown-item" onClick={() => !isBookingActive && handleSlotSelect(day, null, true)}>
                      PTO
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <button className="submit-button" onClick={handleSubmit} disabled={loading || isBookingActive}>
          {loading ? 'SUBMITTING...' : 'SUBMIT'}
        </button>
      </div>

      {/* Confirmation Popup */}
      {showConfirmation && (
        <div className="confirmation-popup">
          <div className="confirmation-content">
            <h2>Booking Confirmation</h2>
            <div className="booking-details">
              <p><strong>From:</strong> {bookingDetails?.from}</p>
              <p><strong>To:</strong> {bookingDetails?.to}</p>
              <p><strong>Monday:</strong> {getShiftTiming(bookingDetails?.mondaySlotId)}</p>
              <p><strong>Tuesday:</strong> {getShiftTiming(bookingDetails?.tuesdaySlotId)}</p>
              <p><strong>Wednesday:</strong> {getShiftTiming(bookingDetails?.wednesdaySlotId)}</p>
              <p><strong>Thursday:</strong> {getShiftTiming(bookingDetails?.thursdaySlotId)}</p>
              <p><strong>Friday:</strong> {getShiftTiming(bookingDetails?.fridaySlotId)}</p>
            </div>
            <div className="confirmation-buttons">
              <button className="cancel-button" onClick={handleCancel}>Cancel</button>
              <button className="confirm-button" onClick={handleConfirm}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Card */}
      {isBookingActive && confirmedBooking && (
        <div className="booking-card">
          <h3>Your Booking</h3>
          <div className="booking-details">
            <p><strong>From:</strong> {confirmedBooking.from}</p>
            <p><strong>To:</strong> {confirmedBooking.to}</p>
            <p><strong>Monday:</strong> {getShiftTiming(confirmedBooking.mondaySlotId)}</p>
            <p><strong>Tuesday:</strong> {getShiftTiming(confirmedBooking.tuesdaySlotId)}</p>
            <p><strong>Wednesday:</strong> {getShiftTiming(confirmedBooking.wednesdaySlotId)}</p>
            <p><strong>Thursday:</strong> {getShiftTiming(confirmedBooking.thursdaySlotId)}</p>
            <p><strong>Friday:</strong> {getShiftTiming(confirmedBooking.fridaySlotId)}</p>
          </div>
          <button className="delete-button" onClick={() => setShowDeleteConfirmation(true)}>
            Delete Booking
          </button>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirmation && (
        <div className="confirmation-popup">
          <div className="confirmation-content">
            <h2>Are you sure?</h2>
            <p>Do you want to delete this booking?</p>
            <div className="confirmation-buttons">
              <button className="cancel-button" onClick={() => setShowDeleteConfirmation(false)}>No</button>
              <button className="confirm-button" onClick={() => handleDeleteBooking(confirmedBooking.id)}>Yes</button>
            </div>
          </div>
        </div>
      )}

      <div className="criteria-container">
        <div className="bg-blue-600 text-white p-4 mb-6 text-center rounded">
          <strong>Important Booking Criteria</strong>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="text-sm text-gray-700 space-y-4">
            <p><strong>✅ Weekdays Only:</strong> Bookings are allowed from Monday to Friday of the upcoming week.</p>
            <p><strong>⏳ Deadline:</strong> Booking will close at 5 PM on Friday.</p>
            <p><strong>🚫 No Weekends:</strong> Saturday and Sunday are blocked for booking.</p>
            <p><strong>🛑 No Past Dates:</strong> Previous dates are not available for selection.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDashboard;