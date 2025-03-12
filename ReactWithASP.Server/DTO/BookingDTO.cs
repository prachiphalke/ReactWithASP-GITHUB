using System;
using System.ComponentModel.DataAnnotations;

namespace ReactWithASP.Server.DTOs
{
    public class BookingDTO
    {
        [Required]
        public string UserId { get; set; }
        [Required]
        public DateOnly From { get; set; } 
        [Required]
        public DateOnly To { get; set; }
        public int? NodalPointId { get; set; }
        public int? MondaySlotId { get; set; }
        public int? TuesdaySlotId { get; set; }
        public int? WednesdaySlotId { get; set; }
        public int? ThursdaySlotId { get; set; }
        public int? FridaySlotId { get; set; }
    }
}
