using ReactWithASP.Server.Models;

namespace ReactWithASP.Server.DTO
{
    public class UserResponseDTO
    {
        public string UserId { get; set; }  // Ensure this exists
        public string Name { get; set; }
        public string Email { get; set; }
        public string MobileNumber { get; set; }
        public string Address { get; set; }
        public string NodalPoint { get; set; }
        public ShiftType ShiftType { get; set; }
        public bool IsApproved { get; set; }
        public bool IsRejected { get; set; }
    }
}
