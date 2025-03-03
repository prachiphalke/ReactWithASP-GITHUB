import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Select from "react-select";
import { addDays, isAfter, isSaturday, isSunday, startOfWeek, format, isSameDay } from "date-fns";
import axios from "axios";
import { Box, Typography } from "@mui/material";
import ReactModal from "react-modal";
import "../assets/styles/ITShiftDashboard.css";
import { ToastContainer, toast } from "react-toastify"; 
import DeleteBooking from "./DeleteBooking"; 
import BookingConfirmationPopup from "./BookingConfirmationPopup";

ReactModal.setAppElement("#root"); 

const BASE_URL = 'http://localhost:5182';

const ITDashboard = () => {
  const navigate = useNavigate();
  const today = useMemo(() => new Date(), []);
  const userId = useMemo(() => sessionStorage.getItem("userId") || localStorage.getItem("userId"), []);
  const userName = localStorage.getItem("username") || "User";
  const isFetching = useRef(false);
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
  const [isSubmitting, setIsSubmitting] = useState(false);

    const [isBooked, setIsBooked] = useState(() =>
        localStorage.getItem("isBooked") === "true"
    );

  const [isLoading, setIsLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState(null);
  const [isBookingConfirmed, setIsBookingConfirmed] = useState(false);
  const isWeeklyBooking = !!startDate && !!endDate && startDate !== endDate;
  const [bookingDetails, setBookingDetails] = useState(null);

  const fetchShifts = useCallback(async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/Shifts/get-it-shifts`);

      console.log("Fetched Shifts:", response.data);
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
    const isAfterCutoff = new Date() >= cutoffTime;  
    const isPastDate = !isAfter(date, new Date()); 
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
    setSelectedShift(null);

  };

  const handleBooking = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    if (!startDate || !endDate || !selectedShift) {
      alert("All fields must be filled.");
      setIsSubmitting(false);
      return;
    }

    if (isSingleDayBooking && startDate.getTime() !== endDate.getTime()) {
      alert("Start and End Date must be the same for Single-Day booking.");
      setIsSubmitting(false);
      return;
    }

    try {
      const existingBookings = await axios.get(
        `${BASE_URL}/api/CabBooking/listByUserId`,
        { params: { userId } }
      );

      const hasExistingBooking = existingBookings.data.some(
        (b) =>
          format(new Date(b.startDate), "yyyy-MM-dd") === format(startDate, "yyyy-MM-dd") &&
          format(new Date(b.endDate), "yyyy-MM-dd") === format(endDate, "yyyy-MM-dd")
      );

      if (hasExistingBooking) {
        toast.error("You have already booked a cab for this date range.");
        setIsSubmitting(false);
        return;
      }

      const payload = {
        userId,
        shiftId: selectedShift.id,
        startDate: format(startDate, "yyyy-MM-dd"),
        endDate: format(endDate, "yyyy-MM-dd"),
        leaveDay: leaveDay?.join(", ") || "No leave selected",
        shiftType: 1,
        bookingId: crypto.randomUUID()
      };

      console.log("Booking Payload:", payload);
      console.log("Selected Shift:", selectedShift);
      console.log("API Endpoint:", isSingleDayBooking
        ? `${BASE_URL}/api/Calendar/book-cab`
        : `${BASE_URL}/api/CabBooking/book-date-range}`
      );

      const response = await axios.post(
        isSingleDayBooking
          ? `${BASE_URL}/api/Calendar/book-cab`
          : `${BASE_URL}/api/CabBooking/book-date-range`,
        payload
      );

      const handleBookingSuccess = () => {
        setIsBooked(true);
        localStorage.setItem("isBooked", "true");
        setTimeout(() => {
          window.location.reload();
        }, 1000); // Delay to allow toast to appear
      };

      if (response.status === 200 && response.data.success) {
        setIsBookingConfirmed(true);
        setBookingDetails(response.data.BookingDetails);
    
        const updatedDetails = {
            userName,
            startDate: format(startDate, "yyyy-MM-dd"),
            endDate: format(endDate, "yyyy-MM-dd"),
            shift: `${format(new Date(selectedShift.startTime), "hh:mm a")} - ${format(new Date(selectedShift.endTime), "hh:mm a")}`,
            leaveDay: leaveDay?.join(", ") || "No leave selected",
        };
    
        setConfirmationDetails(updatedDetails);
        console.log("Updated Confirmation Details:", updatedDetails);
    
        setTimeout(() => {
            console.log("Opening modal now...");
            setShowModal(true);
        }, 200);

        setShowModal((prev) => !prev);
        toast.success("Booking successful!", {
          position: "top-right",
          autoClose: 2000,
          className: 'toast-success'
        });

        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        toast.error(response.data.message || "Booking failed. Please try again.");
      }
    } catch (error) {
      console.error("Booking error:", error);
      toast.error("Booking failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    fetchBookings(); 
    setStartDate(null);
    setEndDate(null);
    setSelectedShift(null);
    setLeaveDay(null);
    setIsBooked(false);
    setConfirmationDetails(null);
  };

  const handleShiftSelect = (e) => {
    const selected = shifts.find((s) => s.id === parseInt(e.target.value));
    setSelectedShift(selected);
  };

  const handleToast = (message, type) => {
    if (type === "success") {
      toast.success(message, { position: "top-right", autoClose: 2000 });
    } else if (type === "error") {
      toast.error(message, { position: "top-right", autoClose: 2000 });
    }
  };

  const handleBookingSuccess = () => {
    setIsBooked(true);
  };

  const fetchBookings = async () => {
    if (!userId || isFetching.current) return;
    isFetching.current = true;

    try {
      setIsLoading(true);
      const response = await axios.get(
        `${BASE_URL}/api/CabBooking/listByUserId`,
        { params: { userId } }
      );

      if (response.status === 200) {
        const bookingsData = response.data;


          const hasNextWeekBooking = bookingsData.some(booking => {
              const bookingStart = new Date(booking.startDate);
              return bookingStart >= nextWeekStart && bookingStart <= nextWeekEnd;
          });

          if (hasNextWeekBooking) {
              setIsBooked(true);
              localStorage.setItem("isBooked", "true");
          } else {
              setIsBooked(false); // Reset isBooked if no bookings exist
              localStorage.removeItem("isBooked");
          }



        const groupedBookings = bookingsData.reduce((acc, booking) => {
          const key = `${booking.startDate}-${booking.endDate}`;
          if (!acc[key]) {
            acc[key] = { ...booking, bookingDates: [] };
          }
          if (booking.bookingDate) {
            acc[key].bookingDates.push(booking.bookingDate);
          }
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
      isFetching.current = false;
    }
  };

  useEffect(() => {
    if (userId) {
      fetchBookings();
    }
  }, [userId]);


  return (
    <div>

      <ToastContainer />

      <header className="user-dashboard-header">
        <div className="navbar-left-logo" onClick={() => navigate("/")}>BizMove</div>
        <div className="navbar-right">
          <a href="/profile-update" className="navbar-link">Update Profile</a>
          <span className="navbar-link" onClick={() => navigate("/")}>Logout</span>
        </div>
      </header>

      <div className="dashboard-container">
        <h2>Book Your Cab for IT Shift - Next Week</h2>
        <h3 className="user-name">Welcome, {userName}!</h3>


        <Select
          options={[
            { value: "single-day", label: "Single Day" },
            { value: "weekly", label: "Weekly (Mon - Fri)" }
          ]}
          onChange={handleBookingTypeChange}
          placeholder="Select Booking Type"
          className="IT-sel-booking-type"
          isDisabled={isBooked}
        />

        <div style={{ display: "flex", gap: "10px" }}>
          <DatePicker
            selected={startDate}
            onChange={(date) => setStartDate(date)}
            filterDate={filterAvailableDates}
            placeholderText="Select Start Date"
            disabled={isBooked}
          />
          <DatePicker
            selected={endDate}
            onChange={(date) => setEndDate(date)}
            filterDate={filterAvailableDates}
            placeholderText="Select End Date"
            disabled={isBooked}
          />
        </div>

        <h1 className="shift-tag-IT">select shift</h1>
        <select className="drop-shift"
          onChange={handleShiftSelect}
          disabled={isBooked || new Date() >= cutoffTime}
        >
          <option value="">Select Shift</option>
          {shifts.map((shift) => (
            <option key={shift.id} value={shift.id}>
              {format(new Date(shift.startTime), "hh:mm a")} - {format(new Date(shift.endTime), "hh:mm a")}
            </option>
          ))}
        </select>

        <Box>
          <Typography><h6 className="IT-Leave-tag">Select Leave Day(s):</h6></Typography>
          <Select
            isMulti
            options={[
              { value: "No leave", label: "No Leave" },
              { value: "Monday", label: "Monday" },
              { value: "Tuesday", label: "Tuesday" },
              { value: "Wednesday", label: "Wednesday" },
              { value: "Thursday", label: "Thursday" },
              { value: "Friday", label: "Friday" },
            ]}
            onChange={(selected) => setLeaveDay(selected.map((day) => day.value))}
            className="leave-drop-set"
            isDisabled={isBooked || new Date() >= cutoffTime}
          />
        </Box>

        <button
            onClick={handleBooking}
            className="book-confirm-btn"
            disabled={isBooked || !allDetailsFilled || isSubmitting || new Date() >= cutoffTime}
        >
            {isBooked ? "Already Booked" : "Confirm Booking"}
        </button>

        <div>

          <div className="bookings-list">
            {isLoading ? (
              <p>Loading...</p>
            ) : bookings.length > 0 ? (
              bookings.map((booking) => (
                <div key={booking.id || `${booking.startDate}-${booking.endDate}`} className="booking-card">
                  <h3>Cab Booking</h3>
                  <p><strong>Start Date:</strong> {new Date(booking.startDate).toLocaleDateString()}</p>
                  <p><strong>End Date:</strong> {new Date(booking.endDate).toLocaleDateString()}</p>
                  <p><strong>Shift:</strong>
                    {shifts.find(s => s.id === booking.shiftId)
                      ? `${format(new Date(shifts.find(s => s.id === booking.shiftId).startTime), "hh:mm a")} - ${format(new Date(shifts.find(s => s.id === booking.shiftId).endTime), "hh:mm a")}`
                      : "Unknown"}
                  </p>
                  <p><strong>Status:</strong> {booking.status}</p>
                  <p><strong>Leave:</strong> {booking.leaveDay || "None"}</p>

                  {/* Display all booked dates */}
                  {booking.bookingDates.length > 0 && (
                    <p><strong>Booked Dates:</strong> {booking.bookingDates.join(", ")}</p>
                  )}

                  {/*Correct placement of DeleteBooking component */}
                  <DeleteBooking
                    bookingId={booking.id || booking.bookingId} // Ensure correct property
                    userId={userId}
                    setBookingDetails={setBookings}
                    fetchBookings={fetchBookings} // Pass this prop
                    handleToast={handleToast} // Pass the toast function
                  />
                </div>
              ))
            ) : (
              <p>No bookings found.</p>
            )}
          </div>

        </div>
        <ReactModal
          isOpen={showModal}
          onRequestClose={handleModalClose}
          contentLabel="Booking Confirmation"
        >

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

        {isBookingConfirmed && (isWeeklyBooking || isWeeklyBooking === false) && (
          <BookingConfirmationPopup details={confirmationDetails} />
        )}

      </div>
    </div>
  );
}

export default ITDashboard;
