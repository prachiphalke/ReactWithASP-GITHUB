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


//delete booking
import DeleteBooking from "./DeleteBooking";
import { ToastContainer, toast } from "react-toastify";



// Enable accessibility for modals (this is required for screen readers)
ReactModal.setAppElement('#root');

const BASE_URL = 'http://localhost:5182';
const UserDashboard = () => {
  const navigate = useNavigate();
  const today = useMemo(() => new Date(), []);
  const userId = useMemo(
    () => sessionStorage.getItem("userId") || localStorage.getItem("userId"),
    []
  );


  // Calculate next week's Monday and Friday range
  const nextMonday = addDays(today, 8 - today.getDay());
  const nextWeekStart = startOfWeek(nextMonday, { weekStartsOn: 1 });
  const nextWeekEnd = addDays(nextWeekStart, 4); // Friday of next week

  const cutoffTime = useMemo(() => {
    const cutoff = new Date(today);
    cutoff.setDate(today.getDate() + (5 - today.getDay()));
    cutoff.setHours(17, 0, 0, 0); // 5 PM Friday
    return cutoff;
  }, [today]);

  // State management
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


  // delete code
  const [isLoading, setIsLoading] = useState(false); // For managing loading state
  const [bookings, setBookings] = useState([]); // For managing fetched bookings
  const [error, setError] = useState(null); // To store error messages


  useEffect(() => {
    const savedBookingConfirmed = localStorage.getItem(`bookingConfirmed-${userId}`);
    setBookingConfirmed(savedBookingConfirmed ? JSON.parse(savedBookingConfirmed) : false);
  }, [userId]);
  const [lastBookingDate, setLastBookingDate] = useState(
    localStorage.getItem(`lastBookingDate-${userId}`)
      ? new Date(localStorage.getItem(`lastBookingDate-${userId}`))
      : null
  );

  // Pull username from localStorage
  const userName = localStorage.getItem("username") || "User";
  console.log("Retrieved username:", userName);

  // Fetch shifts from the API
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



  // Ensure `handleShiftSelect` is declared outside of useEffect
  const handleShiftSelect = (shift) => {
    setSelectedShift(shift);
    console.log("Selected Shift:", selectedShift);

  };
  useEffect(() => {
    if (lastBookingDate && today >= nextWeekStart) {
      setBookingConfirmed(false);
      localStorage.removeItem(`lastBookingDate-${userId}`);
    }
  }, [lastBookingDate, today, nextWeekStart, userId]);

  const filterAvailableDates = (date) => {
    const isValidDay = !isSaturday(date) &&
      !isSunday(date);
    return date >= nextWeekStart &&
      date <= nextWeekEnd &&
      isValidDay &&
      today < cutoffTime;
  };


  const handleBooking = async () => {
    // Check if any mandatory field is missing
    if (!startDate || !endDate || !selectedShift) {
      return setConfirmationMessage("All fields must be filled.");
    }

    // Ensure start date is before end date
    if (startDate >= endDate) {
      return setConfirmationMessage("End Date must be after Start Date.");
    }

    // Preparing the payload
    const formattedLeaveDay = leaveDay && leaveDay.length > 0 ? leaveDay.join(', ') : "No leave selected";
    const payload = {
      userId,
      startDate: format(startDate, "yyyy-MM-dd"),
      endDate: format(endDate, "yyyy-MM-dd"),
      shiftId: selectedShift.id,
      leaveDay: formattedLeaveDay,
      shiftType: 0,  // Set correct value
      bookingId: crypto.randomUUID()  // Generate unique ID
    };
    console.log('Payload:', payload);
    try {
      const response = await axios.post(
        `${BASE_URL}/api/CabBooking/book-date-range`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      // Update booking details state
      if (response.data.success) {
        setBookingDetails({
          startDate: format(startDate, "yyyy-MM-dd"),
          endDate: format(endDate, "yyyy-MM-dd"),
          shift: selectedShift ? selectedShift.shiftTime : "N/A",  // Ensure shift is not empty
          leaveDay: leaveDay ? leaveDay.join(', ') : "No leave selected",
        });

        setLastBookingDate(new Date());
        localStorage.setItem(`lastBookingDate-${userId}`, new Date().toISOString());
        setConfirmationMessage(response.data.message);
        setBookingConfirmed(true);
        localStorage.setItem(
          `bookingConfirmed-${userId}`,
          JSON.stringify(true)
        );
        setShowModal(true);  // Show booking confirmation modal
      } else {
        // Handle server-side validation failure
        setConfirmationMessage(response.data.message || "Booking failed. Please try again.");
      }
    } catch (error) {
      console.error("Booking error:", error);
      setConfirmationMessage("Booking failed. Please try again.");
    }
  };



  // delete booking Component

  // Fetch bookings by userId
  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/api/CabBooking/listByUserId`, {
        params: { userId },
      });

      console.log("API Response:", response.data); // Debugging response data

      if (response.status === 200 && Array.isArray(response.data) && response.data.length > 0) {
        // Remove duplicate bookings using `id`
        const uniqueBookings = Array.from(new Map(response.data.map(b => [b.id, b])).values());

        // Sort bookings by latest date first
        const sortedBookings = uniqueBookings.sort((a, b) => new Date(b.date) - new Date(a.date));

        console.log("Sorted Bookings:", sortedBookings); // Debugging

        if (sortedBookings.length > 0) {
          setBookings([sortedBookings[0]]);
          setBookingDetails(sortedBookings[0]);
        } else {
          setBookingDetails(null); // Avoid setting undefined
        }
      } else {
        toast.error("No bookings found.");
        setBookingDetails(null);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Failed to fetch bookings.");
    } finally {
      setIsLoading(false);
    }
  };

  // UseEffect to fetch bookings on component mount
  useEffect(() => {
    if (userId) {
      fetchBookings();
    }
  }, [userId]);




  return (
    <div>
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
        {/* Date Pickers with Dropdown */}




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
              openToDate={nextMonday} // Make sure the calendar opens to the upcoming Monday
              popperPlacement="bottom-start"
              calendarClassName="calendar-dropdown"
            // dayClassName={(date) => filterAvailableDates(date) ? "date-available" : "date-disable"}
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
              openToDate={nextMonday} // Make sure the calendar opens to the upcoming Monday
              popperPlacement="bottom-start"
              calendarClassName="calendar-dropdown"
            // dayClassName={(date) => filterAvailableDates(date) ? "date-available" : "date-disable"}
            />
            {endDate && (
              <div className="ui-selection">
                <p><strong>To:</strong> {format(endDate, 'yyyy-MM-dd')}</p>
              </div>
            )}
          </div>
        </div>
        {/* Leave Selection */}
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
          />
        </Box>


        {/* Shift Section - Only Normal Shifts */}
        <Box mb={4}>
          <div className="shift-dropdown-container">


            <h3 className="shift-heading">Select Your Shift:</h3>
            <select
              className="shift-dropdown"
              value={selectedShift?.id || ""}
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
          disabled={bookingConfirmed || !startDate || !endDate || !selectedShift || !!lastBookingDate}
        >
          Book Cab
        </button>


        {/* Modal for displaying booking details */}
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
            <p><strong>From:</strong> {bookingDetails?.startDate}</p>
            <p><strong>To:</strong> {bookingDetails?.endDate}</p>
            <p><strong>Shift:</strong> {bookingDetails?.shift}</p>
            <p><strong>Leave Day:</strong> {bookingDetails?.leaveDay || "No leave selected"}</p>
          </div>
          <div className="modal-footer">
            <button onClick={() => setShowModal(false)} className="modal-close-btn">Close</button>
          </div>
        </ReactModal>
        {/* Confirmation Message */}
        {confirmationMessage && <div className="confirmation-message">{confirmationMessage}</div>}

        {/* delete booking code */}

        <div>

          <div className="bookings-list">
            {isLoading ? (
              <p>Loading...</p>
            ) : bookings.length > 0 ? (
              bookings.map((booking) => (
                <div key={booking.id} className="booking-card">
                  <h3>Cab Booking</h3>
                  <p><strong>Start Date:</strong> {bookingDetails?.startDate?.split("T")[0] || "Not Available"}</p>
                  <p><strong>End Date:</strong> {bookingDetails?.endDate?.split("T")[0] || "Not Available"}</p>
                  <p><strong>Shift Time:</strong> {bookingDetails?.shiftTime || "Not Available"}</p>
                  <p><strong>Status:</strong> {booking.status}</p>
                  <p><strong>Leave:</strong> {booking.leaveDay}</p>

                  {/* Delete booking button */}
                  <DeleteBooking
                    bookingId={booking.bookingId}
                    userId={booking.userId}
                    setBookingDetails={setBookingDetails}
                    fetchBookings={fetchBookings} // Pass this prop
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
        <div className="main">
          {/* Simple banner with Criteria Note */}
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
