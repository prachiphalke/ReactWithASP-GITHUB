import React, { useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify"; // Import toastify

const DeleteBooking = ({ bookingId, setBookingDetails, userId }) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState("");

  // Handle delete click - safely triggering confirmation
  const handleDeleteClick = () => {
    if (!bookingId) {
      setConfirmationMessage("Invalid booking ID.");
      return;
    }
    setShowConfirm(true); // Trigger confirmation popup
    setConfirmationMessage(""); // Clear previous message
  };

  // Reset and cancel delete
  const cancelDeleteBooking = () => {
    setShowConfirm(false);
    setConfirmationMessage("");
  };

  // Confirm deletion logic
  const confirmDeleteBooking = async () => {
    setIsLoading(true);  // Mark as loading during API request

    try {
      const response = await axios.delete(
        `https://localhost:7160/api/CabBooking/delete/${bookingId}`
      );

      if (response.status === 200) {
        console.log("Booking deleted:", bookingId); // Debug: Booking deletion

        // Update state by removing the deleted booking
        setBookingDetails((prevBookings) => {
          const updatedBookings = prevBookings.filter(
            (booking) => booking.id !== bookingId
          );
          return updatedBookings.length > 0 ? [updatedBookings[0]] : []; // Show latest or none
        });
        // Clear localStorage related to that booking
        localStorage.removeItem(`lastBookingDate-${userId}`);
        localStorage.removeItem(`bookingConfirmed-${userId}`);

        setConfirmationMessage("Booking successfully deleted.");
        
        // Show success toast notification
        toast.success("Booking deleted successfully!", {
          position: toast.POSITION.TOP_RIGHT,
          autoClose: 1000, // Adjust autoClose to set how long the toast stays visible
        });
      } else {
        toast.error("Failed to delete the booking. Please try again.");
        setConfirmationMessage("Failed to delete the booking. Please try again.");
      }
    } catch (error) {
      console.error("Error deleting the booking:", error);
      setConfirmationMessage("Failed to delete the booking. Please try again.");
      toast.error("Failed to delete the booking. Please try again.");
    } finally {
      setIsLoading(false);  // Turn off loading state
      setShowConfirm(false); // Close confirmation modal
    }
  };

  return (
    <div className="booking-card">
      {/* Button to trigger the delete process */}
      <button onClick={handleDeleteClick}>Delete</button>

      {/* Confirmation popup modal */}
      {showConfirm && (
        <div className="confirm-popup">
          <p>Are you sure you want to delete the booking?</p>
          <button onClick={confirmDeleteBooking} disabled={isLoading}>
            {isLoading ? "Deleting..." : "Yes"}
          </button>
          <button onClick={cancelDeleteBooking} disabled={isLoading}>
            No
          </button>
        </div>
      )}

      {/* Display result of confirmation */}
      {confirmationMessage && <p>{confirmationMessage}</p>}

      {/* Add the ToastContainer here to display notifications */}
      <ToastContainer />
    </div>
  );
};

export default DeleteBooking;

