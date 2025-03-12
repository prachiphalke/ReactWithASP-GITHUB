import React, { useState, useEffect } from 'react';
import { Snackbar, Alert, CircularProgress } from '@mui/material';
import '../assets/styles/BookingDashboard.css';

const BASE_URL = 'http://localhost:5182';

const BookingDashboard = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('');
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [shifts, setShifts] = useState([]);

  const daysOfWeek = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

  // Fetch shifts from the backend
  useEffect(() => {
    const fetchShifts = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/Shifts/get-all-shifts`);
        if (!response.ok) {
          throw new Error('Failed to fetch shifts.');
        }
        const data = await response.json();
        setShifts(data);
      } catch (error) {
        setAlertMessage('Error loading shifts.');
        setAlertType('error');
        setOpenSnackbar(true);
      }
    };

    fetchShifts();
  }, []);

  // Group shifts by day of the week
  const groupShiftsByDay = () => {
    const groupedShifts = {};
    daysOfWeek.forEach((day) => {
      groupedShifts[day] = shifts.filter((shift) => shift.dayOfWeek === day);
    });
    return groupedShifts;
  };

  const handleDateSelection = (day) => {
    setSelectedDate(day);
    setSelectedTimeSlot(null); // Reset time slot when a new day is selected
  };

  const handleTimeSlotSelection = (timeSlot) => {
    setSelectedTimeSlot(timeSlot);
  };

  const handleSubmit = async () => {
    if (!selectedDate || !selectedTimeSlot) {
      setAlertMessage('Please select a date and time slot.');
      setAlertType('error');
      setOpenSnackbar(true);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/api/Booking/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: selectedDate, timeSlot: selectedTimeSlot }),
      });

      const data = await response.json();

      if (response.ok) {
        setAlertMessage('Booking successful!');
        setAlertType('success');
      } else {
        setAlertMessage(data.message || 'Booking failed. Please try again.');
        setAlertType('error');
      }
    } catch (error) {
      setAlertMessage('An error occurred while booking.');
      setAlertType('error');
    } finally {
      setOpenSnackbar(true);
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => setOpenSnackbar(false);

  const groupedShifts = groupShiftsByDay();

  return (
    <div className="booking-dashboard">
      <h2>Booking Dashboard</h2>
      <div className="week-view">
        {daysOfWeek.map((day) => (
          <div
            key={day}
            className={`day-card ${selectedDate === day ? 'selected' : ''}`}
            onClick={() => handleDateSelection(day)}
          >
            <div className="day-number">{10 + daysOfWeek.indexOf(day)}</div>
            <div className="day-name">{day}</div>
          </div>
        ))}
      </div>

      {selectedDate && (
        <div className="time-slots">
          <h3>Available Time Slots for {selectedDate}</h3>
          {groupedShifts[selectedDate]?.map((shift, index) => (
            <div
              key={index}
              className={`time-slot ${selectedTimeSlot === shift.timeSlot ? 'selected' : ''}`}
              onClick={() => handleTimeSlotSelection(shift.timeSlot)}
            >
              {shift.timeSlot}
            </div>
          ))}
        </div>
      )}

      <button className="submit-button" onClick={handleSubmit} disabled={loading || !selectedTimeSlot}>
        {loading ? <CircularProgress size={20} /> : 'SUBMIT'}
      </button>

      <Snackbar open={openSnackbar} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={alertType} sx={{ width: '100%' }}>
          {alertMessage}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default BookingDashboard;