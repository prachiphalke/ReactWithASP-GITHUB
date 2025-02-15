using System;
using System.ComponentModel.DataAnnotations;

namespace ReactWithASP.Server.Models
{
    public class CabBookingRequest
    {
        public string UserId { get; set; }  // Changed back to string
        public List<DateOnly> BookingDates { get; set; }
        public int ShiftId { get; set; }

        // Add StartDate and EndDate properties
        public DateTime StartDate { get; set; }  // Use DateTime here
        public DateTime EndDate { get; set; }    // Use DateTime here
        public string LeaveDay { get; set; }  // Add leave status field

        public int ShiftType { get; set; }  // ShiftType to represent Normal Shift (0) or IT Shift (1)

    }
}
