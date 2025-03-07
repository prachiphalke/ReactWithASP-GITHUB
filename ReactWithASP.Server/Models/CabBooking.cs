using System.ComponentModel.DataAnnotations;


namespace ReactWithASP.Server.Models
{
    public class CabBooking
    {
        public string UserId { get; set; }   
        public int ShiftId { get; set; }
        public DateOnly BookingDate { get; set; }
        public string Status { get; set; }
        public int? NodalPointId { get; set; } 

        
        public ApplicationUser User { get; set; }  
        public Shift Shift { get; set; }          

        
       
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }

    
        public int Id { get; set; }
        public string? LeaveDay { get; set; }  
        public NodalPoint NodalPoint { get; set; }

        public int ShiftType { get; set; }
        public bool IsDeleted { get; set; } 

       
        public DateTime CreatedAt { get; set; }

        public List<DateTime> BookingDates { get; set; } = new List<DateTime>();  
    }
}
