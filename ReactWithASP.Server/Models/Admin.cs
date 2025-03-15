using ReactWithASP.Server.Models;


namespace ReactWithASP.Server.Models
{
    public class Admin
    {
        public int Id { get; set; }
        public string Email { get; set; }
        public string PasswordHash { get; set; } 
        public bool IsApproved { get; set; } = true; 
    }
}