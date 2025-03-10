
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { addDays, isSaturday, isSunday, startOfWeek, format, isBefore, isAfter, isSameDay } from "date-fns";
import axios from "axios";
import 'react-toastify/dist/ReactToastify.css';
import ReactModal from "react-modal";
import '../assets/styles/ITShiftDashboard.css';
import ReactSelect from 'react-select';
import DeleteBooking from "./DeleteBooking";
import { ToastContainer, toast } from "react-toastify";

ReactModal.setAppElement('#root');

const BASE_URL = 'http://localhost:5182';

const ITDashboard = () => {
  const navigate = useNavigate();
  const today = useMemo(() => new Date(), []);
  const userId = useMemo(
    () => sessionStorage.getItem("userId") || localStorage.getItem("userId"),
    []
  );

  // Calculate the next Monday and the start/end of the upcoming week
  const nextMonday = addDays(today, 8 - today.getDay());
  const nextWeekStart = startOfWeek(nextMonday, { weekStartsOn: 1 });
  const nextWeekEnd = addDays(nextWeekStart, 4);

  // Calculate the cutoff time (5 PM on Friday of the current week)
  const cutoffTime = useMemo(() => {
    const cutoff = new Date(today);
    cutoff.setDate(today.getDate() + (5 - today.getDay())); // Friday of the current week
    cutoff.setHours(17, 0, 0, 0); // 5 PM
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
  const [leaveDay, setLeaveDay] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(() => {
    const stored = localStorage.getItem(`bookingConfirmed-${userId}`);
    return stored ? JSON.parse(stored) : false;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState(null);
  const [isSingleDayBooking, setIsSingleDayBooking] = useState(false); // Track booking type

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
        console.log("Fetched shifts:", response.data);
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

  const handleShiftSelect = (event) => {
    const shift = shifts.find((s) => s.id === Number(event.target.value));
    setSelectedShift(shift);
  };

  useEffect(() => {
    if (lastBookingDate && today >= nextWeekStart) {
      setBookingConfirmed(false);
      localStorage.removeItem(`lastBookingDate-${userId}`);
    }
  }, [lastBookingDate, today, nextWeekStart, userId]);

  const filterAvailableDates = (date) => {
    const isAfterCutoff = isAfter(today, cutoffTime); // Check if current time is after cutoff
    const isPastDate = isBefore(date, today); // Block past dates
    const isWeekend = isSaturday(date) || isSunday(date); // Block weekends
    const isInNextWeek = date >= nextWeekStart && date <= nextWeekEnd; // Allow only next week's dates
    const isAlreadyBooked = bookings.some(
      (booking) =>
        isSameDay(new Date(booking.startDate), date) ||
        isSameDay(new Date(booking.endDate), date)
    ); 
  
    return !isAfterCutoff && !isPastDate && !isWeekend && isInNextWeek && !isAlreadyBooked;
  };

  const handleBookingTypeChange = (selectedOption) => {
    setIsSingleDayBooking(selectedOption.value === "single-day");
  
    if (selectedOption.value === "single-day") {
      setStartDate(nextMonday);
      setEndDate(null); // Keep endDate blank for single-day bookings
    } else if (selectedOption.value === "weekly") {
      setStartDate(nextWeekStart);
      setEndDate(nextWeekEnd);
    }
  };

  const handleBooking = async () => {
    if (isAfter(today, cutoffTime)) {
      return setConfirmationMessage("Booking is closed after 5 PM on Friday.");
    }
  
    if (!startDate || !selectedShift) {
      return setConfirmationMessage("All fields must be filled.");
    }
  
    const formattedLeaveDay = leaveDay && leaveDay.length > 0 ? leaveDay.join(', ') : "No leave selected";
    const payload = {
      userId,
      startDate: format(startDate, "yyyy-MM-dd"),
      endDate: format(isSingleDayBooking ? startDate : endDate, "yyyy-MM-dd"), // Ensure endDate is same as startDate for single-day bookings
      shiftId: selectedShift.id,
      leaveDay: formattedLeaveDay,
      shiftType: 0,
      bookingId: crypto.randomUUID(),
    };
  
    try {
      const response = await axios.post(
        isSingleDayBooking
          ? `${BASE_URL}/api/Calendar/book-cab` // Single-day booking endpoint
          : `${BASE_URL}/api/CabBooking/book-date-range`, // Weekly booking endpoint
        payload
      );
  
      if (response.data.success) {
        const newBooking = {
          id: payload.bookingId,
          startDate: format(startDate, "yyyy-MM-dd"),
          endDate: format(isSingleDayBooking ? startDate : endDate, "yyyy-MM-dd"), // Ensure endDate is same as startDate for single-day bookings
          shift: `${format(new Date(selectedShift.startTime), "hh:mm a")} - ${format(new Date(selectedShift.endTime), "hh:mm a")}`,
          leaveDay: formattedLeaveDay,
          status: "Confirmed",
        };
  
        setBookings((prevBookings) => [...prevBookings, newBooking]);
        setBookingDetails(newBooking);
        setShowModal(true);
        setBookingConfirmed(true);
        localStorage.setItem(`bookingConfirmed-${userId}`, JSON.stringify(true));
        localStorage.setItem(`lastBookingDate-${userId}`, new Date().toISOString());
      } else {
        setConfirmationMessage(response.data.message || "Booking failed. Please try again.");
      }
    } catch (error) {
      console.error("Booking error:", error);
      setConfirmationMessage("Booking failed. Please try again.");
    }
  };

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/api/CabBooking/listByUserId`, {
        params: { userId },
      });
  
      if (response.status === 200 && Array.isArray(response.data) && response.data.length > 0) {
        const uniqueBookings = Array.from(new Map(response.data.map(b => [b.id, b])).values());
        const sortedBookings = uniqueBookings.sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
  
        if (sortedBookings.length > 0) {
          setBookings([sortedBookings[0]]);
          setBookingDetails(sortedBookings[0]);
        } else {
          setBookingDetails(null);
          setBookingConfirmed(false); // Reset booking confirmation
          localStorage.removeItem(`bookingConfirmed-${userId}`);
          localStorage.removeItem(`lastBookingDate-${userId}`);
        }
      } else {
        setBookingDetails(null);
        setBookingConfirmed(false); // Reset booking confirmation
        localStorage.removeItem(`bookingConfirmed-${userId}`);
        localStorage.removeItem(`lastBookingDate-${userId}`);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Failed to fetch bookings.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchBookings();
    }
  }, [userId]);

  const handleDeleteSuccess = (deletedBookingId) => {
    setBookings((prevBookings) =>
      prevBookings.filter((booking) => booking.bookingId !== deletedBookingId)
    );
    setBookingDetails(null);
    setBookingConfirmed(false);
  };

  return (
    <div>
      <div className="user-dashboard-header">
        <div className="navbar-left-logo" onClick={() => navigate("/")}>BizMove</div>
        <div className="navbar-right">
          <a href="/profile-update" className="navbar-link">Update Profile</a>
          <span className="navbar-link" onClick={() => navigate("/")}>Logout</span>
        </div>
      </div>

      {loading && <div>Loading...</div>}

      <div className="dashboard-container">
        <div className="booking-container">
          <h2 className="heading2-tagg">Book Your Cab for Support Rotational Shifts - Next Week</h2>
          <h3 className="choose-tag">Welcome, {userName}!</h3>

          <div className="form-container">
            <div className="booking-form-group">
              <label htmlFor="booking-type" className="booking-label">
                Select Booking Type
              </label>
              <ReactSelect
                options={[
                  { value: "single-day", label: "Single Day" },
                  { value: "weekly", label: "Weekly (Mon - Fri)" }
                ]}
                onChange={handleBookingTypeChange}
                placeholder="Select Booking Type"
                className="booking-type-select"
              />
            </div>

            <div className="booking-date-picker-container">
              <div className="booking-date-group">
                <label htmlFor="start-date" className="booking-date-label">From</label>
                <DatePicker
                  selected={startDate || nextMonday}
                  onChange={(date) => setStartDate(date)}
                  minDate={nextWeekStart}
                  maxDate={nextWeekEnd}
                  filterDate={filterAvailableDates}
                  selectsStart
                  disabled={bookingConfirmed || isAfter(today, cutoffTime)} // Disable after booking
                  openToDate={nextMonday}
                  popperPlacement="bottom-start"
                  className="booking-date-picker"
                />
              </div>

              <div className="booking-date-group">
                <label htmlFor="end-date" className="booking-date-label">To</label>
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  minDate={startDate || nextWeekStart}
                  maxDate={nextWeekEnd}
                  filterDate={filterAvailableDates}
                  selectsEnd
                  disabled={isSingleDayBooking || bookingConfirmed || isAfter(today, cutoffTime)} // Disable for single-day bookings
                  openToDate={nextMonday}
                  popperPlacement="bottom-start"
                  className="booking-date-picker"
                />
              </div>
            </div>

            <div className="leave-shift-container">
              <div className="leave-selection-group">
                <label htmlFor="leave-days" className="leave-label">Select Leave Day(s)</label>
                <ReactSelect
                  isMulti
                  options={[
                    { value: "Mon", label: "Monday" },
                    { value: "Tue", label: "Tuesday" },
                    { value: "Wed", label: "Wednesday" },
                    { value: "Thu", label: "Thursday" },
                    { value: "Fri", label: "Friday" },
                    { value: "N/A", label: "No Leave"}
                  ]}
                  value={leaveDay ? leaveDay.map(day => ({ value: day, label: day })) : []}
                  onChange={(selected) => setLeaveDay(selected ? selected.map(day => day.value) : [])}
                  placeholder="Select one or more leave days"
                  className="leave-dropdown"
                  isDisabled={!startDate || bookingConfirmed || isAfter(today, cutoffTime)}
                />
              </div>

              <div className="shift-selection-group">
                <label htmlFor="shift" className="shift-label">Select Shift</label>
                <select
                  className="shift-dropdown"
                  value={selectedShift?.id || ""}
                  onChange={(e) => {
                    const shift = shifts.find((shift) => shift.id === Number(e.target.value));
                    setSelectedShift(shift);
                  }}
                  disabled={!leaveDay || leaveDay.length === 0 || bookingConfirmed || isAfter(today, cutoffTime)}
                >
                  <option value="" disabled>{shifts.length > 0 ? "Choose a shift" : "No shifts available"}</option>
                  {shifts.length > 0 &&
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
                    })}
                </select>
              </div>
            </div>

            <button
              onClick={handleBooking}
              className="book-btn"
              disabled={bookingConfirmed || !startDate || !selectedShift || !!lastBookingDate || isAfter(today, cutoffTime)} // Disable after booking
            >
              Book
            </button>
          </div>
        </div>

        <ReactModal
          isOpen={showModal}
          onRequestClose={() => {
            setShowModal(false);
            fetchBookings();
          }}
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
            <p><strong>Shift:</strong> {bookingDetails?.shift || "Not Available"}</p>
            <p><strong>Leave Day:</strong> {bookingDetails?.leaveDay || "No leave selected"}</p>
          </div>
          <div className="modal-footer">
            <button onClick={() => {
              setShowModal(false);
              fetchBookings();
            }} className="modal-close-btn">Close</button>
          </div>
        </ReactModal>

        {confirmationMessage && <div className="confirmation-message">{confirmationMessage}</div>}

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
                  <p><strong>Shift:</strong> {bookingDetails?.shiftTime || "Not Available"}</p>
                  <p><strong>Status:</strong> {booking.status}</p>
                  <p><strong>Leave:</strong> {booking.leaveDay}</p>
                  <DeleteBooking
                    bookingId={booking.bookingId}
                    userId={booking.userId}
                    onDeleteSuccess={handleDeleteSuccess}
                    fetchBookings={fetchBookings}
                  />
                </div>
              ))
            ) : (
              <p>No bookings found.</p>
            )}
          </div>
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
          <ToastContainer />
        </div>
      </div>
    </div>
  );
};

export default ITDashboard;