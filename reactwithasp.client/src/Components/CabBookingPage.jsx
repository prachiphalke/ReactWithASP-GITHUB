import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import "../assets/styles/CabBookingPage.css";
import { FaDownload } from "react-icons/fa";

const BASE_URL = 'http://localhost:5182';
const CabBookingPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredBookings, setFilteredBookings] = useState([]);
  const navigate = useNavigate();
  const [setLeaveRequest] = useState(null);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return !isNaN(date.getTime()) ? date.toISOString().split("T")[0] : "Invalid date";
  };

  const sanitizeSheetName = (name) => {
    return name.replace(/[:\\/?*[\]]/g, "_"); // Replace invalid characters with "_"
  };


  const fetchUserName = async (userId) => {
    try {
        const response = await fetch(`${BASE_URL}/api/users/${userId}`); // Modify API endpoint as needed
      if (!response.ok) {
        throw new Error("Failed to fetch user data");
      }
      const userData = await response.json();
      return userData.name || "Unknown";
    } catch (error) {
      console.error("Error fetching user name:", error);
      return "Unknown";
    }
  };
  



  const fetchBookings = async () => {
    try {
        const response = await fetch(`${BASE_URL}/api/CabBooking/list`);
      if (!response.ok) {
        throw new Error("Failed to fetch bookings");
      }
      const data = await response.json();
  
      console.log("Fetched bookings:", data); // Debugging log
  
      data.sort((a, b) => b.id - a.id);
  
      // Add user name and other defaults if needed
      for (let booking of data) {
        // Fetch username from your data or using fetchUserName
        booking.user = booking.userName || await fetchUserName(booking.userId) || "Unknown"; // Fetch if userName is missing
  
        booking.leaveDay = booking.leaveDay || "No leave request";
        // Ensure the shiftType is displayed correctly
        booking.shiftType = booking.shiftType === 1 ? "IT Shift" : "Normal Shift";
        booking.shiftTime = booking.shiftTime || "Not specified";
      }
  
      setBookings(data);
      setFilteredBookings(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setLoading(false);
    }
  };
  

  useEffect(() => {
    const storedLeave = localStorage.getItem("leaveRequest");
    if (storedLeave) {
      setLeaveRequest(JSON.parse(storedLeave));
    }
  }, []); // No dependencies needed

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    console.log("Updated bookings:", bookings); // Debugging log
  }, [bookings]);

  useEffect(() => {
    const results = bookings.filter((booking) =>
      (booking.user && booking.user.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (booking.userId && booking.userId.includes(searchTerm)) // Allow searching by userId
    );

    setFilteredBookings(results);
  }, [searchTerm, bookings]);

  const handleSearch = (event) => {
    event.preventDefault();
  };

  const handleLogout = () => navigate("/");

  const handleExport = () => {
    if (bookings.length === 0) {
      alert("No bookings available to export.");
      return;
    }

    const groupedByShift = bookings.reduce((acc, booking) => {
      const shiftKey = booking.shiftType; // Use shiftType as the grouping key
      if (!acc[shiftKey]) {
        acc[shiftKey] = [];
      }
      acc[shiftKey].push({
        "Booking ID": booking.id,
        "Booking Date": `${formatDate(booking.startDate)} - ${formatDate(booking.endDate)}`,
        User: booking.user,
        Address: booking.address || "Not provided",
        "Mobile Number": booking.mobileNumber || "Not provided",
        Status: booking.status,
        "Leave Request": booking.leaveDay || "No leave request",
        "Shift Type": booking.shiftType || "Normal Shift",
        "Shift Time": booking.shiftTime || "Not specified",
      });
      return acc;
    }, {});

    const workbook = XLSX.utils.book_new();

    Object.entries(groupedByShift).forEach(([shift, data]) => {
      if (data.length > 0) {
        const sanitizedShiftName = sanitizeSheetName(shift); // Sanitize sheet name
        const worksheet = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(workbook, worksheet, sanitizedShiftName);
      }
    });

    if (workbook.SheetNames.length === 0) {
      alert("No data available for export.");
      return;
    }

    XLSX.writeFile(workbook, "ShiftBookings.xlsx");
  };

  return (
    <div className="cab-booking-page">
      <div className="user-dashboard-header-cab">
        <div className="navbar-left-cab">BizMove</div>
        <div className="navbar-right-cab">
          <a href="/AdminDashboard" className="navbar-link">Dashboard</a>
          <a href="/add-shift" className="navbar-link">Add Shift</a>
          <a href="/nodal-point" className="navbar-link">Nodal Point</a>
          <span className="navbar-link" onClick={handleLogout} role="button" tabIndex="0">
            Logout
          </span>
        </div>
      </div>

      <header className="cab-header">
        <h1 className="page-title-cab">Cab Booking Management</h1>
        <form onSubmit={handleSearch} className="search-form-cab">
          <input
            className="text-field-search-admin"
            type="text"
            placeholder="Search by user"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="search-btn-cab">
            🔍
          </button>
        </form>
      </header>

      <main>
        {loading ? (
          <div className="loading-message">
            <p>Loading bookings...</p>
          </div>
        ) : (
          <div className="booking-list-container">
            <table className="booking-list-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Booking Date</th>
                  <th>Shift</th>
                  <th>User</th>
                  <th>Address</th>
                  <th>Mobile Number</th>
                  <th>Status</th>
                  <th>Leave Request</th>
                  <th>Shift Type</th>
                  <th>Shift Time</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.length > 0 ? (
                  filteredBookings.map((booking) => (
                    <tr key={booking.id}>
                     <td>{booking.bookingId}</td>
                      <td>
                        {booking.startDate ? formatDate(booking.startDate) : "N/A"} -
                        {booking.endDate ? formatDate(booking.endDate) : "N/A"}
                      </td>
                      <td>{booking.shiftType}</td>
                      <td>{booking.user}</td> {/* Will display the user name here */}
                      <td>{booking.address || "Not provided"}</td>
                      <td>{booking.mobileNumber || "Not provided"}</td>
                      <td className={`status ${booking.status.toLowerCase()}`}>{booking.status}</td>
                      <td>{booking.leaveDay || "No leave request"}</td>
                      <td>{booking.shiftType}</td>
                      <td>{booking.shiftTime !== "Not specified" ? booking.shiftTime : "N/A"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="10">No bookings available</td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        )}

        <button className="export-btn btn btn-primary" onClick={handleExport}>
          <FaDownload className="mr-2" /> Export
        </button>
      </main>
    </div>
  );
};

export default CabBookingPage;
