using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace ReactWithASP.Server.Models
{
    public class Shift
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)] // Ensures automatic ID generation
        public int Id { get; set; }

        [Required]
        public string ShiftType { get; set; }

        [Required(ErrorMessage = "Shift time is required.")]
        public DateTime StartTime { get; set; }

        [Required(ErrorMessage = "End time is required.")]
        public DateTime EndTime { get; set; }

        public string ShiftTime => $"{StartTime:hh:mm tt} - {EndTime:hh:mm tt}";
    }
}
