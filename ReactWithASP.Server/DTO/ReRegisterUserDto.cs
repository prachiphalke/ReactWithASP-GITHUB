namespace ReactWithASP.Server.DTO
{
    public class ReRegisterUserDto
    {
        public string Email { get; set; }
        public string Name { get; set; }
        public string MobileNumber { get; set; }
        public string Address { get; set; }
        public string NodalPoint { get; set; }
        public string CustomNodalPoint { get; set; }
        public string Password { get; set; }
        public string ConfirmPassword { get; set; }
        public string OtpCode { get; set; }
    }
}
