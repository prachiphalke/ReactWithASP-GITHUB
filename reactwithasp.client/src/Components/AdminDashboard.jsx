import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../assets/styles/AdminDashboard.css';
import { Box, Tabs, Tab, TextField, Button } from '@mui/material';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

const AdminDashboard = () => {
  const [value, setValue] = useState(0);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvedUsers, setApprovedUsers] = useState([]);
  const [rejectedUsers, setRejectedUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [userIdToReject, setUserIdToReject] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [processingUsers, setProcessingUsers] = useState(new Set()); // Track users being processed
  const navigate = useNavigate();

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin');
    if (!isAdmin) {
      navigate('/login');
    } else {
      fetchUsers();
    }
  }, [navigate]);

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/Admin/get-all-users`);
      const data = await response.json();
      if (response.ok) {
        setApprovedUsers(data.approvedUsers || []);
        setPendingUsers(data.pendingUsers || []);
        setRejectedUsers(data.rejectedUsers || []);
      } else {
        throw new Error(data.Message || 'Failed to fetch users.');
      }
    } catch (error) {
      setErrorMessage(error.message || 'An error occurred while fetching users.');
      console.error('Error fetching users:', error);
    }
  };

  const handleChange = (event, newValue) => {
    setValue(newValue);
    // Reset search when changing tabs
    setSearchTerm('');
    fetchUsers(); // Refresh the data when changing tabs
  };

  const approveUser = async (userId) => {
    // Skip if this user is already being processed
    if (processingUsers.has(userId)) return;
    
    // Add user to processing set
    setProcessingUsers(prev => new Set(prev).add(userId));
    
    const userToMove = pendingUsers.find((user) => user.id === userId);
    if (!userToMove) {
      setProcessingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
      return;
    }
  
    // Update UI immediately
    setPendingUsers(prev => prev.filter(user => user.id !== userId));
    setApprovedUsers(prev => [...prev, { ...userToMove, status: 'Approved' }]);
  
    // Show success toast immediately
    toast.success('User approved successfully!', {
      position: 'top-right',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  
    try {
      const response = await fetch(`${BASE_URL}/api/Admin/approve-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: userId }),
      });
  
      if (!response.ok) {
        throw new Error('Failed to approve the user.');
      }
      
      // No need to call fetchUsers() here - we've already updated our state
    } catch (error) {
      console.error('Error approving user:', error);
      
      // Revert UI changes on error
      setPendingUsers(prev => [...prev, userToMove]);
      setApprovedUsers(prev => prev.filter(user => user.id !== userId));
  
      toast.error(error.message || 'An error occurred while approving the user.', {
        position: 'top-right',
        autoClose: 3000,
      });
    } finally {
      // Remove user from processing set
      setProcessingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  };

  const rejectUser = async (userId) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason.', { position: 'top-right' });
      return;
    }
    
    // Skip if this user is already being processed
    if (processingUsers.has(userId)) return;
    
    // Add user to processing set
    setProcessingUsers(prev => new Set(prev).add(userId));
    
    const userToMove = pendingUsers.find((user) => user.id === userId);
    if (!userToMove) {
      setProcessingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
      return;
    }
  
    // Update UI immediately
    setPendingUsers(prev => prev.filter(user => user.id !== userId));
    setRejectedUsers(prev => [...prev, { ...userToMove, rejectionReason }]);
    
    // Clear the rejection form
    setRejectionReason('');
    setUserIdToReject(null);
  
    // Show success toast immediately
    toast.info('User rejected successfully!', {
      position: 'top-right',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  
    try {
      const response = await fetch(`${BASE_URL}/api/Admin/reject-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId,
          reason: rejectionReason,
        }),
      });
  
      if (!response.ok) {
        throw new Error('Failed to reject the user.');
      }
      
      // No need to call fetchUsers() here - we've already updated our state
    } catch (error) {
      console.error('Error rejecting user:', error);
      
      // Revert UI changes on error
      setPendingUsers(prev => [...prev, userToMove]);
      setRejectedUsers(prev => prev.filter(user => user.id !== userId));
  
      toast.error(error.message || 'An error occurred while rejecting the user.', {
        position: 'top-right',
        autoClose: 3000,
      });
    } finally {
      // Remove user from processing set
      setProcessingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Fetch fresh data before searching
    fetchUsers().then(() => {
      const searchQuery = searchTerm.toLowerCase();
      
      if (value === 0) {
        const filteredUsers = pendingUsers.filter((user) =>
          user.name?.toLowerCase().includes(searchQuery) ||
          user.mobileNumber?.toLowerCase().includes(searchQuery) ||
          user.email?.toLowerCase().includes(searchQuery)
        );
        setPendingUsers(filteredUsers);
      } else if (value === 1) {
        const filteredUsers = approvedUsers.filter((user) =>
          user.name?.toLowerCase().includes(searchQuery) ||
          user.mobileNumber?.toLowerCase().includes(searchQuery) ||
          user.email?.toLowerCase().includes(searchQuery)
        );
        setApprovedUsers(filteredUsers);
      } else if (value === 2) {
        const filteredUsers = rejectedUsers.filter((user) =>
          user.name?.toLowerCase().includes(searchQuery) ||
          user.mobileNumber?.toLowerCase().includes(searchQuery) ||
          user.email?.toLowerCase().includes(searchQuery)
        );
        setRejectedUsers(filteredUsers);
      }
    });
  };

  const handleResetSearch = () => {
    setSearchTerm('');
    fetchUsers();
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    navigate('/login');
  };

  const renderTable = (title, users, approveAction, rejectAction) => (
    <div className="user-list">
      <h3>{title}</h3>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Mobile Number</th>
            <th>Address</th>
            <th>Nodal Point</th>
            {approveAction && rejectAction && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {users.length > 0 ? (
            users.map((user) => (
              <tr key={user.id || user.email}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.mobileNumber}</td>
                <td>{user.address}</td>
                <td>{user.nodalPoint}</td>
                {approveAction && rejectAction && (
                  <td>
                    <button
                      onClick={() => approveAction(user.id)}
                      className='approve-btn'
                      disabled={processingUsers.has(user.id)}
                    >
                      {processingUsers.has(user.id) ? 'Processing...' : 'Approve'}
                    </button>
                    <button
                      onClick={() => {
                        setUserIdToReject(user.id);
                        setRejectionReason('');
                      }}
                      className="reject-btn"
                      disabled={processingUsers.has(user.id)}
                    >
                      Reject
                    </button>
                  </td>
                )}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={approveAction && rejectAction ? 6 : 5}>No users to display.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  // ... (keep all the existing imports and logic above)

// ... (keep all the existing imports and logic above)

return (
  <div className="admin-dashboard">
    <ToastContainer />
    <div className="user-dashboard-header">
      <img src={BizMoveLogo} alt="BizMove Logo" className="logo" />
      <div className="navbar-right">
        <a href="/CabBooking" className="navbar-link">Cab Bookings</a>
        <a href="/nodal-point" className="navbar-link">Nodal Points</a>
        <a href="/add-shift" className="navbar-link">Add Shifts</a>
        <span className="navbar-link" onClick={handleLogout} role="button">Logout</span>
      </div>
    </div>

    <div className="dashboard-content-container">
      <div className="dashboard-header-row">
        <div className="dashboard-header-text">
          <div className="title-container">
            <span className="admin-text">Admin</span>
            <span className="dashboard-text">Dashboard</span>
          </div>
          <p className="dashboard-subtitle">Manage users and system settings</p>
        </div>
        
        <form onSubmit={handleSearch} className="search-form">
        <div className="search-icon">🔍︎</div>
          <input
            type="text"
            placeholder="Search by Name, Mobile, Email"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </form>
      </div>

      <div className="tabs-container">
        <Tabs value={value} onChange={handleChange} aria-label="User Status Tabs">
          <Tab label="Pending Users" />
          <Tab label="Approved Users" />
          <Tab label="Rejected Users" />
        </Tabs>
      </div>

      {errorMessage && <div className="error-message">{errorMessage}</div>}

      {userIdToReject && (
        <div className="reject-reason-form">
          <h3>Provide a Rejection Reason</h3>
          <p>Make sure to include a clear message explaining the reason for the rejection.</p>
          <TextField
            label="Rejection Reason"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            className="reject-textfield"
          />
          <div className="rejection-buttons">
            <Button
              onClick={() => rejectUser(userIdToReject)}
              variant="contained"
              color="error"
              className="reject-submit-btn1"
              disabled={processingUsers.has(userIdToReject)}
            >
              Submit Rejection
            </Button>
            <Button
              onClick={() => setUserIdToReject(null)}
              variant="outlined"
              className="cancel-btn"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="table-container">
        {value === 0 && renderTable('Pending Users', pendingUsers, approveUser, rejectUser)}
        {value === 1 && renderTable('Approved Users', approvedUsers, null, null)}
        {value === 2 && renderTable('Rejected Users', rejectedUsers, null, null)}
      </div>
    </div>
  </div>
);
}

export default AdminDashboard;