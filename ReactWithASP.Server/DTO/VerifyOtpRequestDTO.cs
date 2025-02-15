using System.ComponentModel.DataAnnotations;

namespace ReactWithASP.Server.DTO
{
    public class VerifyOtpRequestDTO
    {
        [Required(ErrorMessage = "Email is required.")]
        [EmailAddress(ErrorMessage = "Invalid email format.")]
        public string Email { get; set; }

        [Required(ErrorMessage = "OTP code is required.")]
        public int OtpCode { get; set; }
    }
}