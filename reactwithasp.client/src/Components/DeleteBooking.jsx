import React, { useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify"; // Import toastify
import "react-toastify/dist/ReactToastify.css"; // Ensure toast styles are loaded

const BASE_URL = 'http://localhost:5182';

const DeleteBooking = ({ bookingId, setBookingDetails, userId, fetchBookings, handleToast }) => {
  console.log("DeleteBooking Props:", { bookingId, setBookingDetails, userId, fetchBookings });


  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState("");

  // Handle delete click - safely triggering confirmation
  const handleDeleteClick = () => {
    if (!bookingId) {
      setConfirmationMessage("Invalid booking ID.");
      return;
    }
    console.log("Delete clicked, bookingId:", bookingId);
    setShowConfirm(true);
    setConfirmationMessage("");
  };


  // Reset and cancel delete
  const cancelDeleteBooking = () => {
    setShowConfirm(false);
    setConfirmationMessage("");
  };

  // Confirm deletion logic
  const confirmDeleteBooking = async () => {
    if (!bookingId) return; // Prevent unnecessary calls

    try {
      console.log("Delete clicked, bookingId:", bookingId);

      const response = await axios.delete(
        `${BASE_URL}/api/CabBooking/delete/${bookingId}`
      );

      if (response.status === 200) {
        console.log("Booking deleted:", bookingId);

        // Ensure state updates properly
        setBookingDetails((prevBookings) => {
          if (!Array.isArray(prevBookings)) {
            console.error("prevBookings is not an array:", prevBookings);
            return []; // Reset state to an empty array if invalid
          }
          return prevBookings.filter((booking) => booking.bookingId !== bookingId);
        });

        // Remove local storage data
        localStorage.removeItem(`lastBookingDate-${userId}`);
        localStorage.removeItem(`bookingConfirmed-${userId}`);


        if (handleToast) {
          console.log("Calling handleToast for success message...");
          handleToast(`Booking ${bookingId} deleted successfully!`, "success");
      } else {
          console.error("handleToast function is not available.");
      }
      

        // Ensure fetchBookings is available before calling it
        if (typeof fetchBookings === "function") {
          fetchBookings();
        } else {
          console.error("fetchBookings function is not available.");
        }
      } else {
        throw new Error("Failed to delete the booking.");
      }
    } catch (error) {
      console.error("Error deleting the booking:", error);

      // Prevent duplicate error toasts
      toast.dismiss("deleteError");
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
    <div className="booking-card">
      {/* Button to trigger the delete process */}
      <button onClick={handleDeleteClick}>Delete</button>


      {/* Confirmation popup modal */}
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

      {/* Display result of confirmation */}
      {confirmationMessage && <p>{confirmationMessage}</p>}
    </div>
  );
};

export default DeleteBooking;

