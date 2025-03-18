"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import * as XLSX from "xlsx"
import "../assets/styles/CabBookingPage.css"
import { FaDownload } from "react-icons/fa"
import BizMoveLogo from "../assets/images/BizMoveLogo.png"

const BASE_URL = "http://localhost:5182"

const CabBookingPage = () => {
  const [bookings, setBookings] = useState([])
  const [timeSlots, setTimeSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredBookings, setFilteredBookings] = useState([])
  const [weekDates, setWeekDates] = useState({}) // State to store the week's dates
  const [currentWeekStart, setCurrentWeekStart] = useState(null) // Track current week start date
  const navigate = useNavigate()

  useEffect(() => {
    const dates = calculateWeekDates(); // Calculate dates for the next week
    setCurrentWeekStart(dates.Monday);
    fetchBookings();
  }, []);

  // Function to calculate the dates for the current week (not next week)
  const calculateWeekDates = () => {
    const currentDate = new Date();
    const currentDay = currentDate.getDay(); // 0 is Sunday, 1 is Monday, etc.
  
    // Calculate the date of the next week's Monday
    const mondayOffset = currentDay === 0 ? 1 : 8 - currentDay; // If today is Sunday, next Monday is 1 day ahead; otherwise, calculate days to next Monday
    const nextMonday = new Date(currentDate);
    nextMonday.setDate(currentDate.getDate() + mondayOffset);
  
    // Format dates as YYYY-MM-DD
    const formatDate = (date) => date.toISOString().split("T")[0];
  
    // Calculate all weekdays for the next week
    const monday = new Date(nextMonday);
    const tuesday = new Date(nextMonday);
    tuesday.setDate(monday.getDate() + 1);
    const wednesday = new Date(nextMonday);
    wednesday.setDate(monday.getDate() + 2);
    const thursday = new Date(nextMonday);
    thursday.setDate(monday.getDate() + 3);
    const friday = new Date(nextMonday);
    friday.setDate(monday.getDate() + 4);
  
    const dates = {
      Monday: formatDate(monday),
      Tuesday: formatDate(tuesday),
      Wednesday: formatDate(wednesday),
      Thursday: formatDate(thursday),
      Friday: formatDate(friday),
    };
  
    setWeekDates(dates);
    return dates;
  };

  const fetchBookings = async () => {
    try {
      setLoading(true)

      // Fetch bookings and timeslots in parallel
      const [bookingResponse, timeslotResponse] = await Promise.all([
        fetch(`${BASE_URL}/api/Booking`),
        fetch(`${BASE_URL}/api/timeslot`),
      ])

      if (!bookingResponse.ok || !timeslotResponse.ok) {
        throw new Error("Failed to fetch data")
      }

      const [bookingData, timeslotData] = await Promise.all([bookingResponse.json(), timeslotResponse.json()])

      console.log("Fetched bookings:", bookingData)
      console.log("Fetched timeslots:", timeslotData)

      // Create a mapping of timeslot ID -> shift time string
      const timeslotMap = timeslotData.reduce((acc, slot) => {
        acc[slot.id] = `${slot.startTime} - ${slot.endTime}`
        return acc
      }, {})

      // Fetch user details for each booking and map shift IDs to their corresponding times
      const bookingsWithUserDetails = await Promise.all(
        bookingData.map(async (booking) => {
          const userResponse = await fetch(`${BASE_URL}/api/Users/${booking.userId}`)
          if (!userResponse.ok) throw new Error("Failed to fetch user details")
          const userData = await userResponse.json()

          // Add a createdAt timestamp if it doesn't exist (for filtering)
          const bookingWithTimestamp = {
            ...booking,
            createdAt: booking.createdAt || new Date().toISOString(),
            user: userData.data.name || "Unknown",
            address: userData.data.address || "Not provided",
            nodalPoint: userData.data.nodalPoint || "Not specified",
            mobileNumber: userData.data.mobileNumber || "Not provided",
            MondaySlot: timeslotMap[booking.mondaySlotId] || "Leave",
            TuesdaySlot: timeslotMap[booking.tuesdaySlotId] || "Leave",
            WednesdaySlot: timeslotMap[booking.wednesdaySlotId] || "Leave",
            ThursdaySlot: timeslotMap[booking.thursdaySlotId] || "Leave",
            FridaySlot: timeslotMap[booking.fridaySlotId] || "Leave",
          }

          return bookingWithTimestamp
        }),
      )

      // Filter bookings to only show current week's data
      const currentWeekBookings = filterCurrentWeekBookings(bookingsWithUserDetails)

      setBookings(currentWeekBookings)
      setFilteredBookings(currentWeekBookings)
    } catch (error) {
      console.error("Error fetching bookings:", error)
    } finally {
      setLoading(false)
    }
  }

  // Function to filter bookings to only show current week's data
  const filterCurrentWeekBookings = (allBookings) => {
    const dates = weekDates;
    const mondayDate = dates.Monday;
  
    if (!mondayDate) return allBookings; // Safety check
  
    return allBookings.filter((booking) => {
      // Check if the booking has shifts set for the next week
      if (
        booking.mondaySlotId ||
        booking.tuesdaySlotId ||
        booking.wednesdaySlotId ||
        booking.thursdaySlotId ||
        booking.fridaySlotId
      ) {
        return true;
      }
  
      return false;
    });
  };

  const handleSearch = (event) => {
    event.preventDefault()
    const results = bookings.filter((booking) => booking.user.toLowerCase().includes(searchTerm.toLowerCase()))
    setFilteredBookings(results)
  }

  const handleLogout = () => {
    localStorage.removeItem("userId")
    localStorage.removeItem("userName")
    navigate("/")
  }

  const handleExport = () => {
    if (bookings.length === 0) {
      alert("No bookings available to export.")
      return
    }

    // Combine day and date with a line break for each column header
    const headers = {
      "Sr No": "Sr No",
      Name: "Name",
      Address: "Address",
      "Nodal Point": "Nodal Point",
      "Mobile Number": "Mobile Number",
      Monday: `Monday\n(${weekDates.Monday})`, // Add line break and date
      Tuesday: `Tuesday\n(${weekDates.Tuesday})`, // Add line break and date
      Wednesday: `Wednesday\n(${weekDates.Wednesday})`, // Add line break and date
      Thursday: `Thursday\n(${weekDates.Thursday})`, // Add line break and date
      Friday: `Friday\n(${weekDates.Friday})`, // Add line break and date
    }

    // Map the bookings data with the updated headers - only current week data
    const data = bookings.map((booking, index) => ({
      "Sr No": index + 1,
      Name: booking.user,
      Address: booking.address,
      "Nodal Point": booking.nodalPoint,
      "Mobile Number": booking.mobileNumber,
      Monday: booking.MondaySlot,
      Tuesday: booking.TuesdaySlot,
      Wednesday: booking.WednesdaySlot,
      Thursday: booking.ThursdaySlot,
      Friday: booking.FridaySlot,
    }))

    const worksheet = XLSX.utils.json_to_sheet(data, { header: Object.keys(headers) })
    XLSX.utils.sheet_add_aoa(worksheet, [Object.values(headers)], { origin: "A1" })
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Current Week Bookings")

    // Include current week in the filename
    const filename = `Bookings_${weekDates.Monday}_to_${weekDates.Friday}.xlsx`
    XLSX.writeFile(workbook, filename)
  }

  return (
    <div className="cab-booking-page">
      <div className="user-dashboard-header-cab">
        <img src={BizMoveLogo || "/placeholder.svg"} alt="BizMove Logo" className="logo" />
        <div className="navbar-right-cab">
          <a href="/AdminDashboard" className="navbar-link">
            Dashboard
          </a>
          <a href="/add-shift" className="navbar-link">
            Add Shift
          </a>
          <a href="/nodal-point" className="navbar-link">
            Nodal Point
          </a>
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
            {filteredBookings.length > 0 ? (
              <>
                <table className="booking-list-table">
                  <thead>
                    <tr>
                      <th>Sr No</th>
                      <th>Name</th>
                      <th>Address</th>
                      <th>Nodal Point</th>
                      <th>Mobile Number</th>
                      <th>
                        Monday <br />
                        <span className="date-text">({weekDates.Monday})</span>
                      </th>
                      <th>
                        Tuesday <br />
                        <span className="date-text">({weekDates.Tuesday})</span>
                      </th>
                      <th>
                        Wednesday <br />
                        <span className="date-text">({weekDates.Wednesday})</span>
                      </th>
                      <th>
                        Thursday <br />
                        <span className="date-text">({weekDates.Thursday})</span>
                      </th>
                      <th>
                        Friday <br />
                        <span className="date-text">({weekDates.Friday})</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((booking, index) => (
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
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="export-container">
                  <button className="export-btn btn btn-primary" onClick={handleExport}>
                    <FaDownload className="mr-2" /> Export
                  </button>
                </div>
              </>
            ) : (
              <div className="no-bookings-message">
                <p>No bookings available for the current week</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default CabBookingPage

