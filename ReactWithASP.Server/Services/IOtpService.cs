using ReactWithASP.Server.Models;

namespace ReactWithASP.Server.Services
{
    public interface IOtpService
    {
        Task<int> GenerateAndSendOtp(string email);
        bool VerifyOtp(string email, int otp);
        Task<OtpResponseDTO> ResendOtpForReRegistration(string email);
    }
}
