import React, { useState, useEffect } from 'react';
import { toast , ToastContainer} from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { TimePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import TextField from '@mui/material/TextField';  // Added TextField import
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import Header from "../Components/Header";
import '../assets/styles/AddShift.css';

const BASE_URL = 'http://localhost:5182';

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
        fetchShifts();
    }, []);

    const fetchShifts = async () => {
        try {
            const [normalResponse, itResponse] = await Promise.all([
                fetch(`${BASE_URL}/api/Shifts/get-normal-shifts`),
                fetch(`${BASE_URL}/api/Shifts/get-it-shifts`)
            ]);

            if (normalResponse.ok && itResponse.ok) {
                const normalData = await normalResponse.json();
                const itData = await itResponse.json();
                setNormalShifts(normalData);
                setItShifts(itData);
            } else {
                toast.error('Failed to load shifts');
            }
        } catch (error) {
            toast.error('Error fetching shifts');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!shiftType || !startTime || !endTime) {
            toast.error('All fields are required');
            return;
        }

        const newShift = {
            shiftType,
            startTime: dayjs(startTime).format('YYYY-MM-DDTHH:mm:ss'),
            endTime: dayjs(endTime).format('YYYY-MM-DDTHH:mm:ss')
        };

        try {
            const response = await fetch(`${BASE_URL}/api/Shifts/add-shift`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newShift),
            });

            if (response.ok) {
                toast.success('Shift added successfully!', {
                    position: 'top-right',
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true
                });

                setTimeout(() => {
                    setShiftType('');
                    setStartTime(null);
                    setEndTime(null);
                    fetchShifts();
                }, 500); // Delay to prevent race condition
            } else {
                toast.error('Failed to add shift');
            }

        } catch (error) {
            toast.error('Error adding shift');
        }
    };

    const handleDeleteShift = async (id) => {
        try {
            const response = await fetch(`${BASE_URL}/api/Shifts/delete-shift/${id}`, {
                method: 'DELETE',
                headers: {
                    'Accept': '*/*',
                },
            });

            if (response.ok) {
                toast.success('Shift deleted successfully');
                fetchShifts(); // Re-fetch the shifts after deletion
            } else {
                toast.error('Failed to delete shift');
            }
        } catch (error) {
            toast.error('Error deleting shift');
        }
    };

    return (
        <div className="add-shift-page">
            <ToastContainer />
            <Header />
            <h2 className="add-shift-heading">Add Shifts</h2> {/* Added Heading */}
            <div className="add-shift-container-wrapper">
                <div className="add-shift-container">
                    <h3>Add New Shift</h3>
                    <form onSubmit={handleSubmit} className="add-shift-form">
                        <label>Shift Type:</label>
                        <select value={shiftType} onChange={(e) => setShiftType(e.target.value)} required>
                            <option value="">Select Shift Type</option>
                            <option value="Normal">Normal Shift</option>
                            <option value="IT">IT Shift</option>
                        </select>

                        <div className="form-group-shift">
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

                        <div className="form-group-shift">
                            <label>End Time:</label>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <TimePicker
                                    value={endTime}
                                    onChange={setEndTime}
                                    renderInput={(params) => <TextField {...params} />} // Add this
                                    ampm={false}
                                    required
                                />
                            </LocalizationProvider>
                        </div>

                        <button type="submit" className='submit-btn-shift'>Add Shift</button>
                    </form>
                </div>
                <div className="shift-list-container">
                    <h3>Available Shifts</h3>
                    <div className="shift-column">
                        <h4>Normal Shifts</h4>
                        <ul>
                            {normalShifts.map(({ id, startTime, endTime }) => (
                                <li key={id}>
                                    <div className="shift-details">
                                        <span>{dayjs(startTime).format('hh:mm A')}</span> -
                                        <span>{dayjs(endTime).format('hh:mm A')}</span>
                                    </div>
                                    <button onClick={() => handleDeleteShift(id)} className="delete-link">Delete</button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="shift-column">
                        <h4>IT Shifts</h4>
                        <ul>
                            {itShifts.map(({ id, startTime, endTime }) => (
                                <li key={id}>
                                    <div className="shift-details">
                                        <span>{dayjs(startTime).format('hh:mm A')}</span> -
                                        <span>{dayjs(endTime).format('hh:mm A')}</span>
                                    </div>
                                    <button onClick={() => handleDeleteShift(id)} className="delete-link">Delete</button>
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