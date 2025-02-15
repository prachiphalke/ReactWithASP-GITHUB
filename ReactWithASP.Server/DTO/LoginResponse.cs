namespace ReactWithASP.Server.DTO
{
    public class LoginResponse
    {
        public string UserId { get; set; }
        public string UserName { get; set; }
        public string Email { get; set; }
        public bool IsAdmin { get; set; }

        //public string ShiftTime { get; set; }
        public string ShiftType { get; set; }
        public string ErrorMessage { get; set; } // For handling errors gracefully
    }
}
