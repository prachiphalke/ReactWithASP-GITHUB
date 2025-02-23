import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import Select from "react-select";
import Modal from "react-modal";


//import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { TimePicker } from "@mui/x-date-pickers";

import { addDays, isAfter, isSaturday, isSunday, startOfWeek, format, isSameDay } from "date-fns";
import axios from "axios";
import { Box, Typography } from "@mui/material";
import ReactModal from "react-modal";
import "../assets/styles/ITShiftDashboard.css";

// delete booking code
import { ToastContainer, toast } from "react-toastify"; // Reorder here
import DeleteBooking from "./DeleteBooking"; // Reorder here

ReactModal.setAppElement("#root"); // For accessibility

const ITDashboard = () => {
  const navigate = useNavigate();
  const today = useMemo(() => new Date(), []);
  const userId = useMemo(() => sessionStorage.getItem("userId") || localStorage.getItem("userId"), []);
  const userName = localStorage.getItem("username") || "User";

  const nextMonday = useMemo(() => addDays(today, 8 - today.getDay()), [today]);
  const nextWeekStart = startOfWeek(nextMonday, { weekStartsOn: 1 });
  const nextWeekEnd = addDays(nextWeekStart, 4);

  const cutoffTime = useMemo(() => {
    const cutoff = new Date(today);
    cutoff.setDate(today.getDate() + (5 - today.getDay()));
    cutoff.setHours(17, 0, 0, 0); // 5 PM Friday
    return cutoff;
  }, [today]);

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [shifts, setShifts] = useState([]);
  const [selectedShift, setSelectedShift] = useState(null);
  const [leaveDay, setLeaveDay] = useState(null);
  const [isSingleDayBooking, setIsSingleDayBooking] = useState(false);
  const [confirmedDates, setConfirmedDates] = useState(() => {
    const stored = localStorage.getItem(`confirmedDates-${userId}`);
    return stored ? JSON.parse(stored) : [];
  });
  const [confirmationDetails, setConfirmationDetails] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [allDetailsFilled, setAllDetailsFilled] = useState(false);


  const [isBooked, setIsBooked] = useState(false); // to track if booking is done
// delete code
  const [isLoading, setIsLoading] = useState(false); // For managing loading state
  const [bookings, setBookings] = useState([]); // For managing fetched bookings
  const [error, setError] = useState(null); // To store error messages



  const fetchShifts = useCallback(async () => {
    try {
        const response = await axios.get("http://localhost:5182/api/Shifts/get-it-shifts");
        console.log("Fetched Shifts:", response.data); // Debugging: Check the fetched shifts in the console
        setShifts(response.data);
    } catch (error) {
      console.error("Error fetching IT shifts:", error);
    }
  }, []);

  useEffect(() => {
    fetchShifts();
  }, [fetchShifts]);


  useEffect(() => {
    if (startDate && !endDate) {
      setEndDate(startDate);
    }
  }, [startDate, endDate]);


  useEffect(() => {
    if (selectedShift) {
      setAllDetailsFilled(!!startDate && !!endDate);
    } else {
      setAllDetailsFilled(false);
    }
  }, [selectedShift, startDate, endDate]);


  const filterAvailableDates = (date) => {
    const isAfterCutoff = today >= cutoffTime;
    const isPastDate = !isAfter(date, today);
    const isWeekend = isSaturday(date) || isSunday(date);
    const isInNextWeek = date >= nextWeekStart && date <= nextWeekEnd;
    const isAlreadyBooked = confirmedDates.some((confirmedDate) => isSameDay(new Date(confirmedDate), date));

    return !isAfterCutoff && !isPastDate && !isWeekend && isInNextWeek && !isAlreadyBooked;
  };

  const handleBookingTypeChange = (option) => {
    setIsSingleDayBooking(option.value === "single-day");
    if (option.value === "single-day") {
      // When "single-day" is selected, set startDate and endDate to the same date (next Monday)
      setIsSingleDayBooking(true);
      setStartDate(nextMonday);  // Start date will be next Monday
      setEndDate(nextMonday);    // End date is same as start date (single day)
    } else if (option.value === "weekly") {
      // When "weekly" is selected, set a week range (next Monday to next Friday)
      setIsSingleDayBooking(false);
      setStartDate(nextWeekStart); // Start date will be the next week's Monday
      setEndDate(nextWeekEnd);     // End date will be the next week's Friday
    }
  };


  const handleBooking = async () => {
    if (!startDate || !endDate || !selectedShift) {
      alert("All fields must be filled.");
      return;
    }

    if (isSingleDayBooking && startDate.getTime() !== endDate.getTime()) {
      alert("Start and End Date must be the same for Single-Day booking.");
      return;
    }
const payload = {
      userId,
      startDate: format(startDate, "yyyy-MM-dd"),
      endDate: format(endDate, "yyyy-MM-dd"),
      shiftId: selectedShift.id,
      leaveDay: leaveDay?.join(", ") || "No leave selected",
    };

    try {
        const response = await axios.post("http://localhost:5182/api/Calendar/book-cab", payload);
      if (response.data.success) {
        setIsBooked(true); // Disable the calendar for future bookings
        setShowModal(true);
        setConfirmationDetails({
          userId,
          userName,
          startDate: payload.startDate,
          endDate: payload.endDate,
          shift: selectedShift.shiftTime,
          leaveDay: payload.leaveDay || "No leave selected",
          bookingType: isSingleDayBooking ? "Single Day" : "Weekly",
        });

        const newConfirmedDates = isSingleDayBooking
          ? [...confirmedDates, startDate]
          : [...confirmedDates, ...Array.from({ length: 5 }, (_, i) => addDays(nextWeekStart, i))];

        setConfirmedDates(newConfirmedDates);
        localStorage.setItem(`confirmedDates-${userId}`, JSON.stringify(newConfirmedDates));

        setIsBooked(true);  // Prevent further bookings
        setShowModal(true); // Show the modal
      } else {
        alert(response.data.message || "Booking failed. Please try again.");
      }
    } catch (error) {
      console.error("Booking error:", error);
      alert("Booking failed. Please try again.");
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setStartDate(null);
    setEndDate(null);
    setSelectedShift(null);
    setLeaveDay(null);
  };


  const handleShiftSelect = (shift) => {
    setSelectedShift(shift);
  };


  const handleBookingSuccess = () => {
    setIsBooked(true); // Disable calendar and button after booking success
  };


  // delete booking code
  useEffect(() => {
    if (userId) {
      // Prevent fetch if it's already in progress
      const fetchBookings = async () => {
        if (isLoading) return;
        try {
          setIsLoading(true);
          const response = await axios.get(
            `http://localhost:5182/api/CabBooking/listByUserId`,
            { params: { userId } }
          );
          if (response.status === 200) {
            // Filter to include only IT Shift bookings
            const filteredBookings = response.data.filter(booking => booking.shiftType === 1);  // IT Shift
            setBookings(filteredBookings);
          } else {
            toast.error("Failed to fetch bookings.");
          }
        } catch (error) {
          console.error("Error fetching bookings:", error);
          setError("Failed to fetch bookings. Please try again later.");
        } finally {
          setIsLoading(false);
        }
      };

      fetchBookings();
    }
  }, [userId]);  // This will run when the userId is updated
return (
    <div>
      <header className="user-dashboard-header">
        <div className="navbar-left-logo" onClick={() => navigate("/")}>BizMove</div>
        <div className="navbar-right">
          <a href="/profile-update" className="navbar-link">Update Profile</a>
          <a href="/support" className="navbar-link">Customer Support</a>
          <span className="navbar-link" onClick={() => navigate("/")}>Logout</span>
        </div>
      </header>

      <div className="dashboard-container">
        <h2>Book Your Cab for IT Shift - Next Week</h2>
        <h3 className="user-name">Welcome, {userName}!</h3>


        <Select
          options={[{ value: "single-day", label: "Single Day" }, { value: "weekly", label: "Weekly (Mon - Fri)" }]}
          onChange={handleBookingTypeChange}
          placeholder="Select Booking Type"
          className="IT-sel-booking-type"
        />

        <div style={{ display: "flex", gap: "10px" }}>
          <DatePicker
            selected={startDate}
            onChange={(date) => setStartDate(date)}
            filterDate={filterAvailableDates}
            placeholderText="Select Start Date"
            disabled={isBooked}   // Disable the calendar once a booking is done
          />
          <DatePicker
            selected={endDate}
            onChange={(date) => setEndDate(date)}
            filterDate={filterAvailableDates}
            placeholderText="Select End Date"
            disabled={isBooked}   // Disable the calendar once a booking is done
          />
        </div>


        <h1 className="shift-tag-IT">select shift</h1>
        <select className="drop-shift" onChange={(e) => handleShiftSelect(shifts.find((s) => s.id === parseInt(e.target.value)))}>
                    {shifts.length > 0 ? (
                        shifts.map((shift) => {
                            const formatTime = (time) => {
                                const date = new Date(time);
                                return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true });
                            };

                            return (
                                <option key={shift.id} value={shift.id}>
                                    {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                                </option>
                            );
                        })
                    ) : (
                        <option>No Shifts Available</option>
                    )}
               
        </select>

        <Box>
          <Typography><h6 className="IT-Leave-tag">Select Leave Day(s):</h6></Typography>
          <Select
            isMulti
            options={[
              { value: "Monday", label: "Monday" },
              { value: "Tuesday", label: "Tuesday" },
              { value: "Wednesday", label: "Wednesday" },
              { value: "Thursday", label: "Thursday" },
              { value: "Friday", label: "Friday" },
            ]}
            onChange={(selected) => setLeaveDay(selected.map((day) => day.value))}
            className="leave-drop-set"
          />
        </Box>

        <button onClick={handleBooking}
          className="book-confirm-btn"
          disabled={isBooked || !allDetailsFilled} >Confirm Booking</button>


        <div>

          <div className="bookings-list">
            {isLoading ? (
              <p>Loading...</p>
            ) : bookings.length > 0 ? (
              bookings.map((booking) => (
                <div key={booking.id} className="booking-card">
                  <h3>Cab Booking</h3>
                  <p><strong>Start Date:</strong> {booking.startDate}</p>
                  <p><strong>End Date:</strong> {booking.endDate}</p>
                  <p><strong>Shift:</strong> {booking.shiftType === 1 ? 'IT' : 'Normal'}</p>
                  <p><strong>Status:</strong> {booking.status}</p>
                  <p><strong>Leave:</strong> {booking.leaveDay}</p>

                  {/* Delete booking button */}
                  <DeleteBooking
                    bookingId={booking.id}
                    setBookingDetails={setBookings}
                    userId={userId}
                  />
                </div>
              ))
            ) : (
              <p>No bookings found.</p>
            )}
          </div>

          {/*Toast notification*/}
          <ToastContainer />

        </div>
<ReactModal isOpen={showModal}
          onRequestClose={handleModalClose}
          contentLabel="Booking Confirmation">
          <div className="confirmation-modal">
            <h2>Booking Confirmation</h2>
            {confirmationDetails && (
              <div>
                <p><strong>User:</strong> {confirmationDetails.userName}</p>
                <p><strong>From:</strong> {confirmationDetails.startDate}</p>
                <p><strong>To:</strong> {confirmationDetails.endDate}</p>
                <p><strong>Shift:</strong> {confirmationDetails.shift}</p>
                <p><strong>Leave Days:</strong> {confirmationDetails.leaveDay}</p>
              </div>
            )}
            <button onClick={handleModalClose}>Close</button>
          </div>
        </ReactModal>
      </div>
    </div>
  );
}

export default ITDashboard;
