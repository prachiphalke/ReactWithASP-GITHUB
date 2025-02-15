namespace ReactWithASP.Server.Models
{
    public class VerifyOtpRequest
    {
        public string Email { get; set; }
        public int OtpCode { get; set; }
    }
}
