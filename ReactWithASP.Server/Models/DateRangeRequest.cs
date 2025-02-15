using System;
using System.ComponentModel.DataAnnotations;


namespace ReactWithASP.Server.Models
{
    public class DateRangeRequest
    {
        [Required(ErrorMessage = "User ID is required.")]
        public string UserId { get; set; } // Keeps flexibility for GUID or alphanumeric IDs.

        [Required(ErrorMessage = "Start date is required.")]
        public DateTime StartDate { get; set; }

        [Required(ErrorMessage = "End date is required.")]
        public DateTime EndDate { get; set; }

        [Required(ErrorMessage = "Shift ID is required.")]
        public int ShiftId { get; set; }

        [Required(ErrorMessage = "Leave status is required.")] // Ensure that leave status is sent
        public string LeaveDay { get; set; } = "No leave request";  // Default value can be "No leave request"


    }
}
