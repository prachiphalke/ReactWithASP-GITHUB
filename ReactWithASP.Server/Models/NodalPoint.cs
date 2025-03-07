using System.ComponentModel.DataAnnotations;

namespace ReactWithASP.Server.Models
{
    public class NodalPoint
    {
        public int Id { get; set; } 

        [Required(ErrorMessage = "Location name is required.")]
        [StringLength(100, ErrorMessage = "Location name cannot be longer than 100 characters.")]
        public string LocationName { get; set; }
    }
}
