using System;
using System.ComponentModel.DataAnnotations;

namespace ReactWithASP.Server.Models
{
    public class CabBookingRequest
    {
        public string UserId { get; set; }  
        public List<DateOnly> BookingDates { get; set; }
        public int ShiftId { get; set; }

  
        public DateTime StartDate { get; set; }  
        public DateTime EndDate { get; set; }    
        public string LeaveDay { get; set; }  

        public int ShiftType { get; set; }  

    }
}
