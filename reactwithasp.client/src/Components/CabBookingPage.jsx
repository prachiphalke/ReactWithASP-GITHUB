import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import "../assets/styles/CabBookingPage.css";
import { FaDownload } from "react-icons/fa";

const BASE_URL = 'http://localhost:5182';

const CabBookingPage = () => {
  const [bookings, setBookings] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredBookings, setFilteredBookings] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);

      // Fetch bookings and timeslots in parallel
      const [bookingResponse, timeslotResponse] = await Promise.all([
        fetch(`${BASE_URL}/api/Booking`),
        fetch(`${BASE_URL}/api/timeslot`)
      ]);

      if (!bookingResponse.ok || !timeslotResponse.ok) {
        throw new Error("Failed to fetch data");
      }

      const [bookingData, timeslotData] = await Promise.all([
        bookingResponse.json(),
        timeslotResponse.json()
      ]);

      console.log("Fetched bookings:", bookingData);
      console.log("Fetched timeslots:", timeslotData);

      // Create a mapping of timeslot ID -> shift time string
      const timeslotMap = timeslotData.reduce((acc, slot) => {
        acc[slot.id] = `${slot.startTime} - ${slot.endTime}`;
        return acc;
      }, {});

      // Fetch user details for each booking and map shift IDs to their corresponding times
      const bookingsWithUserDetails = await Promise.all(
        bookingData.map(async (booking) => {
          const userResponse = await fetch(`${BASE_URL}/api/Users/${booking.userId}`);
          if (!userResponse.ok) throw new Error("Failed to fetch user details");
          const userData = await userResponse.json();

          return {
            ...booking,
            user : userData.data.name,
            address: userData.data.address || "Not provided",
            nodalPoint : userData.data.nodalPoint || "Not specified",
            mobileNumber: userData.data.mobileNumber || "Not provided",
            MondaySlot: timeslotMap[booking.mondaySlotId] || "Leave",
            TuesdaySlot: timeslotMap[booking.tuesdaySlotId] || "Leave",
            WednesdaySlot: timeslotMap[booking.wednesdaySlotId] || "Leave",
            ThursdaySlot: timeslotMap[booking.thursdaySlotId] || "Leave",
            FridaySlot: timeslotMap[booking.fridaySlotId] || "Leave",
          };
        })
      );

      setBookings(bookingsWithUserDetails);
      setFilteredBookings(bookingsWithUserDetails);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const results = bookings.filter((booking) =>
      booking.user.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredBookings(results);
  };

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    navigate("/");
  };

  const handleExport = () => {
    if (bookings.length === 0) {
      alert("No bookings available to export.");
      return;
    }


    const data = bookings.map((booking, index) => ({
      "Sr No": index + 1,
      "Name": booking.user,
      "Address": booking.address,
      "Nodal Point": booking.nodalPoint,
      "Mobile Number": booking.mobileNumber,
      "Monday": booking.MondaySlot,
      "Tuesday": booking.TuesdaySlot,
      "Wednesday": booking.WednesdaySlot,
      "Thursday": booking.ThursdaySlot,
      "Friday": booking.FridaySlot,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);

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
        Status: booking.status,
      });
      return acc;
    }, {});


    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Bookings");
    XLSX.writeFile(workbook, "Bookings.xlsx");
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
            search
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
                  <th>Address</th>
                  <th>Nodal Point</th>
                  <th>Mobile Number</th>

                  <th>Monday</th>
                  <th>Tuesday</th>
                  <th>Wednesday</th>
                  <th>Thursday</th>
                  <th>Friday</th>

                  <th>Booking Date</th>
                  <th>Leave Request</th>     
                  <th>Status</th>             

                </tr>
              </thead>
              <tbody>
                {filteredBookings.length > 0 ? (
                  filteredBookings.map((booking, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{booking.user}</td>

                      <td>{booking.address}</td>
                      <td>{booking.nodalPoint}</td>
                      <td>{booking.mobileNumber}</td>
                      <td>{booking.MondaySlot}</td>
                      <td>{booking.TuesdaySlot}</td>
                      <td>{booking.WednesdaySlot}</td>
                      <td>{booking.ThursdaySlot}</td>
                      <td>{booking.FridaySlot}</td>

                      <td>{booking.nodalPoint || "Not specified"}</td>
                      <td>{booking.address || "Not provided"}</td>
                      <td>{booking.mobileNumber || "Not provided"}</td>
                      <td>{formatDate(booking.startDate)} - {formatDate(booking.endDate)}</td>
                      <td>{booking.leaveDay || "No leave request"}</td>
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