using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ReactWithASP.Server.Models
{
    public class Booking
    {
        [Key]
        public int Id { get; set; }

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

        public bool IsDeleted { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [ForeignKey("UserId")]
        public ApplicationUser User { get; set; }

        [ForeignKey("NodalPointId")]
        public NodalPoint NodalPoint { get; set; }

        [ForeignKey("MondaySlotId")]
        public TimeSlot MondaySlot { get; set; }

        [ForeignKey("TuesdaySlotId")]
        public TimeSlot TuesdaySlot { get; set; }

        [ForeignKey("WednesdaySlotId")]
        public TimeSlot WednesdaySlot { get; set; }

        [ForeignKey("ThursdaySlotId")]
        public TimeSlot ThursdaySlot { get; set; }

        [ForeignKey("FridaySlotId")]
        public TimeSlot FridaySlot { get; set; }
    }
}
