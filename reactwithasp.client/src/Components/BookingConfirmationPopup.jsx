import React from "react";

const BookingConfirmationPopup = ({ details }) => {
  return (
    <div className="booking-confirmation-popup">
      <h2>Booking Confirmed!</h2>
      <p><strong>User:</strong> {details?.userName}</p>
      <p><strong>From:</strong> {details?.startDate}</p>
      <p><strong>To:</strong> {details?.endDate}</p>
      <p><strong>Shift:</strong> {details?.shift || "Not Selected"}</p>
      <p><strong>Leave Days:</strong> {details?.leaveDay}</p>
    </div>
  );
};

export default BookingConfirmationPopup;
