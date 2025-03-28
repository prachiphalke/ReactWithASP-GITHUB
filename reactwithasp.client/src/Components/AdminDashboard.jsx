import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../assets/styles/AdminDashboard.css';
import { Box, Tabs, Tab, TextField, Button, CircularProgress, Paper } from '@mui/material';
import BizMoveLogo from "../assets/images/BizMoveLogo.png";

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

const AdminDashboard = () => {
  const [value, setValue] = useState(0);
  const [allUsers, setAllUsers] = useState({
    pending: [],
    approved: [],
    rejected: []
  });
  const [displayedUsers, setDisplayedUsers] = useState({
    pending: [],
    approved: [],
    rejected: []
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [userIdToReject, setUserIdToReject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [processingUsers, setProcessingUsers] = useState(new Set());
  const navigate = useNavigate();

  const getCurrentTabUsers = () => {
    switch (value) {
      case 0: return { users: displayedUsers.pending, key: 'pending' };
      case 1: return { users: displayedUsers.approved, key: 'approved' };
      case 2: return { users: displayedUsers.rejected, key: 'rejected' };
      default: return { users: [], key: '' };
    }
  };

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin');
    if (!isAdmin) {
      navigate('/login');
    } else {
      fetchAllUsers();
    }
  }, [navigate]);

  const fetchAllUsers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/Admin/get-all-users`);
      const data = await response.json();
      
      if (response.ok) {
        setAllUsers({
          pending: data.pendingUsers || [],
          approved: data.approvedUsers || [],
          rejected: data.rejectedUsers || []
        });
        setDisplayedUsers({
          pending: data.pendingUsers || [],
          approved: data.approvedUsers || [],
          rejected: data.rejectedUsers || []
        });
      } else {
        throw new Error(data.Message || 'Failed to fetch users.');
      }
    } catch (error) {
      setErrorMessage(error.message || 'An error occurred while fetching users.');
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setValue(newValue);
    filterUsers(searchTerm, newValue);
  };

  const filterUsers = (term, tabIndex = value) => {
    const termLower = term.toLowerCase();
    const { pending, approved, rejected } = allUsers;
    
    const filterFn = (user) => 
      user.name?.toLowerCase().includes(termLower) ||
      user.mobileNumber?.toLowerCase().includes(termLower) ||
      user.email?.toLowerCase().includes(termLower);

    setDisplayedUsers({
      pending: term ? pending.filter(filterFn) : [...pending],
      approved: term ? approved.filter(filterFn) : [...approved],
      rejected: term ? rejected.filter(filterFn) : [...rejected]
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    filterUsers(searchTerm);
  };

  const handleResetSearch = () => {
    setSearchTerm('');
    filterUsers('');
  };

  const approveUser = async (userId) => {
    if (processingUsers.has(userId)) return;
  
    try {
      setProcessingUsers(prev => new Set(prev).add(userId));
      
      // Optimistic UI update - remove from pending immediately
      const userToApprove = allUsers.pending.find(user => user.id === userId);
      
      setAllUsers(prev => ({
        pending: prev.pending.filter(user => user.id !== userId),
        approved: [...prev.approved, { ...userToApprove, status: 'Approved' }],
        rejected: prev.rejected
      }));
  
      setDisplayedUsers(prev => ({
        pending: prev.pending.filter(user => user.id !== userId),
        approved: [...prev.approved, { ...userToApprove, status: 'Approved' }],
        rejected: prev.rejected
      }));
  
      // Show immediate success message
      toast.success('User approved successfully!', {
        position: 'top-right',
        autoClose: 3000,
      });
  
      // API call
      const response = await fetch(`${BASE_URL}/api/Admin/approve-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });
  
      if (!response.ok) {
        throw new Error('Failed to approve the user.');
      }
  
    } catch (error) {
      console.error('Error approving user:', error);
      
      // Revert UI changes if API fails
      setAllUsers(prev => ({
        pending: [...prev.pending, userToApprove],
        approved: prev.approved.filter(user => user.id !== userId),
        rejected: prev.rejected
      }));
      
      setDisplayedUsers(prev => ({
        pending: [...prev.pending, userToApprove],
        approved: prev.approved.filter(user => user.id !== userId),
        rejected: prev.rejected
      }));
  
      toast.error(error.message || 'Failed to approve user', {
        position: 'top-right',
        autoClose: 3000,
      });
    } finally {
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
  
    if (processingUsers.has(userId)) return;
  
    try {
      setProcessingUsers(prev => new Set(prev).add(userId));
      
      // Show processing message immediately
      toast.info('Processing rejection...', {
        position: 'top-right',
        autoClose: false,
        toastId: `rejecting-${userId}` // Unique ID for this toast
      });
  
      // Optimistic UI update - remove from pending immediately
      const userToReject = allUsers.pending.find(user => user.id === userId);
      
      setAllUsers(prev => ({
        pending: prev.pending.filter(user => user.id !== userId),
        approved: prev.approved,
        rejected: [...prev.rejected, { 
          ...userToReject, 
          rejectionReason,
          status: 'Rejected' 
        }]
      }));
  
      setDisplayedUsers(prev => ({
        pending: prev.pending.filter(user => user.id !== userId),
        approved: prev.approved,
        rejected: [...prev.rejected, { 
          ...userToReject, 
          rejectionReason,
          status: 'Rejected' 
        }]
      }));
  
      // API call
      const response = await fetch(`${BASE_URL}/api/Admin/reject-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          reason: rejectionReason,
        }),
      });
  
      if (!response.ok) {
        throw new Error('Failed to reject the user.');
      }
  
      // Update the processing toast to success
      toast.update(`rejecting-${userId}`, {
        render: 'User rejected successfully!',
        type: 'success',
        autoClose: 3000,
        isLoading: false
      });
  
      setRejectionReason('');
      setUserIdToReject(null);
  
    } catch (error) {
      console.error('Error rejecting user:', error);
      
      // Update the processing toast to error
      toast.update(`rejecting-${userId}`, {
        render: error.message || 'Failed to reject user',
        type: 'error',
        autoClose: 3000,
        isLoading: false
      });
  
      // Revert UI changes if API fails
      const userToReject = allUsers.pending.find(user => user.id === userId);
      
      setAllUsers(prev => ({
        pending: [...prev.pending, userToReject],
        approved: prev.approved,
        rejected: prev.rejected.filter(user => user.id !== userId)
      }));
      
      setDisplayedUsers(prev => ({
        pending: [...prev.pending, userToReject],
        approved: prev.approved,
        rejected: prev.rejected.filter(user => user.id !== userId)
      }));
  
    } finally {
      setProcessingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  };
  
  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    navigate('/login');
  };

  const renderTable = () => {
    const { users, key } = getCurrentTabUsers();
    const showActions = key === 'pending';

    if (isLoading) {
      return (
        <div className="loading-container">
          <CircularProgress />
          <p>Loading users...</p>
        </div>
      );
    }

    return (
      <div className="user-list">
        <h3>{`${key.charAt(0).toUpperCase() + key.slice(1)} Users`}</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile Number</th>
              <th>Address</th>
              <th>Nodal Point</th>
              {showActions && <th>Actions</th>}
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
                  {showActions && (
                    <td>
                      <button
                        onClick={() => approveUser(user.id)}
                        className='approve-btn'
                        disabled={processingUsers.has(user.id)}
                      >
                        {processingUsers.has(user.id) ? (
                          <CircularProgress size={20} color="inherit" />
                        ) : (
                          'Approve'
                        )}
                      </button>
                      <button
                        onClick={() => setUserIdToReject(user.id)}
                        className="reject-btn"
                        disabled={processingUsers.has(user.id)}
                      >
                        {processingUsers.has(user.id) ? (
                          <CircularProgress size={20} color="inherit" />
                        ) : (
                          'Reject'
                        )}
                      </button>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={showActions ? 6 : 5}>
                  {searchTerm ? 'No matching users found' : 'No users to display'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  };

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
        <div className="dashboard-header-container">
          <div className="dashboard-header-text">
            <h1 className="dashboard-title">Admin Dashboard</h1>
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
              {searchTerm && (
                <button 
                  type="button" 
                  onClick={handleResetSearch}
                  className="clear-search-btn"
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </form>
         
        </div>

        <div className="tabs-container">
          <Tabs 
            value={value} 
            onChange={handleTabChange} 
            aria-label="User Status Tabs"
            variant="fullWidth"
          >
            <Tab label="Pending Users" />
            <Tab label="Approved Users" />
            <Tab label="Rejected Users" />
          </Tabs>
        </div>

        {errorMessage && (
          <div className="error-message">
            {errorMessage}
          </div>
        )}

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
              required
            />
            <div className="rejection-buttons">
              <Button
                onClick={() => rejectUser(userIdToReject)}
                variant="contained"
                color="error"
                className="reject-submit-btn"
                disabled={processingUsers.has(userIdToReject)}
                startIcon={
                  processingUsers.has(userIdToReject) ? 
                  <CircularProgress size={20} color="inherit" /> : null
                }
              >
                {processingUsers.has(userIdToReject) ? 'Processing...' : 'Submit Rejection'}
              </Button>
              <Button
                onClick={() => setUserIdToReject(null)}
                variant="outlined"
                className="cancel-btn"
                disabled={processingUsers.has(userIdToReject)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        <div className="table-container">
          {renderTable()}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;