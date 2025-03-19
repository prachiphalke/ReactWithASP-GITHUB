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
  const [isBookingClosed, setIsBookingClosed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTimeSlots();
    calculateFutureWeekDates();
    fetchUserName();
    checkBookingDeadline();
    fetchUserBookingData();
    const deadlineInterval = setInterval(checkBookingDeadline, 60000);
    return () => clearInterval(deadlineInterval);
  }, []);

  const checkBookingDeadline = () => {
    const now = new Date();
    const currentDay = now.getDay(); // 0 = Sunday, 5 = Friday, 6 = Saturday
    const currentHour = now.getHours();
    const currentMinutes = now.getMinutes();
  
    // Check if it's weekend (Saturday or Sunday)
    if (currentDay === 6 || currentDay === 0) {
      setIsBookingClosed(true);
      return;
    }
  
    // Check if it's Friday after 6:55 PM
    if (currentDay === 5 && (currentHour >= 18 && currentMinutes >= 55)) {
      setIsBookingClosed(true);
      return;
    }
  
    // If it's not Friday after 6:55 PM or a weekend, allow booking
    setIsBookingClosed(false);
  };

  const fetchUserBookingData = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        console.warn('User ID not found in localStorage.');
        clearBookingData();
        return;
      }
  
      console.log(`Fetching booking data for user: ${userId}`);
      const response = await fetch(`${BASE_URL}/api/Booking/user/${userId}`);
  
      if (!response.ok) {
        if (response.status === 404) {
          console.log(`No booking found for user: ${userId}`);
          clearBookingData();
          return;
        }
        throw new Error(`Failed to fetch booking data. Status: ${response.status}`);
      }
  
      const data = await response.json();
      console.log('API Response:', data);
  
      if (!data || (Array.isArray(data) && data.length === 0) || Object.keys(data).length === 0) {
        console.log('No valid booking data received.');
        clearBookingData();
        return;
      }
  
      let latestBooking = null;
  
      if (Array.isArray(data)) {
        // Sort bookings by date (descending) and get the latest
        latestBooking = data.sort((a, b) => new Date(b.createdAt || b.from) - new Date(a.createdAt || a.from))[0];
      } else {
        latestBooking = data;
      }
  
      if (latestBooking && latestBooking.userId === userId) {
        setConfirmedBooking(latestBooking);
        setIsBookingActive(true);
        localStorage.setItem('bookingData', JSON.stringify(latestBooking));
      } else {
        console.warn('Retrieved booking does not match current user ID.');
        clearBookingData();
      }
    } catch (error) {
      console.error('Error fetching booking data:', error);
      toast.error('Failed to retrieve your booking data.');
      clearBookingData();
    }
  };
  

  const clearBookingData = () => {
    localStorage.removeItem('bookingData');
    setConfirmedBooking(null);
    setIsBookingActive(false);
  };
  const getMonthName = (date) => {
    return date.toLocaleString('default', { month: 'long' }); // Returns full month name (e.g., "March")
  };

  const getDayInfo = (dayIndex) => {
    if (!startDate) return { date: '', month: '' };
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + dayIndex);
    return {
      date: date.getDate(),
      month: getMonthName(date),
    };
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
    const name = localStorage.getItem('userName');
    console.log('Retrieved username from localStorage:', name); // Debugging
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
    if (isBookingClosed || isBookingActive) {
      return; 
    }
    setSelectedSlots({ ...selectedSlots, [day]: isPTO ? 'PTO' : slotId });
    setShowDropdown(null);
  };

  const toggleDropdown = (day) => {
    if (isBookingClosed || isBookingActive) {
      return; // Don't open dropdown if booking is closed or active
    }
    setShowDropdown(showDropdown === day ? null : day);
  };

  const handleSubmit = async () => {
    if (isBookingClosed) {
      toast.error('Booking is currently closed. Bookings close at 11:55 PM on Friday.');
      return;
    }

    try {
      setLoading(true);
      const userId = localStorage.getItem('userId');
      if (!userId) {
        toast.error('User not logged in. Please log in again.');
        navigate('/');
        return;
      }

      if (!startDate) {
        calculateFutureWeekDates();
        if (!startDate) {
          toast.error('Failed to calculate booking dates. Please refresh the page.');
          return;
        }
      }

      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 4);

      // Make sure mondaySlotId through fridaySlotId are properly set
      // Convert 'PTO' to null and ensure IDs are numbers or null
      const bookingData = {
        userId,
        from: startDate.toISOString().split('T')[0],
        to: endDate.toISOString().split('T')[0],
        mondaySlotId: selectedSlots.MONDAY === 'PTO' ? null : selectedSlots.MONDAY || null,
        tuesdaySlotId: selectedSlots.TUESDAY === 'PTO' ? null : selectedSlots.TUESDAY || null,
        wednesdaySlotId: selectedSlots.WEDNESDAY === 'PTO' ? null : selectedSlots.WEDNESDAY || null,
        thursdaySlotId: selectedSlots.THURSDAY === 'PTO' ? null : selectedSlots.THURSDAY || null,
        fridaySlotId: selectedSlots.FRIDAY === 'PTO' ? null : selectedSlots.FRIDAY || null,
      };

      setBookingDetails(bookingData);
      setShowConfirmation(true);
    } catch (error) {
      console.error('Error preparing booking:', error);
      toast.error('Failed to prepare booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (isBookingClosed) {
      toast.error('Booking is currently closed. Bookings close at 11:55 PM on Friday.');
      setShowConfirmation(false);
      return;
    }
  
    const formattedBookingDetails = {
      ...bookingDetails,
      mondaySlotId: bookingDetails.mondaySlotId === 'PTO' ? null :
        (bookingDetails.mondaySlotId ? parseInt(bookingDetails.mondaySlotId) : null),
      tuesdaySlotId: bookingDetails.tuesdaySlotId === 'PTO' ? null :
        (bookingDetails.tuesdaySlotId ? parseInt(bookingDetails.tuesdaySlotId) : null),
      wednesdaySlotId: bookingDetails.wednesdaySlotId === 'PTO' ? null :
        (bookingDetails.wednesdaySlotId ? parseInt(bookingDetails.wednesdaySlotId) : null),
      thursdaySlotId: bookingDetails.thursdaySlotId === 'PTO' ? null :
        (bookingDetails.thursdaySlotId ? parseInt(bookingDetails.thursdaySlotId) : null),
      fridaySlotId: bookingDetails.fridaySlotId === 'PTO' ? null :
        (bookingDetails.fridaySlotId ? parseInt(bookingDetails.fridaySlotId) : null),
    };
  
    console.log('Submitting Booking Details:', formattedBookingDetails);
  
    try {
      setLoading(true);
      const method = confirmedBooking ? 'PUT' : 'POST';
      const url = confirmedBooking ? `${BASE_URL}/api/Booking/modify/${confirmedBooking.id}` : `${BASE_URL}/api/Booking`;
  
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formattedBookingDetails),
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Backend Error:', errorData);
        let errorMessage = 'Failed to submit booking';
        if (errorData.errors) {
          const validationErrors = Object.values(errorData.errors).flat();
          if (validationErrors.length > 0) {
            errorMessage = validationErrors.join(', ');
          }
        } else if (errorData.title) {
          errorMessage = errorData.title;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
        throw new Error(errorMessage);
      }
  
      const result = await response.json();
      toast.success(confirmedBooking ? 'Booking modified successfully!' : 'Booking confirmed successfully!');
      localStorage.setItem('bookingData', JSON.stringify(result));
      setConfirmedBooking(result);
      setSelectedSlots({});
      setShowConfirmation(false);
      setIsBookingActive(true);
  
      await fetchUserBookingData();
    } catch (error) {
      console.error('Error confirming booking:', error);
      toast.error(error.message || 'Failed to confirm booking. Please try again.');
    } finally {
      setLoading(false);
      setShowConfirmation(false);
    }
  };

  const handleCancel = () => {
    setShowConfirmation(false);
  };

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
          // If response is not JSON, use status text
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      toast.success('Booking deleted successfully!');

      // Clear booking data from localStorage and state
      localStorage.removeItem('bookingData');
      setConfirmedBooking(null);
      setShowDeleteConfirmation(false);
      setIsBookingActive(false);
    } catch (error) {
      console.error('Error deleting booking:', error);
      toast.error(error.message || 'Failed to delete booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleModify = () => {
    if (!confirmedBooking) return;
  
    // Reset the selected slots with the current booking data
    setSelectedSlots({
      MONDAY: confirmedBooking.mondaySlotId,
      TUESDAY: confirmedBooking.tuesdaySlotId,
      WEDNESDAY: confirmedBooking.wednesdaySlotId,
      THURSDAY: confirmedBooking.thursdaySlotId,
      FRIDAY: confirmedBooking.fridaySlotId,
    });
  
    // Set the booking as inactive temporarily to allow modifications
    setIsBookingActive(false);
  };

  const getShiftTiming = (slotId) => {
    if (slotId === null || slotId === undefined || slotId === 0) {
      return 'Leave'; // Return "Leave" if slotId is null, undefined, or 0
    }
    if (slotId === 'PTO') {
      return 'PTO'; // Return "PTO" if slotId is "PTO"
    }
    const slot = timeSlots.find(slot => slot.id === slotId);
    return slot ? `${slot.startTime} - ${slot.endTime}` : 'Leave'; // Return shift timing or "Leave"
  };

  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('bookingData');
    navigate('/');
  };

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
          <span className="navbar-link" onClick={handleLogout}>Logout</span>
        </div>
      </div>

      <div className="booking-container">
        <h1>Book Your Cab for Next Week</h1>
        {isBookingClosed && !isBookingActive && (
          <div className="booking-closed-message">
            <p className="text-red-500 font-bold text-center my-4">
              Booking for next week is now closed. Bookings reopen after the weekend.
            </p>
          </div>
        )}

        <div className="week-view">
          {days.map((day, index) => {
            const dayInfo = getDayInfo(index);
            return (
              <div key={day} className="day-column">
                <div className="day-card">
                  <div className="month-name">{dayInfo.month}</div>
                  <div className="day-number">{dayInfo.date}</div>
                  <div className="day-name">{day}</div>
                </div>

                <div className="time-slot-container">
                  <div
                    className={`time-slot-selector ${(isBookingClosed || isBookingActive) ? 'disabled' : ''}`}
                    onClick={() => toggleDropdown(day)}
                  >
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
                          <div key={slot.id} className="dropdown-item" onClick={() => handleSlotSelect(day, slot.id)}>
                            {slot.startTime} - {slot.endTime}
                          </div>
                        ))
                      ) : (
                        <div className="dropdown-item">No Shifts Available</div>
                      )}
                      <div className="dropdown-item" onClick={() => handleSlotSelect(day, null, true)}>
                        PTO
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          className="submit-button"
          onClick={isBookingActive ? handleModify : handleSubmit}
          disabled={loading || isBookingClosed}
        >
          {loading ? 'SUBMITTING...' : isBookingClosed ? 'BOOKING CLOSED' : isBookingActive ? 'MODIFY' : 'SUBMIT'}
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
            <p><strong>Monday:</strong> {confirmedBooking.slotIds ? getShiftTiming(confirmedBooking.slotIds[0]) : 'Leave'}</p>
            <p><strong>Tuesday:</strong> {confirmedBooking.slotIds ? getShiftTiming(confirmedBooking.slotIds[1]) : 'Leave'}</p>
            <p><strong>Wednesday:</strong> {confirmedBooking.slotIds ? getShiftTiming(confirmedBooking.slotIds[2]) : 'Leave'}</p>
            <p><strong>Thursday:</strong> {confirmedBooking.slotIds ? getShiftTiming(confirmedBooking.slotIds[3]) : 'Leave'}</p>
            <p><strong>Friday:</strong> {confirmedBooking.slotIds ? getShiftTiming(confirmedBooking.slotIds[4]) : 'Leave'}</p>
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