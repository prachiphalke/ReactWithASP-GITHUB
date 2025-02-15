namespace ReactWithASP.Server.Models
{
    public class OtpDetails
    {
        public int Id { get; set; }
        public string Email { get; set; }
        public int OtpCode { get; set; }
        public DateTime GeneratedAt { get; set; }
        public bool IsVerified { get; set; }
    }
}
