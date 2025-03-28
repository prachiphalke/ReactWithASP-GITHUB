import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import * as XLSX from "xlsx"
import "../assets/styles/CabBookingPage.css"
import { FaDownload } from "react-icons/fa"
import BizMoveLogo from "../assets/images/BizMoveLogo.png"

const BASE_URL = "http://localhost:5182"

const CabBookingPage = () => {
  const [bookings, setBookings] = useState([])
  const [allBookings, setAllBookings] = useState([])
  const [timeSlots, setTimeSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredBookings, setFilteredBookings] = useState([])
  const [weekDates, setWeekDates] = useState({})
  const [currentWeekStart, setCurrentWeekStart] = useState(null)
  const [toast, setToast] = useState({ show: false, message: "", type: "" })
  const [showAllBookings, setShowAllBookings] = useState(false)
  const navigate = useNavigate()


  const formatDisplayDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  useEffect(() => {
    const dates = calculateWeekDates()
    setCurrentWeekStart(dates.Monday)
    fetchBookings()
  }, [])

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast({ ...toast, show: false })
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [toast])

  const showToast = (message, type = "error") => {
    setToast({ show: true, message, type })
  }

  const calculateWeekDates = () => {
    const currentDate = new Date()
    const currentDay = currentDate.getDay() // 0 = Sunday, 1 = Monday, etc.

    let daysToAdd
    if (currentDay === 0) {
      daysToAdd = 1
    } else {
      daysToAdd = 8 - currentDay
    }

    // Calculate next Monday's date
    const nextMonday = new Date(currentDate)
    nextMonday.setDate(currentDate.getDate() + daysToAdd)

    // Helper function to format date as YYYY-MM-DD
    const formatDate = (date) => {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    // Calculate the rest of the week's dates
    const monday = new Date(nextMonday)
    const tuesday = new Date(nextMonday)
    tuesday.setDate(monday.getDate() + 1)
    const wednesday = new Date(nextMonday)
    wednesday.setDate(monday.getDate() + 2)
    const thursday = new Date(nextMonday)
    thursday.setDate(monday.getDate() + 3)
    const friday = new Date(nextMonday)
    friday.setDate(monday.getDate() + 4)

    // Create an object with formatted dates
    const dates = {
      Monday: formatDate(monday),
      Tuesday: formatDate(tuesday),
      Wednesday: formatDate(wednesday),
      Thursday: formatDate(thursday),
      Friday: formatDate(friday),
    }

    console.log("Calculated week dates:", dates)
    setWeekDates(dates)
    return dates
  }

  const fetchBookings = async () => {
    try {
      setLoading(true)

      const [bookingResponse, timeslotResponse] = await Promise.all([
        fetch(`${BASE_URL}/api/Booking?isActive=true`),
        fetch(`${BASE_URL}/api/timeslot`),
      ])

      if (!bookingResponse.ok || !timeslotResponse.ok) {
        throw new Error("Failed to fetch data")
      }

      const [bookingData, timeslotData] = await Promise.all([
        bookingResponse.json(),
        timeslotResponse.json(),
      ])

      console.log("Fetched bookings:", bookingData)
      console.log("Fetched timeslots:", timeslotData)

      const timeslotMap = timeslotData.reduce((acc, slot) => {
        acc[slot.id] = `${slot.startTime} - ${slot.endTime}`
        return acc
      }, {})

      const bookingsWithUserDetails = await Promise.all(
        bookingData.map(async (booking) => {
          try {
            const userResponse = await fetch(`${BASE_URL}/api/Users/${booking.userId}`);
            if (!userResponse.ok) throw new Error("Failed to fetch user details");
            const userData = await userResponse.json();
    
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
              formattedFrom: formatDisplayDate(booking.from),
              formattedTo: formatDisplayDate(booking.to),
            };
    
            return bookingWithTimestamp;
          } catch (error) {
            console.error(`Error fetching details for booking ${booking.id}:`, error);
            return {
              ...booking,
              createdAt: booking.createdAt || new Date().toISOString(),
              user: "Error loading user",
              address: "Not available",
              nodalPoint: "Not available",
              mobileNumber: "Not available",
              MondaySlot: timeslotMap[booking.mondaySlotId] || "Leave",
              TuesdaySlot: timeslotMap[booking.tuesdaySlotId] || "Leave",
              WednesdaySlot: timeslotMap[booking.wednesdaySlotId] || "Leave",
              ThursdaySlot: timeslotMap[booking.thursdaySlotId] || "Leave",
              FridaySlot: timeslotMap[booking.fridaySlotId] || "Leave",
              formattedFrom: formatDisplayDate(booking.from),
              formattedTo: formatDisplayDate(booking.to),
            };
          }
        })
      );

      setAllBookings(bookingsWithUserDetails)
      const currentWeekBookings = filterCurrentWeekBookings(bookingsWithUserDetails)
      setBookings(currentWeekBookings)
      setFilteredBookings(currentWeekBookings)
      setTimeSlots(timeslotData)
    } catch (error) {
      console.error("Error fetching bookings:", error)
      showToast("Failed to fetch bookings. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const filterCurrentWeekBookings = (allBookings) => {
    const dates = weekDates
    const mondayDate = dates.Monday

    if (!mondayDate) return allBookings

    const currentWeekStart = new Date(mondayDate + "T00:00:00")
    const currentWeekEnd = new Date(currentWeekStart)
    currentWeekEnd.setDate(currentWeekStart.getDate() + 4)

    console.log("Filtering bookings for week:", {
      start: currentWeekStart.toISOString(),
      end: currentWeekEnd.toISOString()
    })

    return allBookings.filter((booking) => {
      if (!booking.from) {
        console.log("Booking without 'from' date:", booking)
        return true
      }

      const bookingDate = new Date(booking.from)
      console.log(`Booking date for ${booking.id}: ${bookingDate.toISOString()}`)

      return (
        bookingDate >= currentWeekStart &&
        bookingDate <= currentWeekEnd &&
        booking.isActive !== false
      )
    })
  }

  const handleSearch = (event) => {
    const searchValue = event.target.value;
    setSearchTerm(searchValue);

    if (searchValue.trim() === "") {
      setFilteredBookings(bookings);
      return;
    }

    const results = bookings.filter((booking) =>
      booking.user.toLowerCase().includes(searchValue.toLowerCase())
    );
    setFilteredBookings(results);
  };

  const handleLogout = () => {
    localStorage.removeItem("userId")
    localStorage.removeItem("userName")
    navigate("/")
  }

  

  const handleExport = () => {
    if (filteredBookings.length === 0) {
      showToast("No bookings available to export.", "warning");
      return;
    }
  
    const headers = {
      "Sr No": "Sr No",
      Name: "Name",
      ...(showAllBookings && {
        "Start Date": "Start Date",
        "End Date": "End Date",
      }),
      Address: "Address",
      "Nodal Point": "Nodal Point",
      "Mobile Number": "Mobile Number",
      Monday: "Monday" + (!showAllBookings ? `\n(${weekDates.Monday})` : ""),
      Tuesday: "Tuesday" + (!showAllBookings ? `\n(${weekDates.Tuesday})` : ""),
      Wednesday: "Wednesday" + (!showAllBookings ? `\n(${weekDates.Wednesday})` : ""),
      Thursday: "Thursday" + (!showAllBookings ? `\n(${weekDates.Thursday})` : ""),
      Friday: "Friday" + (!showAllBookings ? `\n(${weekDates.Friday})` : ""),
    };
  
    const data = filteredBookings.map((booking, index) => ({
      "Sr No": index + 1,
      Name: booking.user,
      ...(showAllBookings && {
        "Start Date": booking.formattedFrom,
        "End Date": booking.formattedTo,
      }),
      Address: booking.address,
      "Nodal Point": booking.nodalPoint,
      "Mobile Number": booking.mobileNumber,
      Monday: booking.MondaySlot,
      Tuesday: booking.TuesdaySlot,
      Wednesday: booking.WednesdaySlot,
      Thursday: booking.ThursdaySlot,
      Friday: booking.FridaySlot,
    }));
  
    const worksheet = XLSX.utils.json_to_sheet(data, { header: Object.keys(headers) });
    XLSX.utils.sheet_add_aoa(worksheet, [Object.values(headers)], { origin: "A1" });
  
    // Calculate optimal column widths
    const columnWidths = [
      { wch: 5 },  
      { wch: Math.max(4, ...data.map(row => String(row.Name).length)) }, 
      ...(showAllBookings ? [
        { wch: 12 },
        { wch: 12 }, 
      ] : []),
      { wch: Math.max(7, ...data.map(row => String(row.Address).length)) }, 
      { wch: Math.max(11, ...data.map(row => String(row["Nodal Point"]).length)) }, 
      { wch: Math.max(13, ...data.map(row => String(row["Mobile Number"]).length)) }, 
      { wch: Math.max(10, ...data.map(row => String(row.Monday).length)) }, 
      { wch: Math.max(10, ...data.map(row => String(row.Tuesday).length)) }, 
      { wch: Math.max(12, ...data.map(row => String(row.Wednesday).length)) }, 
      { wch: Math.max(10, ...data.map(row => String(row.Thursday).length)) }, 
      { wch: Math.max(10, ...data.map(row => String(row.Friday).length)) }  
    ];
  
    
    worksheet["!cols"] = columnWidths;
  
    
    worksheet["!views"] = [{ state: "frozen", ySplit: 1 }];
  
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Bookings");
  
    const filename = showAllBookings
      ? `All_Bookings_${new Date().toISOString().slice(0, 10)}.xlsx`
      : `Bookings_${weekDates.Monday}_to_${weekDates.Friday}.xlsx`;
  
    XLSX.writeFile(workbook, filename);
    showToast("Export successful!", "success");
  };

  const toggleBookingsView = () => {
    if (showAllBookings) {
     
      const currentWeekBookings = filterCurrentWeekBookings(allBookings);
      setFilteredBookings(currentWeekBookings);
    } else {
 
      setFilteredBookings(allBookings);
    }
    setShowAllBookings(!showAllBookings);
  };

  return (
    <div className="cab-booking-page">
      {toast.show && (
        <div className={`toast-notification ${toast.type}`}>
          <p>{toast.message}</p>
        </div>
      )}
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


      <div className="cab-header">
        <div className="page-title-cab">Cab Booking Management</div>
        <div className="tag-cab">Manage and track all cab bookings at one place</div>
      </div>

      <div className="search-export-container">
      
      
        <input
        
          type="text"
          className="search-bar"
          placeholder="Search by user..."
          
          value={searchTerm}
          onChange={handleSearch}
          
        />
       


        <div className="export-container">
          <button
            className="export-btn btn btn-primary"
            onClick={handleExport}
            disabled={filteredBookings.length === 0}
          >
            <FaDownload className="mr-2" /> Export
          </button>
        </div>

      </div>


      <div className="all-bookings-btn">
        
      </div>



      <main>
        {loading ? (
          <div className="loading-message">
            <p>Loading bookings...</p>
          </div>
        ) : (


          <div className="booking-list-container">

            <div className="all-booking-container">
              <div className="all-booking">

                <div className="title-container">
                  <h1 className="all-booking-title">All Bookings</h1>
                  <p className="all-booking-subtitle"></p>
                  <button className="toggle-btn" onClick={toggleBookingsView}>
          {showAllBookings ? "Show Current Week Bookings" : "Show All Bookings"}
        </button>
                </div>



              </div>



            </div>

            {filteredBookings.length > 0 ? (
              <>
                <table className="booking-list-table">
        <thead>
          <tr>
            <th>Sr No</th>
            
            <th>Name</th>
            {showAllBookings && <th>Start Date</th>}
            {showAllBookings && <th>End Date</th>}
            <th>Address</th>
            <th>Nodal Point</th>
            <th>Mobile Number</th>
            
            <th>
              Monday <br />
              {!showAllBookings && <span className="date-text">({weekDates.Monday})</span>} 
            </th>
            <th>Tuesday<br />
            {!showAllBookings && <span className="date-text">({weekDates.Tuesday})</span>} 
            </th>
            <th>Wednesday<br />
            {!showAllBookings && <span className="date-text">({weekDates.Wednesday})</span>} </th>
            <th>Thursday<br />
            {!showAllBookings && <span className="date-text">({weekDates.Thursday})</span>} </th>
            <th>Friday<br />
            {!showAllBookings && <span className="date-text">({weekDates.Friday})</span>} </th>
            
          </tr>
        </thead>
        <tbody>
          {filteredBookings.map((booking, index) => (
            <tr key={index}>
              <td>{index + 1}</td>
              
              <td>{booking.user}</td>
              {showAllBookings && <td>{booking.formattedFrom}</td>}
              {showAllBookings && <td>{booking.formattedTo}</td>}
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