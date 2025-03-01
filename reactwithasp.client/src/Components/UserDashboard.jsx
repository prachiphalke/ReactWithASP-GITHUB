import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { addDays, isSaturday, isSunday, startOfWeek, format } from "date-fns";
import axios from "axios";
import 'react-toastify/dist/ReactToastify.css'; // Make sure the casing is exactly like this
import ReactModal from "react-modal"; // Import React Modal
import "../assets/styles/UserDashboard.css";
import ReactSelect from 'react-select';
import { Box, Typography } from '@mui/material';
import DeleteBooking from "./DeleteBooking";
import { ToastContainer, toast } from "react-toastify";

ReactModal.setAppElement('#root');

const BASE_URL = 'http://localhost:5182';
const UserDashboard = () => {
  const navigate = useNavigate();
  const today = useMemo(() => new Date(), []);
  const userId = useMemo(
    () => sessionStorage.getItem("userId") || localStorage.getItem("userId"),
    []
  );

  const nextMonday = addDays(today, 8 - today.getDay());
  const nextWeekStart = startOfWeek(nextMonday, { weekStartsOn: 1 });
  const nextWeekEnd = addDays(nextWeekStart, 4); // Friday of next week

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
  const [confirmationMessage, setConfirmationMessage] = useState(null);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [shiftType] = useState("normal");
  const [loading, setLoading] = useState(false);
  const [leaveDay, setLeaveDay] = useState(null); // State for the leave day
  const [showModal, setShowModal] = useState(false); // Modal visibility
  const [bookingConfirmed, setBookingConfirmed] = useState(() => {
    const stored = localStorage.getItem(`bookingConfirmed-${userId}`);
    return stored ? JSON.parse(stored) : false; // Default to false if not found
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [bookings, setBookings] = useState([]);


  useEffect(() => {
    const savedBookingConfirmed = localStorage.getItem(`bookingConfirmed-${userId}`);
    setBookingConfirmed(savedBookingConfirmed ? JSON.parse(savedBookingConfirmed) : false);
  }, [userId]);
  const [lastBookingDate, setLastBookingDate] = useState(
    localStorage.getItem(`lastBookingDate-${userId}`)
      ? new Date(localStorage.getItem(`lastBookingDate-${userId}`))
      : null
  );

  const userName = localStorage.getItem("username") || "User";
  console.log("Retrieved username:", userName);


  useEffect(() => {
    const fetchShifts = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `${BASE_URL}/api/Shifts/get-normal-shifts`
        );
        console.log("Fetched shifts:", response.data); // Debugging log
        setShifts(response.data);
      } catch (error) {
        console.error("Error fetching shifts:", error);
        setConfirmationMessage(
          "Failed to load shifts. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchShifts();
  }, [shiftType]);

  const handleShiftSelect = (shift) => {
    setSelectedShift(shift);
    console.log("Selected Shift:", selectedShift);
  };

    const handleToast = (message, type) => {
      if (type === "success") {
        toast.success(message, { position: "top-right", autoClose: 1000 });
      } else if (type === "error") {
        toast.error(message, { position: "top-right", autoClose: 1000 });
      }
    };
  

  useEffect(() => {
    if (lastBookingDate && today >= nextWeekStart) {
      setBookingConfirmed(false);
      localStorage.removeItem(`lastBookingDate-${userId}`);
    }
  }, [lastBookingDate, today, nextWeekStart, userId]);

  const filterAvailableDates = (date) => {
    const isValidDay = !isSaturday(date) && !isSunday(date);
    return date >= nextWeekStart &&
      date <= nextWeekEnd &&
      isValidDay &&
      today < cutoffTime;
  };

  const handleBooking = async () => {
    if (!startDate || !endDate || !selectedShift) {
      return setConfirmationMessage("All fields must be filled.");
    }

    if (startDate >= endDate) {
      return setConfirmationMessage("End Date must be after Start Date.");
    }

    const formattedLeaveDay = leaveDay && leaveDay.length > 0 ? leaveDay.join(', ') : "No leave selected";
    const payload = {
      userId,
      shiftId: selectedShift.id,
      startDate: format(startDate, "yyyy-MM-dd"),
      endDate: format(endDate, "yyyy-MM-dd"),
      leaveDay: formattedLeaveDay,
      bookingId: crypto.randomUUID()
    };
    console.log('Payload:', payload);
    try {
      const response = await axios.post(
        `${BASE_URL}/api/CabBooking/book-date-range`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );


      if (response.data.success) {
        const newBooking = {
          id: crypto.randomUUID(), 
          startDate: format(startDate, "yyyy-MM-dd"),
          endDate: format(endDate, "yyyy-MM-dd"),
          shiftId: selectedShift?.id || null,
          shift: selectedShift?.startTime && selectedShift?.endTime
            ? `${format(new Date(selectedShift.startTime), "hh:mm a")} - ${format(new Date(selectedShift.endTime), "hh:mm a")}`
            : "Not Available",
          shiftTime: selectedShift?.shiftTime ? selectedShift.shiftTime : "Not Available",
          leaveDay: leaveDay && Array.isArray(leaveDay) && leaveDay.length > 0
            ? leaveDay.join(', ')
            : "No leave selected",
          status: response.data.status || "Confirmed",
        };

        setBookings((prevBookings) => [newBooking, ...prevBookings]);
        setBookingDetails(newBooking);
        setRefreshKey(prev => prev + 1);

        setLastBookingDate(new Date());
        localStorage.setItem(`lastBookingDate-${userId}`, new Date().toISOString());
        setConfirmationMessage(response.data.message);
        setBookingConfirmed(true);
        localStorage.setItem(`bookingConfirmed-${userId}`, JSON.stringify(true));
        setShowModal(true);

        toast.success("Cab booked successfully!");


        await fetchBookings();
      } else {
        setConfirmationMessage(response.data.message || "Booking failed. Please try again.");
      }
    } catch (error) {
      console.error("Booking error:", error);
      setConfirmationMessage("Booking failed. Please try again.");
    }
  };

  let hasShownNoBookingsToast = false; 

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/CabBooking/listByUserId`,
        { params: { userId } }

      );
      if (response.status === 200 && response.data.length > 0) {

        const uniqueBookings = Array.from(new Map(response.data.map(b => [b.id, b])).values());
        const sortedBookings = uniqueBookings.sort((a, b) => new Date(b.date) - new Date(a.date));

        setBookings([sortedBookings[0]]); 
        setBookingDetails(sortedBookings[0]); 
      }else {
        if (!bookingDetails && bookings.length === 0 && !hasShownNoBookingsToast) {
          toast.error("No bookings found.");
          hasShownNoBookingsToast = true; // Set flag to true to avoid duplicate notifications
        }
        setBookingDetails(null);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      if (!hasShownNoBookingsToast) {
        toast.error("Failed to fetch bookings.");
        hasShownNoBookingsToast = true;
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    fetchBookings();
  }, [userId]);

  return (
    <div>
      <ToastContainer />
      <div className="user-dashboard-header">
        <div className="navbar-left-logo" onClick={() => navigate("/")}>BizMove</div>
        <div className="navbar-right">
          <a href="/profile-update" className="navbar-link">Update Profile</a>
          <a href="/support" className="navbar-link">Customer Support</a>
          <span className="navbar-link" onClick={() => navigate("/")}>Logout</span>
        </div>
      </div>

      {loading && <div>Loading...</div>}

      <div className="dashboard-container">

        <h2 className="heading2-tagg">Book Your Cab for Next Week</h2>
        <h3 className="choose-tag">Choose Start & End Dates From the Dropdown Calendar</h3>
        <div style={{ display: "flex", gap: "20px" }}>
          <div className="calendar-picker">
            <label htmlFor="start-date" style={{ display: "block", fontWeight: "bold" }} className="from-tag-user">From</label>
            <DatePicker
              selected={startDate || nextMonday}
              onChange={(date) => setStartDate(date)}
              minDate={nextWeekStart}
              maxDate={nextWeekEnd}
              filterDate={filterAvailableDates}
              selectsStart
              disabled={bookingConfirmed}
              openToDate={nextMonday} 
              popperPlacement="bottom-start"
              calendarClassName="calendar-dropdown"
           
            />
            {startDate && (
              <div className="ui-selection">
                <p className="selected-date-start">
                  <strong>From:</strong> {format(startDate, 'yyyy-MM-dd')}
                </p>
              </div>
            )}
          </div>

          <div className="date-picker">
            <label htmlFor="end-date" style={{ display: "block", fontWeight: "bold" }} className="to-tag-user">To</label>
            <DatePicker
              selected={endDate}
              onChange={(date) => setEndDate(date)}
              minDate={startDate || nextWeekStart}
              maxDate={nextWeekEnd}
              filterDate={filterAvailableDates}
              selectsEnd
              disabled={bookingConfirmed}
              openToDate={nextMonday}
              popperPlacement="bottom-start"
              calendarClassName="calendar-dropdown"
            
            />
            {endDate && (
              <div className="ui-selection">
                <p><strong>To:</strong> {format(endDate, 'yyyy-MM-dd')}</p>
              </div>
            )}
          </div>
        </div>

        <Box mb={4}>
          <Typography variant="h6"><h6 className="user-leave-tag">Select Leave Day(s)</h6></Typography>
          <ReactSelect
            isMulti
            options={[
              { value: "Mon", label: "Monday" },
              { value: "Tue", label: "Tuesday" },
              { value: "Wed", label: "Wednesday" },
              { value: "Thu", label: "Thursday" },
              { value: "Fri", label: "Friday" },
            ]}
            value={leaveDay ? leaveDay.map(day => ({ value: day, label: day })) : []}
            onChange={(selected) => setLeaveDay(selected ? selected.map(day => day.value) : [])}
            placeholder="Select one or more leave days"
            className="leave-drop-set"
            isDisabled={bookingConfirmed}
          />
        </Box>

        <Box mb={4}>
          <div className="shift-dropdown-container">
            <h3 className="shift-heading">Select Your Shift:</h3>
            <select
              className="shift-dropdown"
              value={selectedShift?.id || ""}
              disabled={bookingConfirmed}
              onChange={(e) => {
                const shift = shifts.find((shift) => shift.id === Number(e.target.value));
                setSelectedShift(shift);
                console.log("Selected shift:", shift);
              }}
            >
              <option value="" disabled>Choose a shift</option>
              {shifts.length > 0 ? (
                shifts.map((shift) => {
                  const formatTime = (dateTime) => {
                    return new Date(dateTime).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    });
                  };

                  return (
                    <option key={shift.id} value={shift.id}>
                      {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                    </option>
                  );
                })
              ) : (
                <option disabled>No shifts available</option>
              )}
            </select>

          </div>
        </Box>
        <button
          onClick={handleBooking}
          className="book-btn"
          disabled={bookingConfirmed || !startDate || !endDate || !selectedShift || !!lastBookingDate || leaveDay}
        >
          Book Cab
        </button>

        <ReactModal
          isOpen={showModal}
          onRequestClose={() => setShowModal(false)}
          contentLabel="Booking Confirmation"
          className="modal-content"
          overlayClassName="modal-overlay"
        >
          <div className="modal-header">
            <h2>Booking Confirmation</h2>
          </div>
          <div className="modal-body">
            <h3>Booking Details:</h3>
            <p><strong>From:</strong> {bookingDetails?.startDate ? format(new Date(bookingDetails.startDate), "yyyy-MM-dd") : "N/A"}</p>
            <p><strong>To:</strong> {bookingDetails?.endDate ? format(new Date(bookingDetails.endDate), "yyyy-MM-dd") : "N/A"}</p>
            <p><strong>Shift:</strong>
              {bookingDetails?.shiftId && shifts?.length > 0
                ? (() => {
                  const selectedShift = shifts.find(s => s.id === bookingDetails.shiftId);
                  return selectedShift
                    ? `${format(new Date(selectedShift.startTime), "hh:mm a")} - ${format(new Date(selectedShift.endTime), "hh:mm a")}`
                    : "Shift Not Found";
                })()
                : "Not Available"}
            </p>
            <p><strong>Status:</strong> {bookingDetails?.status || "Pending"}</p>
            <p><strong>Leave Day:</strong> {bookingDetails?.leaveDay || "No leave selected"}</p>
          </div>
          <div className="modal-footer">
            <button onClick={() => setShowModal(false)} className="modal-close-btn">Close</button>
          </div>
        </ReactModal>

        {confirmationMessage && <div className="confirmation-message">{confirmationMessage}</div>}



        <div>
          <div key={refreshKey} className="bookings-list">
            {isLoading ? (
              <p>Loading...</p>
            ) : bookings.length > 0 ? (
              bookings.map((booking) => (
                <div key={booking.id} className="booking-card">
                  <h3>Cab Booking</h3>
                  <p><strong>Start Date:</strong> {booking.startDate ? format(new Date(booking.startDate), "yyyy-MM-dd") : "N/A"}</p>
                  <p><strong>End Date:</strong> {booking.endDate ? format(new Date(booking.endDate), "yyyy-MM-dd") : "N/A"}</p>
                  <p><strong>Shift Time:</strong> {booking?.shiftTime || "Not Available"}</p>
                  <p><strong>Status:</strong> {booking.status}</p>
                  <p><strong>Leave:</strong> {booking.leaveDay}</p>

                  <DeleteBooking
                    bookingId={booking.id || booking.bookingId} 
                    setBookingDetails={setBookings}
                    fetchBookings={() => {
                      fetchBookings();
                    }}
                    userId={userId}
                    handleToast={handleToast} 
                  />
                </div>
              ))
            ) : (
              <p>No bookings found.</p>
            )}
          </div>

        </div>
        <div className="main">
         
          <div className="bg-blue-600 text-white p-4 mb-6 text-center rounded">
            <strong><mark>Important Booking Criteria</mark></strong>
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
    </div>
  );
};
export default UserDashboard;
