import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import '../assets/styles/AddShift.css';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = 'http://localhost:5182';

const AddShift = () => {
    const [startTime, setStartTime] = useState('12:00 AM');
    const [endTime, setEndTime] = useState('09:00 AM');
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

        const startTimeSpan = dayjs(`01/01/2000 ${startTime}`).format("HH:mm:ss");
        const endTimeSpan = dayjs(`01/01/2000 ${endTime}`).format("HH:mm:ss");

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

            <h2 className="add-slot-heading">Manage Time Slots</h2>
            <div className="add-slot-container-wrapper">
                <div className="add-slot-container">
                    <h3 className='slot-head'>Add New Time Slot</h3>
                    <form onSubmit={handleSubmit} className="add-slot-form">
                        <div className="form-group-slot">
                            <label className='shift-label'>Shift From:</label>
                            <select
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="time-dropdown"
                            >
                                {generateTimeOptions().map((time) => (
                                    <option key={time} value={time}>{time}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group-slot">
                            <label className='shift-label-to'>To:</label>
                            <select
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="time-dropdown"
                            >
                                {generateTimeOptions().map((time) => (
                                    <option key={time} value={time}>{time}</option>
                                ))}
                            </select>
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
