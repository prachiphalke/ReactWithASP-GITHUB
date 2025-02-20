using ReactWithASP.Server.Models;
using System.Collections.Generic;

namespace ReactWithASP.Server.DTO
{
    public class GetAllUsersResponse
    {
        public List<UserDetails> PendingUsers { get; set; }
        public List<UserDetails> ApprovedUsers { get; set; }
        public List<UserDetails> RejectedUsers { get; set; }
    }

    public class UserDetails
    {
        public string Id { get; set; }  // Add UserId
        public string Name { get; set; }
        public string Email { get; set; }
        public string MobileNumber { get; set; }
        public string Address { get; set; }
        public string NodalPoint { get; set; }
        public string ShiftType { get; set; }
  
    }
}
