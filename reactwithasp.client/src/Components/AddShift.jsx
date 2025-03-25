import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import '../assets/styles/AddShift.css';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";
import { TextField } from '@mui/material';

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

const AddShift = () => {
    const [startTime, setStartTime] = useState(dayjs().hour(12).minute(0));
    const [endTime, setEndTime] = useState(dayjs().hour(9).minute(0));
    const [timeSlots, setTimeSlots] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchTimeSlots();
    }, []);

    // Update end time when start time changes (add 9 hours)
    useEffect(() => {
        const startTimeDayjs = dayjs(`01/01/2000 ${startTime}`);
        const endTimeDayjs = startTimeDayjs.add(9, 'hour');
        setEndTime(endTimeDayjs.format('hh:mm A'));
    }, [startTime]);

    const fetchTimeSlots = async () => {
        try {
            const response = await fetch(`${BASE_URL}/api/timeslot`);
            if (response.ok) {
                const data = await response.json();
                setTimeSlots(data);
            } else {
                toast.error('Failed to load time slots');
            }
        } catch (error) {
            toast.error('Error fetching time slots');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!startTime || !endTime) {
            toast.error('Please select both start and end times');
            return;
        }

        const startTimeSpan = startTime.format("HH:mm:ss");
        const endTimeSpan = endTime.format("HH:mm:ss");

        const newSlot = {
            startTime: startTimeSpan,
            endTime: endTimeSpan
        };

        try {
            const response = await fetch(`${BASE_URL}/api/timeslot`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newSlot),
            });

            if (response.ok) {
                toast.success('Time slot added successfully!');
                setTimeout(() => {
                    fetchTimeSlots();
                }, 500);
            } else {
                const errorData = await response.json();
                toast.error(errorData.message || 'Failed to add time slot');
            }
        } catch (error) {
            toast.error('Error adding time slot');
        }
    };

    const handleDeleteSlot = async (id) => {
        try {
            const response = await fetch(`${BASE_URL}/api/timeslot/${id}`, {
                method: 'DELETE',
                headers: { 'Accept': '*/*' },
            });

            if (response.ok) {
                toast.success('Time slot deleted successfully');
                fetchTimeSlots();
            } else {
                toast.error('Failed to delete time slot');
            }
        } catch (error) {
            toast.error('Error deleting time slot');
        }
    };

    const handleStartTimeChange = (e) => {
        setStartTime(e.target.value);
    };

    const handleEndTimeChange = (e) => {
        setEndTime(e.target.value);
    };

    const generateTimeOptions = () => {
        const times = [];
        for (let hour = 0; hour < 24; hour++) {
            for (let minute = 0; minute < 60; minute += 30) {
                const time = dayjs().hour(hour).minute(minute).format('hh:mm A');
                times.push(time);
            }
        }
        return times;
    };


    return (
        <div className="add-slot-page">
            <ToastContainer />

            <div className="user-dashboard-header">
                <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
                <div className="navbar-right">
                    <a href="/AdminDashboard" className="navbar-link">Dashboard</a>
                    <a href="/CabBooking" className="navbar-link">Cab Bookings</a>
                    <a href="/nodal-point" className="navbar-link">Nodal Points</a>
                    <span className="navbar-link" onClick={() => navigate("/")}>Logout</span>
                </div>
            </div>

            <div className="page-content">
                <div className="page-header">
                    <h1>Manage Time Slots</h1>
                    <div className="scheduler-label">
                        <span>Scheduler</span>
                    </div>
                </div>
                <p className="page-subtitle">Configure available time slots for scheduling</p>

                <div className="time-slots-container">
                    <div className="add-slot-section">
                        <h2>
                            <span className="plus-icon">+</span> Add New Time Slot
                        </h2>
                        <form onSubmit={handleSubmit} className="time-slot-form">
                            <div className="form-row">
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <div className="form-group">
                                        <label>Start Time</label>
                                        <TimePicker
                                            value={startTime}

                                            onChange={(newValue) => setStartTime(newValue)}
                                            ampm={true}
                                            className="time-picker"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>End Time</label>
                                        <TimePicker
                                            value={endTime}
                                            onChange={(newValue) => setEndTime(newValue)}
                                            ampm={true}
                                            className="time-picker"

                                        />
                                            onChange={handleStartTimeChange}
                                            className="time-select compact-select"
                                        >
                                            {generateTimeOptions().map((time) => (
                                                <option key={`start-${time}`} value={time}>{time}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>End Time <span className="auto-calculated">(+9hrs)</span></label>
                                    <div className="select-wrapper">
                                        <select
                                            value={endTime}
                                            onChange={handleEndTimeChange}
                                            className="time-select compact-select"
                                        >
                                            {generateTimeOptions().map((time) => (
                                                <option key={`end-${time}`} value={time}>{time}</option>
                                            ))}
                                        </select>

                                    </div>
                                </LocalizationProvider>
                            </div>
                            <button type="submit" className="add-slot-button">Add Time Slot</button>
                        </form>
                    </div>

                    <div className="available-slots-section">
                        <h2>Available Time Slots</h2>
                        <ul className="time-slots-list">
                            {timeSlots.map(({ id, startTime, endTime }) => (
                                <li key={id} className="time-slot-item">
                                    <div className="slot-time">
                                        <span className="slot-icon">⏱</span> {startTime} - {endTime}
                                    </div>
                                    <button 
                                        onClick={() => handleDeleteSlot(id)} 
                                        className="delete-slot-button"
                                        aria-label="Delete time slot"
                                    >
                                        ×
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddShift;