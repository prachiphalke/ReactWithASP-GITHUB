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
      setShifts(response.data);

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
      setStartDate(nextMonday);
      setEndDate(nextMonday);
    } else if (option.value === "weekly") {
      setStartDate(nextWeekStart);
      setEndDate(nextWeekEnd);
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
  
    try {
      // **📌 Check if the user already has a booking for the selected dates**
      const existingBookings = await axios.get(
        `http://localhost:5182/api/CabBooking/listByUserId`,
        { params: { userId } }
      );
  
      const hasExistingBooking = existingBookings.data.some(
        (b) =>
          b.startDate === format(startDate, "yyyy-MM-dd") &&
          b.endDate === format(endDate, "yyyy-MM-dd")
      );
  
      if (hasExistingBooking) {
        toast.error("You have already booked a cab for this date range.");
        return; // Stop further execution
      }
  
      // ✅ **Proceed with booking only if no existing booking found**
      const payload = {
        userId,
        shiftId: selectedShift.id,
        startDate: format(startDate, "yyyy-MM-dd"),
        endDate: format(endDate, "yyyy-MM-dd"),
        leaveDay: leaveDay?.join(", ") || "No leave selected",
        shiftType: 1,
      };
  
      const response = await axios.post(
        isSingleDayBooking
          ? "http://localhost:5182/api/Calendar/book-cab"
          : "http://localhost:5182/api/CabBooking/book-date-range",
        payload
      );
  
      if (response.data.success) {
        setIsBooked(true); 
        setShowModal(true);
        toast.success("Booking successful!");
      } else {
        toast.error(response.data.message || "Booking failed. Please try again.");
      }
    } catch (error) {
      console.error("Booking error:", error);
      toast.error("Booking failed. Please try again.");
    }
  };
  
  

  const handleModalClose = () => {
    setShowModal(false);
    setStartDate(null);
    setEndDate(null);
    setSelectedShift(null);
    setLeaveDay(null);
    setIsBooked(false); // Prevent accidental rebooking
  };
  

  const handleShiftSelect = (e) => {
    const selected = shifts.find((s) => s.id === parseInt(e.target.value));
    setSelectedShift(selected);
  };
  



  const handleBookingSuccess = () => {
    setIsBooked(true); // Disable calendar and button after booking success
  };


  // delete booking code
  useEffect(() => {
    if (userId) {
      const fetchBookings = async () => {
        try {
          setIsLoading(true);
          const response = await axios.get(
            `http://localhost:5182/api/CabBooking/listByUserId`,
            { params: { userId } }
          );
  
          if (response.status === 200) {
            // Group bookings by StartDate and EndDate
            const groupedBookings = response.data.reduce((acc, booking) => {
              const key = `${booking.startDate}-${booking.endDate}`;
              if (!acc[key]) {
                acc[key] = { ...booking, bookingDates: [] };
              }
              acc[key].bookingDates.push(booking.bookingDate);
              return acc;
            }, {});
  
            setBookings(Object.values(groupedBookings));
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
  }, [userId]);
  
 
  
  
 // This will run when the userId is updated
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
/>
          options={[{ value: "single-day", label: "Single Day" }, { value: "weekly", label: "Weekly (Mon - Fri)" }]}
          onChange={handleBookingTypeChange}
          placeholder="Select Booking Type"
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

        <select className="drop-shift" onChange={handleShiftSelect}>
  <option value="">Select Shift</option>
  {shifts.map((shift) => (
    <option key={shift.id} value={shift.id}>
      {format(new Date(shift.startTime), "hh:mm a")} - {format(new Date(shift.endTime), "hh:mm a")}
    </option>
  ))}
</select>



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
          <Typography>Select Leave Day(s):</Typography>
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
          />
        </Box>

        <button 
  onClick={handleBooking}
  className="book-confirm-btn"
  disabled={isBooked || !allDetailsFilled} 
>
  Confirm Booking
</button>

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
                  <p><strong>Shift:</strong> 
                    {shifts.find(s => s.id === booking.shiftId) 
                      ? `${format(new Date(shifts.find(s => s.id === booking.shiftId).startTime), "hh:mm a")} - ${format(new Date(shifts.find(s => s.id === booking.shiftId).endTime), "hh:mm a")}`
                      : "Unknown"}
                  </p>
                  <p><strong>Status:</strong> {booking.status}</p>
                  <p><strong>Leave:</strong> {booking.leaveDay}</p>
            
                  {/* Display all booked dates */}
                  {booking.bookingDates && (
                    <p><strong>Booked Dates:</strong> {booking.bookingDates.join(", ")}</p>
                  )}
            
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
                <p><strong>Shift:</strong> {confirmationDetails.shift || "Not Selected"}</p>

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
