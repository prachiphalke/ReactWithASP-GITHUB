import React, { useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom"; // ✅ Navigation added
import "react-toastify/dist/ReactToastify.css";

const BASE_URL = "http://localhost:5182";

const DeleteBooking = ({ bookingId, setBookingDetails, userId, fetchBookings }) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate(); // ✅ Navigation function

  const handleDeleteClick = () => {
    if (!bookingId) {
      toast.error("Invalid booking ID.");
      return;
    }
    setShowConfirm(true);
  };

  const cancelDeleteBooking = () => {
    setShowConfirm(false);
  };

  // ✅ DeleteBooking component madhe update kela
const confirmDeleteBooking = async () => {
  if (!bookingId) return;
  setIsLoading(true);

  try {
    console.log("Deleting booking, ID:", bookingId);
    const response = await axios.delete(`${BASE_URL}/api/CabBooking/delete/${bookingId}`);

    if (response.status === 200) {
      console.log("✅ Booking deleted:", bookingId);
      toast.success("Booking Deleted Successfully!", {
        position: "top-right",
        autoClose: 1500,
        onClose: async () => {
          if (typeof fetchBookings === "function") {
            await fetchBookings(); // ✅ Refresh bookings
          }
          localStorage.clear(); // **Logout**
          navigate("/"); // **Redirect to Home Page**
        },
      });
    }
  } catch (error) {
    console.error("❌ Error deleting booking:", error);
    toast.error("Failed to delete the booking.");
  } finally {
    setIsLoading(false);
    setShowConfirm(false);
  }
};


  return (
    <div className="booking-card">
      <button onClick={handleDeleteClick} disabled={isLoading}>
        {isLoading ? "Processing..." : "Delete"}
      </button>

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

      <ToastContainer />
    </div>
  );
};

export default DeleteBooking;
