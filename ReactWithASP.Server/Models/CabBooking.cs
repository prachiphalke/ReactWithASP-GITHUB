using System.ComponentModel.DataAnnotations;


namespace ReactWithASP.Server.Models
{
    public class CabBooking
    {
        public string UserId { get; set; }   // UserId as string if necessary
        public int ShiftId { get; set; }
        public DateOnly BookingDate { get; set; }
        public string Status { get; set; }
        public int? NodalPointId { get; set; } // Foreign key for NodalPoint

        // Navigation properties
        public ApplicationUser User { get; set; }  // Navigation property to User
        public Shift Shift { get; set; }           // Navigation to Shift

        // Optional, only keep if needed for business logic
        // Your model for CabBooking (Database model)
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }

        // Assuming it's an integer primary key
        public int Id { get; set; }
        public string? LeaveDay { get; set; }  // Add leave status property
        public NodalPoint NodalPoint { get; set; }

        public int ShiftType { get; set; }
        public bool IsDeleted { get; set; } // Soft delete flag

        // Add CreatedAt field
        public DateTime CreatedAt { get; set; }

        public List<DateTime> BookingDates { get; set; } = new List<DateTime>();  // Initialize as an empty list
    }
}
