using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ReactWithASP.Server.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string Name { get; set; }
        public bool IsApproved { get; set; } = false;
        public bool IsRejected { get; set; } = false;

        [Phone]
        public string MobileNumber { get; set; }

        public string Address { get; set; }
        public int? NodalPointId { get; set; }
        public string NodalPoint { get; set; }
        public ICollection<ProfileUpdateRequest> ProfileUpdateRequests { get; set; }
        public int ShiftId { get; set; }
        public Shift Shift { get; set; }
        public ShiftType ShiftType { get; set; }
        public string? CustomNodalPoint { get; set; }
        public string? ReasonForRejection { get; set; }
    }

    public enum ShiftType
    {
        //Normal = 0,
        //IT = 1

        Standard_Shifts = 0,
        Support_Rotational_Shifts = 1,



    }
}
