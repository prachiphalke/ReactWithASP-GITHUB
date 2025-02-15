using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;


namespace ReactWithASP.Server.Models
{
    public class ProfileUpdateRequest
    {
        public string Id { get; set; }
        [Required]
        public string Name { get; set; }
        [Required]
        [Phone]
        public string MobileNumber { get; set; }
        [Required]
        public string Address { get; set; }

        public string NodalPoint { get; set; }  // Add nodal point
    }
}
