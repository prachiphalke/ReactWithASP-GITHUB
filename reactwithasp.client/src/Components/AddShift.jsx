import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { TimePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import TextField from '@mui/material/TextField';
import dayjs from 'dayjs';
import Header from "../Components/Header";
import '../assets/styles/AddShift.css';

const BASE_URL = 'http://localhost:5182';

const AddShift = () => {
    const [startTime, setStartTime] = useState(null);
    const [endTime, setEndTime] = useState(null);
    const [timeSlots, setTimeSlots] = useState([]);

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
        <div className="add-shift-page">
            <ToastContainer />
            <Header />
            <h2 className="add-shift-heading">Manage Time Slots</h2>
            <div className="add-shift-container-wrapper">
                <div className="add-shift-container">
                    <h3>Add New Time Slot</h3>
                    <form onSubmit={handleSubmit} className="add-shift-form">
                        <div className="form-group-shift">
                            <label>Start Time:</label>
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

                        <div className="form-group-shift">
                            <label>End Time:</label>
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

                        <button type="submit" className='submit-btn-shift'>Add Time Slot</button>
                    </form>
                </div>
                <div className="shift-list-container">
                    <h3>Available Time Slots</h3>
                    <ul>
                        {timeSlots.map(({ id, startTime, endTime }) => (
                            <li key={id}>
                                <div className="shift-details">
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
