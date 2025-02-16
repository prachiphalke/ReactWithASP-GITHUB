import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
//import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { TimePicker } from "@mui/x-date-pickers";

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import '../assets/styles/AddShift.css';
import dayjs from 'dayjs'; // Import dayjs for formatting
import 'dayjs/locale/en'; // Import the necessary locale for AM/PM formatting
import customParseFormat from 'dayjs/plugin/customParseFormat';
dayjs.extend(customParseFormat);

const AddShift = () => {
  const [shiftType, setShiftType] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [normalShifts, setNormalShifts] = useState([]);
  const [itShifts, setItShifts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [shiftToDelete, setShiftToDelete] = useState(null);

  // Fetch shifts function
  const fetchShifts = async () => {
    try {
      const normalResponse = await fetch('https://localhost:7160/api/Shifts/list/normal');
      const itResponse = await fetch('https://localhost:7160/api/Shifts/list/it');

      if (normalResponse.ok && itResponse.ok) {
        const normalData = await normalResponse.json();
        const itData = await itResponse.json();
        setNormalShifts(normalData);
        setItShifts(itData);
      } else {
        toast.error('Failed to load shifts', { position: 'top-right', autoClose: 1000 });
      }
    } catch (error) {
      toast.error('An error occurred while fetching shifts', { position: 'top-right', autoClose: 1000 });
    }
  };

  // Fetch shifts on mount
  useEffect(() => {
    fetchShifts();
  }, []);

  // Handle shift addition
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!shiftType || !startTime || !endTime) {
      toast.error('All fields are required', { position: 'top-right', autoClose: 1000 });
      return;
    }
  
    // Format the time values as HH:mm (24-hour format)
    const formattedStartTime = dayjs(startTime).format('YYYY-MM-DDTHH:mm:ss');
    const formattedEndTime = dayjs(endTime).format('YYYY-MM-DDTHH:mm:ss');
    
    // Then pass the formatted times to the backend
    const newShift = { shiftType, startTime: formattedStartTime, endTime: formattedEndTime };
  
    try {
      const response = await fetch('https://localhost:7160/api/Shifts/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newShift),
      });
  
      if (response.ok) {
        toast.success('Shift added successfully!', { position: 'top-right', autoClose: 1000 });
        setShiftType('');
        setStartTime(null);
        setEndTime(null);
        fetchShifts();
      } else {
        toast.error('Failed to add shift', { position: 'top-right', autoClose: 1000 });
      }
    } catch (error) {
      toast.error('An error occurred while adding the shift', { position: 'top-right', autoClose: 1000 });
    }
  };
  

  // Open confirmation modal
  const openModal = (shiftId) => {
    setShiftToDelete(shiftId);
    setIsModalOpen(true);
  };

  // Close confirmation modal
  const closeModal = () => {
    setIsModalOpen(false);
    setShiftToDelete(null);
  };

  // Handle shift deletion
  const handleDeleteShift = async () => {
    if (!shiftToDelete) return;

    try {
      const response = await fetch(`https://localhost:7160/api/Shifts/delete/${shiftToDelete}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Shift deleted successfully!', { position: 'top-right', autoClose: 1000 });
        fetchShifts();
        closeModal();
      } else {
        toast.error('Failed to delete shift', { position: 'top-right', autoClose: 1000 });
      }
    } catch (error) {
      toast.error('An error occurred while deleting the shift', { position: 'top-right', autoClose: 1000 });
      closeModal();
    }
  };

  // Format time to AM/PM for display
  const formatTimeToAMPM = (time) => {
    return dayjs(time).format('hh:mm A');
  };

  return (
    <div className="add-shift">
      <div className="user-dashboard-header">
        <div className="navbar-left-logo">BizMove</div>
        <div className="navbar-right">
          <a href="/AdminDashboard" className="navbar-link">Dashboard</a>
          <a href="/CabBooking" className="navbar-link">Cab Booking</a>
          <a href="/nodal-point" className="navbar-link">Nodal Points</a>
          <a href="/" className="navbar-link">Logout</a>
        </div>
      </div>

      <div className="dashboard-header-nodal">
        <h3>Add New Shift</h3>
      </div>

      <div className="add-shift-container-wrapper">
        <div className="add-shift-container">
          <form onSubmit={handleSubmit} className="add-shift-form">
            <div className="form-group">
              <label className='start-label'>Shift Type:</label>
              <select
                value={shiftType}
                onChange={(e) => setShiftType(e.target.value)}
                required
                className="shift-input"
                aria-label="Shift Type"
              >
                <option value="" className='select-shift-type'>Select Shift Type</option>
                <option value="Normal">Normal Shift</option>
                <option value="IT">IT Shift</option>
              </select>
            </div>

            <div className="form-group">
              <label className='start-label'>Start Time:</label>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <TimePicker
                  label="Start Time"
                  value={startTime}
                  onChange={(newValue) => setStartTime(newValue)}
                  renderInput={(params) => <input {...params} aria-label="Start Time" />}
                  required
                />
              </LocalizationProvider>
            </div>

            <div className="form-group">
              <label className='start-label'>End Time:</label>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <TimePicker
                  label="End Time"
                  value={endTime}
                  onChange={(newValue) => setEndTime(newValue)}
                  renderInput={(params) => <input {...params} aria-label="End Time" />}
                  required
                />
              </LocalizationProvider>
            </div>

            <button type="submit" className="btn-add-shift">Add</button>
          </form>
        </div>

        <div className="shift-list-container">
          <div className="shift-list">
            <div className="shift-columns">
              <div className="shift-column">
                <h4>Normal Shifts</h4>
                {normalShifts.length === 0 ? (
                  <p>No Normal Shifts available</p>
                ) : (
                  <ul>
                    {normalShifts.map((shift) => (
                      <li key={shift.id}>
                        <span>{formatTimeToAMPM(shift.startTime)} - {formatTimeToAMPM(shift.endTime)}</span>
                        <button className="delete-link" onClick={() => openModal(shift.id)}>Delete</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="shift-column">
                <h4>IT Shifts</h4>
                {itShifts.length === 0 ? (
                  <p>No IT Shifts available</p>
                ) : (
                  <ul>
                    {itShifts.map((shift) => (
                      <li key={shift.id}>
                        <span>{formatTimeToAMPM(shift.startTime)} - {formatTimeToAMPM(shift.endTime)}</span>
                        <button className="delete-link" onClick={() => openModal(shift.id)}>Delete</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for delete confirmation */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <h4>Are you sure you want to delete this shift?</h4>
            <div className="modal-actions">
              <button className="btn-cancel-shift" onClick={closeModal}>Cancel</button>
              <button className="btn-delete" onClick={handleDeleteShift}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddShift;