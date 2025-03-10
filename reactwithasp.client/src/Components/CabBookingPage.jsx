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
    return name.replace(/[:\\/?*[\]]/g, "_");
  };


  const fetchUserName = async (userId) => {
    try {
      const response = await fetch(`${BASE_URL}/api/users/${userId}`);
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
      console.log("Fetched bookings:", data); // Log the response
      data.sort((a, b) => b.id - a.id);

      for (let booking of data) {
        // Fetch user details including nodalPoint
        const userResponse = await fetch(`${BASE_URL}/api/Users/${booking.userId}`);
        if (!userResponse.ok) {
          throw new Error("Failed to fetch user details");
        }
        const userData = await userResponse.json();

        // Assign user details to the booking
        booking.user = userData.data.name || "Unknown";
        booking.nodalPoint = userData.data.nodalPoint || "Not specified"; // Extract nodalPoint
        booking.leaveDay = booking.leaveDay || "No leave request";
        booking.shiftType = booking.shiftType === 1 ? "Support Rotational Shifts" : "Standard Shifts";
        booking.shiftTime = booking.shiftTime || "Not specified";
      }

      setBookings(data);
      setFilteredBookings(data); // Set filteredBookings to the fetched data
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
  }, []);

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    console.log("Updated bookings:", bookings);
  }, [bookings]);

  useEffect(() => {
    const results = bookings.filter((booking) =>
      (booking.user && booking.user.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (booking.userId && booking.userId.includes(searchTerm))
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

    const groupedByShiftTime = bookings.reduce((acc, booking, index) => {
      const shiftKey = booking.shiftTime || "Not Specified";
      if (!acc[shiftKey]) {
        acc[shiftKey] = [];
      }
      acc[shiftKey].push({
        "Sr No": acc[shiftKey].length + 1,
        "Name": booking.user,
        "Nodal Point": booking.nodalPoint,
        Address: booking.address || "Not provided",
        "Mobile Number": booking.mobileNumber || "Not provided",
        "Booking Date": `${formatDate(booking.startDate)} - ${formatDate(booking.endDate)}`,
        "Leave Request": booking.leaveDay || "No leave request",
        "Shift Type": booking.shiftType,
        "Shift Time": booking.shiftTime || "Not specified",
        Status: booking.status,
      });
      return acc;
    }, {});

    const workbook = XLSX.utils.book_new();

    Object.entries(groupedByShiftTime).forEach(([shiftTime, data]) => {
      if (data.length > 0) {
        const sanitizedSheetName = sanitizeSheetName(shiftTime);
        const worksheet = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(workbook, worksheet, sanitizedSheetName);
      }
    });

    if (workbook.SheetNames.length === 0) {
      alert("No data available for export.");
      return;
    }

    XLSX.writeFile(workbook, "ShiftTimeWiseBookings.xlsx");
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
                  
                  <th>Sr No</th>
                  <th>Name</th>
                  <th>Nodal Point</th>
                  <th>Address</th>
                  <th>Mobile Number</th>
                  <th>Booking Date</th>
                  <th>Leave Request</th>
                  <th>Shift Type</th>
                  <th>Shift Time</th>                
                  <th>Status</th>             
               
                </tr>
              </thead>
              <tbody>
                {filteredBookings.length > 0 ? (
                  filteredBookings.map((booking, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{booking.user}</td>
                      <td>{booking.nodalPoint || "Not specified"}</td>
                      <td>{booking.address || "Not provided"}</td>
                      <td>{booking.mobileNumber || "Not provided"}</td>
                      <td>{formatDate(booking.startDate)} - {formatDate(booking.endDate)}</td>
                      <td>{booking.leaveDay || "No leave request"}</td>
                      <td>{booking.shiftType}</td>
                      <td>{booking.shiftTime !== "Not specified" ? booking.shiftTime : "N/A"}</td>
                      <td className={`status ${booking.status.toLowerCase()}`}>{booking.status}</td> 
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
