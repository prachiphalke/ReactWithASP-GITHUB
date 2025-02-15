namespace ReactWithASP.Server.DTO
{
    public class GetAllEmployeesResponse
    {
        public string UserId { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string Role { get; set; }
        public string CreatedAt { get; set; }  // Use string for formatted datetime
    }
}
