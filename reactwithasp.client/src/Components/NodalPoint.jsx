import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../assets/styles/NodalPoint.css';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

const NodalPoint = () => {
    const [nodalPoints, setNodalPoints] = useState([]);
    const [newNodalPoint, setNewNodalPoint] = useState('');
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [nodalPointToDelete, setNodalPointToDelete] = useState(null);

    useEffect(() => {
        const fetchNodalPoints = async () => {
            setLoading(true);
            try {
                const response = await fetch(`${BASE_URL}/api/NodalPoint/get-nodal-points`);
                if (!response.ok) {
                    throw new Error('Error fetching nodal points!');
                }
                const data = await response.json();
                setNodalPoints(data);
            } catch (error) {
                toast.error(error.message, { position: 'top-right', autoClose: 1000 });
            } finally {
                setLoading(false);
            }
        };

        fetchNodalPoints();
    }, []);

    const handleAddNodalPoint = async () => {
        const trimmedInput = newNodalPoint.trim();
        
        // Updated regex to allow alphabets, comma, dot, and spaces
        const validCharsRegex = /^[A-Za-z\s,\.0-9]+$/;

        if (!trimmedInput) {
            toast.error('Please enter a valid nodal point!', { position: 'top-right', autoClose: 1000 });
            return;
        }

        if (!validCharsRegex.test(trimmedInput)) {
            toast.error('Nodal point should contain only alphabets,numbers, comma (,) or dot (.)!', { 
                position: 'top-right', 
                autoClose: 1000 
            });
            return;
        }

        try {
            const response = await fetch(`${BASE_URL}/api/NodalPoint/add-nodal-point`, {
                method: 'POST',
                body: JSON.stringify({ locationName: trimmedInput }),
                headers: { 'Content-Type': 'application/json' },
            });

            if (!response.ok) {
                const errorMessage = await response.text();
                throw new Error(errorMessage || 'Failed to add nodal point.');
            }

            setNewNodalPoint('');

            const fetchResponse = await fetch(`${BASE_URL}/api/NodalPoint/get-nodal-points`);
            if (!fetchResponse.ok) {
                throw new Error('Error fetching updated nodal points!');
            }

            const updatedNodalPoints = await fetchResponse.json();
            setNodalPoints(updatedNodalPoints);

            toast.success('Nodal Point added successfully!', { position: 'top-right', autoClose: 1000 });
        } catch (error) {
            toast.error(error.message, { position: 'top-right', autoClose: 1000 });
        }
    };

    const openModal = (nodalPointId) => {
        setNodalPointToDelete(nodalPointId);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setNodalPointToDelete(null);
    };

    const handleDeleteNodalPoint = async () => {
        if (!nodalPointToDelete) return;

        try {
            const response = await fetch(`${BASE_URL}/api/NodalPoint/delete-nodal-point/${nodalPointToDelete}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                toast.success('Nodal Point deleted successfully!', { position: 'top-right', autoClose: 1000 });
                setNodalPoints(nodalPoints.filter(point => point.id !== nodalPointToDelete));
                closeModal();
            } else {
                toast.error('Failed to delete nodal point', { position: 'top-right', autoClose: 1000 });
            }
        } catch (error) {
            toast.error('An error occurred while deleting the nodal point', { position: 'top-right', autoClose: 1000 });
            closeModal();
        }
    };

    return (
        <div className="admin-dashboard nodal-point-page">
            <div className="user-dashboard-header">
                <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
                <div className="navbar-right">
                    <a href="/AdminDashboard" className="navbar-link">Dashboard</a>
                    <a href="/add-shift" className="navbar-link">Add Shifts</a>
                    <a href="/CabBooking" className="navbar-link">Cab Booking</a>
                    <a href="/" className="navbar-link">Logout</a>
                </div>
            </div>

            <div className="dashboard-header-nodal">
                <h3 className='manager-nodal-tag'>Manage Nodal Points</h3>
            </div>

            <div className="nodal-point-container">
                <div className="nodal-point-form">
                    <input
                        type="text"
                        value={newNodalPoint}
                        onChange={(e) => setNewNodalPoint(e.target.value)}
                        placeholder="Enter new nodal point"
                        className="nodal-point-input"
                    />
                    <button onClick={handleAddNodalPoint} className="btn-add-nodal">
                        Add
                    </button>
                </div>

                <div className="nodal-point-list">
                    <h3 className="nodal-tag">Existing Nodal Points</h3>
                    {loading ? (
                        <p>Loading...</p>
                    ) : (
                        <ul className="nodal-list">
                            {nodalPoints.length > 0 ? (
                                nodalPoints.map((point, index) => (
                                    <li key={index} className="nodal-list-item">
                                        <span className="nodal-name">{point.locationName}</span>
                                        <button onClick={() => openModal(point.id)} className="nodal-delete-btn">×</button>
                                    </li>
                                ))
                            ) : (
                                <li className="nodal-empty">No nodal points have been added yet.</li>
                            )}
                        </ul>
                    )}
                </div>
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h4>Are you sure you want to delete this nodal point?</h4>
                        <div className="modal-actions">
                            <button className="btn-cancel" onClick={closeModal}>Cancel</button>
                            <button className="btn-delete" onClick={handleDeleteNodalPoint}>Delete</button>
                        </div>
                    </div>
                </div>
            )}

            <ToastContainer />
        </div>
    );
};

export default NodalPoint;