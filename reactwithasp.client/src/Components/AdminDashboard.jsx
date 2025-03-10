import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../assets/styles/AdminDashboard.css';
import { Box, Tabs, Tab, TextField, Button } from '@mui/material';


const BASE_URL = 'http://localhost:5182';
const AdminDashboard = () => {
  const [value, setValue] = useState(0); // For tab selection
  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvedUsers, setApprovedUsers] = useState([]);
  const [rejectedUsers, setRejectedUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [rejectionReason, setRejectionReason] = useState(''); 
  const [userIdToReject, setUserIdToReject] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin');
    if (!isAdmin) {
      navigate('/login'); 
    } else {
      const fetchUsers = async () => {
        try {
            const response = await fetch(`${BASE_URL}/api/Admin/get-all-users`);
          const data = await response.json();
          console.log('Fetched users:', data); 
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
      fetchUsers();
    }
  }, [navigate]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

 const approveUser = async (userId) => {
     try {
         const response = await fetch(`${BASE_URL}/api/Admin/approve-user`, {
             method: 'POST',
             headers: {
                 'Content-Type': 'application/json',
             },
             body: JSON.stringify({ userId: userId }),
         });

     if (response.ok) {
       toast.success('User approved successfully!', { position: 'top-right', autoClose: 1000 });
       updateUserLists(userId, 'approve');
     } else {
       handleError('Failed to approve the user.');
     }
   } catch (error) {
     handleError('An error occurred while approving the user.');
   }
 };
 const deleteUser = async (userId) => {
  try {
    const response = await fetch(`${BASE_URL}/api/Admin/delete-user/${userId}`, {
      method: 'DELETE',
      headers: {
        'accept': '*/*',
      },
    });

    if (response.ok) {
      toast.success('User deleted successfully!', { position: 'top-right', autoClose: 1000 });
      setRejectedUsers((prev) => prev.filter((user) => user.id !== userId)); // Remove the user from the list
    } else {
      const errorData = await response.json(); // Parse error response
      console.error('Error deleting user:', errorData); // Log the error
      handleError(errorData.message || 'Failed to delete the user.');
    }
  } catch (error) {
    console.error('Error deleting user:', error); // Log the error
    handleError('An error occurred while deleting the user.');
  }
};

  

  const rejectUser = async (userId) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason.', { position: 'top-right' });
      return;
    }

    try {
        const response = await fetch(`${BASE_URL}/api/Admin/reject-user`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: userId, 
                reason: rejectionReason
            }),
        });


      if (response.ok) {
        toast.info('User rejected successfully!', { position: 'top-right', autoClose: 1000 });
        updateUserLists(userId, 'reject');
        setRejectionReason(''); 
        setUserIdToReject(null); 
      } else {
        handleError('Failed to reject the user.');
      }
    } catch (error) {
      handleError('An error occurred while rejecting the user.');
    }
  };

  const updateUserLists = (userId, action) => {
    if (action === 'approve') {
      setPendingUsers((prev) => prev.filter((user) => user.id !== userId));
      const userToMove = pendingUsers.find((user) => user.id === userId);
      if (userToMove) {
          setApprovedUsers((prev) => [...prev, { ...userToMove, status: 'Approved' }]);
      }
    } else if (action === 'reject') {
      setPendingUsers((prev) => prev.filter((user) => user.id !== userId));
      const userToMove = pendingUsers.find((user) => user.id === userId);
      if (userToMove) {
        setRejectedUsers((prev) => [...prev, userToMove]);
      }
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const searchQuery = searchTerm.toLowerCase();
    setSearchTerm(searchQuery);

    let filteredUsers = [];
    if (value === 0) {
      filteredUsers = pendingUsers.filter((user) =>
        user.name.toLowerCase().includes(searchQuery) ||
        user.mobileNumber?.toLowerCase().includes(searchQuery) ||
        user.email.toLowerCase().includes(searchQuery)
      );
      setPendingUsers(filteredUsers);
    } else if (value === 1) {
      filteredUsers = approvedUsers.filter((user) =>
        user.name.toLowerCase().includes(searchQuery) ||
        user.mobileNumber?.toLowerCase().includes(searchQuery) ||
        user.email.toLowerCase().includes(searchQuery)
      );
      setApprovedUsers(filteredUsers);
    } else if (value === 2) {
      filteredUsers = rejectedUsers.filter((user) =>
        user.name.toLowerCase().includes(searchQuery) ||
        user.mobileNumber?.toLowerCase().includes(searchQuery) ||
        user.email.toLowerCase().includes(searchQuery)
      );
      setRejectedUsers(filteredUsers);
    }
  };

  const handleError = (message) => {
    setErrorMessage(message);
    toast.error(message, { position: 'top-right' });
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    navigate('/login');
  };

  const renderTable = (title, users, approveAction, rejectAction, deleteAction) => (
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
            <th>Shift Type</th>
            {approveAction && rejectAction && <th>Actions</th>}
            {deleteAction && <th>Delete</th>} {/* Add Delete column for Rejected Users */}
          </tr>
        </thead>
        <tbody>
          {users.length > 0 ? (
            users.map((user) => {
              const shiftName = user.shiftType ? user.shiftType : 'Normal';
  
              return (
                <tr key={user.id || user.email}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.mobileNumber}</td>
                  <td>{user.address}</td>
                  <td>{user.nodalPoint}</td>
                  <td>{shiftName}</td>
                  {approveAction && rejectAction && (
                    <td>
                      <button onClick={() => approveUser(user.id)} className='approve-btn'>Approve</button>
                      <button onClick={() => {
                        setUserIdToReject(user.id);
                        setRejectionReason(''); 
                      }} className="reject-btn">
                        Reject
                      </button>
                    </td>
                  )}
                  {deleteAction && ( // Add Delete button for Rejected Users
                    <td>
                      <button onClick={() => deleteUser(user.id)} className='delete-btn'>Delete</button>
                    </td>
                  )}
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="7">No users to display.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="admin-dashboard">
      <ToastContainer />
      <div className="user-dashboard-header">
        <div className="navbar-left-logo">BizMove</div>
        <div className="navbar-right">
          <a href="/CabBooking" className="navbar-link">Cab Bookings</a>
          <a href="/nodal-point" className="navbar-link">Nodal Points</a>
          <a href="/add-shift" className="navbar-link">Add Shifts</a>
          <span className="navbar-link" onClick={handleLogout} role="button">Logout</span>
        </div>
      </div>

      <header className="dashboard-header-admin-1">
        <h2 className="tag">Admin Dashboard</h2>
        <div className="header-actions-admin">
          <form onSubmit={handleSearch} className="search-form-admin">
            <input
              type="text"
              placeholder="Search by Name, Mobile"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="btn-search-admin">🔍</button>
          </form>
        </div>
      </header>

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
          <Button
            onClick={() => rejectUser(userIdToReject)}
            variant="contained"
            color="error"
            className="reject-submit-btn"
            fullWidth
          >
            Submit Rejection
          </Button>
        </div>
      )}

<Box sx={{ width: '1250px' }}>
  <Tabs value={value} onChange={handleChange} aria-label="User Status Tabs">
    <Tab label="Pending Users" />
    <Tab label="Approved Users" />
    <Tab label="Rejected Users" />
  </Tabs>

  {value === 0 && renderTable('Pending Users', pendingUsers, approveUser, rejectUser, null)}
  {value === 1 && renderTable('Approved Users', approvedUsers, null, null, null)}
  {value === 2 && renderTable('Rejected Users', rejectedUsers, null, null, deleteUser)} {/* Pass deleteUser here */}
</Box>
    </div>
  );
};

export default AdminDashboard;
