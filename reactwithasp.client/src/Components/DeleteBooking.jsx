import React, { useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify"; 
import "react-toastify/dist/ReactToastify.css"; 
import { useNavigate } from "react-router-dom";
import "../assets/styles/UserDashboard.css";



const BASE_URL = 'http://localhost:5182';

const DeleteBooking = ({ bookingId, setBookingDetails, userId, fetchBookings}) => {
  console.log("DeleteBooking Props:", { bookingId, setBookingDetails, userId, fetchBookings });


  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState("");

  const handleDeleteClick = () => {
    if (!bookingId) {
      setConfirmationMessage("Invalid booking ID.");
      return;
    }
    console.log("Delete clicked, bookingId:", bookingId);
    setShowConfirm(true);
    setConfirmationMessage("");
  };

  const cancelDeleteBooking = () => {
    setShowConfirm(false);
    setConfirmationMessage("");
  };

  const confirmDeleteBooking = async () => {
    if (!bookingId) return; 

    try {
      console.log("Delete clicked, bookingId:", bookingId);
      setIsLoading(true);

      const response = await axios.delete(
        `${BASE_URL}/api/CabBooking/delete/${bookingId}`
      );

      if (response.status === 200) {
        console.log("Booking deleted:", bookingId);

        setBookingDetails((prevBookings) => 
          Array.isArray(prevBookings) 
            ? prevBookings.filter((booking) => booking.bookingId !== bookingId) 
            : []
        );

        localStorage.removeItem(`lastBookingDate-${userId}`);
        localStorage.removeItem(`bookingConfirmed-${userId}`);


        toast.success(`Booking ${bookingId} deleted successfully!`, {
          position: "top-right",
          autoClose: 500, 
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          style: {
            minWidth: '300px',
            fontSize: '16px',
            zIndex: 9999
          }
        });

        setTimeout(() => {
          window.location.reload();
        }, 501); 
      } else {
        throw new Error("Failed to delete the booking.");
      }
    } catch (error) {
      console.error("Error deleting the booking:", error);
      toast.error("Failed to delete the booking. Please try again later.", {
        position: "top-right",
        autoClose: 500,  
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          minWidth: '300px',
          fontSize: '16px',
          zIndex: 9999
        }
      });
    } finally {
      setIsLoading(false);
      setShowConfirm(false);
    }
  };


  return (
    <div className="booking-card1">
      <button onClick={handleDeleteClick} className="delete-button-container">Delete</button>
      {showConfirm && (
        <div className="confirm-popup">
          <p>Are you sure you want to delete the booking?</p>
          <button
            onClick={confirmDeleteBooking}
            disabled={isLoading}>
            {isLoading ? "Deleting..." : "Yes"}
          </button>
          <button onClick={cancelDeleteBooking} disabled={isLoading}>
            No
          </button>
        </div>
      )}
      {confirmationMessage && <p>{confirmationMessage}</p>}
    </div>
  );
};

export default DeleteBooking;

