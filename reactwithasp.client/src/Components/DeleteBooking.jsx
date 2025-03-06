
import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../assets/styles/UserDashboard.css";

const BASE_URL = "http://localhost:5182";

const DeleteBooking = ({ bookingId, userId, onDeleteSuccess, fetchBookings }) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleDeleteClick = () => {
    setShowConfirm(true);
  };

  const cancelDeleteBooking = () => {
    setShowConfirm(false);
  };

  const confirmDeleteBooking = async () => {
    if (!bookingId) return;

    setIsLoading(true);
    try {
      const response = await axios.delete(
        `${BASE_URL}/api/CabBooking/delete/${bookingId}`
      );

      if (response.status === 200) {
        toast.success(`Booking ${bookingId} deleted successfully!`, {
          position: "top-right",
          autoClose: 2000,
        });

        // Notify parent component about the deletion
        if (onDeleteSuccess) {
          onDeleteSuccess(bookingId);
        }

        localStorage.removeItem(`lastBookingDate-${userId}`);
        localStorage.removeItem(`bookingConfirmed-${userId}`);
      } else {
        throw new Error("Failed to delete the booking.");
      }
    } catch (error) {
      console.error("Error deleting the booking:", error);
      toast.error("Failed to delete the booking. Please try again later.", {
        toastId: "deleteError",
        position: "top-right",
        autoClose: 2000,
      });
    } finally {
      setIsLoading(false);
      setShowConfirm(false);
    }
  };

  return (
    <div className="booking-card1">
      <button onClick={handleDeleteClick} className="delete-button-container">
        Delete
      </button>
      {showConfirm && (
        <div className="confirm-popup">
          <p>Are you sure you want to delete the booking?</p>
          <button
            onClick={confirmDeleteBooking}
            disabled={isLoading}
          >
            {isLoading ? "Deleting..." : "Yes"}
          </button>
          <button onClick={cancelDeleteBooking} disabled={isLoading}>
            No
          </button>
        </div>
      )}
    </div>
  );
};

export default DeleteBooking;