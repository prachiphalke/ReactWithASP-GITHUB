using System.ComponentModel.DataAnnotations;

namespace ReactWithASP.Server.DTO
{
    public class ProfileUpdateDTO
    {
        public string Id { get; set; }

        [Required]
        public string Name { get; set; }

        [Required]
        public string MobileNumber { get; set; }

        [Required]
        public string Address { get; set; }

        [Required]
        public string NodalPoint { get; set; }
        public string Email { get; set; }
    }
}
