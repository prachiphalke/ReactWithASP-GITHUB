import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
//import { TimePicker } from "@mui/x-date-pickers";
//import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
//import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import TextField from "@mui/material/TextField"; // Import TextField

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";


import '../assets/styles/AddShift.css';
import dayjs from 'dayjs';
import 'dayjs/locale/en';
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

    useEffect(() => {
        console.log('AddShift rendered');
        fetchShifts();
    }, []);

    // useEffect(() => {
    //     fetchShifts();
    // }, []);

    const fetchShifts = async () => {
        try {
            const [normalResponse, itResponse] = await Promise.all([
                fetch('http://localhost:5182/api/Shifts/get-normal-shifts'),
                fetch('http://localhost:5182/api/Shifts/get-it-shifts')
            ]);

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!shiftType || !startTime || !endTime) {
            toast.error('All fields are required', { position: 'top-right', autoClose: 1000 });
            return;
        }

        const newShift = {
            shiftType,
            startTime: dayjs(startTime).format('YYYY-MM-DDTHH:mm:ss'),
            endTime: dayjs(endTime).format('YYYY-MM-DDTHH:mm:ss'),
            
        };

        
        try {
            const response = await fetch('http://localhost:5182/api/Shifts/add-shift', {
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

    const openModal = (shiftId) => {
        setShiftToDelete(shiftId);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setShiftToDelete(null);
    };

    const handleDeleteShift = async () => {
        if (!shiftToDelete) return;

        try {
            const response = await fetch(`http://localhost:5182/api/Shifts/delete-shift/${shiftToDelete}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',  // Ensure correct content type
                    'Accept': 'application/json',         // Accept JSON response
                },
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

    const formatTimeToAMPM = (time) => dayjs(time).format('hh:mm A');

    return (
        <div className="add-shift">
            <div className="dashboard-header-nodal">
                <h3>Add New Shift</h3>
            </div>

            <div className="add-shift-container">
                <form onSubmit={handleSubmit} className="add-shift-form">
                    <div className="form-group">
                        <label>Shift Type:</label>
                        <select value={shiftType} onChange={(e) => setShiftType(e.target.value)} required className="shift-input">
                            <option value="">Select Shift Type</option>
                            <option value="Normal">Normal Shift</option>
                            <option value="IT">IT Shift</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Start Time:</label>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <TimePicker 
                            value={startTime} 
                            onChange={setStartTime} 
                            renderInput={(params) => <TextField {...params} />} // Add this
                            ampm={false}
                            required 
                        />
                        </LocalizationProvider>
                    </div>

                    <div className="form-group">
                        <label>End Time:</label>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <TimePicker 
                            value={endTime} 
                            onChange={setEndTime} 
                            renderInput={(params) => <TextField {...params} />} // Add this
                            ampm={false}
                            required />
                        </LocalizationProvider>
                    </div>

                    <button type="submit" className="btn-add-shift">Add</button>
                </form>
            </div>

            <div className="shift-list-container">
                {[{ title: 'Normal Shifts', shifts: normalShifts }, { title: 'IT Shifts', shifts: itShifts }].map(({ title, shifts }) => (
                    <div key={title} className="shift-column">
                        <h4>{title}</h4>
                        {shifts.length === 0 ? <p>No {title} available</p> : (
                            <ul>
                                {shifts.map(({ id, startTime, endTime }) => (
                                    <li key={id}>
                                        <span>{formatTimeToAMPM(startTime)} - {formatTimeToAMPM(endTime)}</span>
                                        <button className="delete-link" onClick={() => openModal(id)}>Delete</button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ))}
            </div>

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
