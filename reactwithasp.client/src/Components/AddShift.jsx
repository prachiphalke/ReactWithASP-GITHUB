import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { TimePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import TextField from '@mui/material/TextField';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import '../assets/styles/AddShift.css';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = 'http://localhost:5182';

const AddShift = () => {
    const [startTime, setStartTime] = useState(null);
    const [endTime, setEndTime] = useState(null);
    const [timeSlots, setTimeSlots] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchTimeSlots();
    }, []);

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
            toast.error('Both start time and end time are required');
            return;
        }

        const newSlot = {
            startTime: dayjs(startTime).format("hh:mm tt"),
            endTime: dayjs(endTime).format("hh:mm tt")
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
                    setStartTime(null);
                    setEndTime(null);
                    fetchTimeSlots();
                }, 500);
            } else {
                toast.error('Failed to add time slot');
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

            <h2 className="add-slot-heading">Manage Time Slots</h2>
            <div className="add-slot-container-wrapper">
                <div className="add-slot-container">
                    <h3 className='slot-head'>Add New Time Slot</h3>
                    <form onSubmit={handleSubmit} className="add-slot-form">
                        <div className="form-group-slot">
                            <label className='from-lbl'>Start Time:</label>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <TimePicker
                                    value={startTime}
                                    onChange={setStartTime}
                                    renderInput={(params) => <TextField {...params} />}
                                    ampm={false}
                                    required
                                />
                            </LocalizationProvider>
                        </div>

                        <div className="form-group-slot">
                            <label className='to-lbl' >End Time:</label>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <TimePicker
                                    value={endTime}
                                    onChange={setEndTime}
                                    renderInput={(params) => <TextField {...params} />}
                                    ampm={false}
                                    required
                                />
                            </LocalizationProvider>
                        </div>

                        <button type="submit" className='submit-btn-slot'>Add</button>
                    </form>
                </div>
                <div className="slot-list-container">
                    <h3 className='available-slot'>Available Time Slots</h3>
                    <ul>
                        {timeSlots.map(({ id, startTime, endTime }) => (
                            <li key={id}>
                                <div className="slot-details">
                                    {startTime} - {endTime}
                                </div>
                                <button onClick={() => handleDeleteSlot(id)} className="delete-link">Delete</button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default AddShift;
