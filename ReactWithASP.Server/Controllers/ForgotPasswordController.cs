using Microsoft.AspNetCore.Mvc;
using ReactWithASP.Server.Services;
using ReactWithASP.Server.DTO;
using Microsoft.AspNetCore.Identity;
using ReactWithASP.Server.Models;

namespace ReactWithASP.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ForgotPasswordController : ControllerBase
    {
        private readonly OtpService _otpService;
        private readonly UserManager<ApplicationUser> _userManager;

        public ForgotPasswordController(OtpService otpService, UserManager<ApplicationUser> userManager)
        {
            _otpService = otpService;
            _userManager = userManager;
        }

        [HttpPost("request-otp")]
        public IActionResult RequestOtp([FromBody] RequestOtpDTO request)
        {
            if (string.IsNullOrWhiteSpace(request.Email))
                return BadRequest("Email is required.");

            try
            {
                int otp = _otpService.GenerateAndSendOtp(request.Email); // OTP is now an int
                return Ok("OTP sent successfully."); // No need to return the OTP to the user
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("verify-otp")]
        public IActionResult VerifyOtp([FromBody] VerifyOtpRequestDTO request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || request.OtpCode == 0)
                return BadRequest("Email and OTP are required.");

            try
            {
                bool isValid = _otpService.VerifyOtp(request.Email, request.OtpCode); // Pass as int
                if (isValid)
                    return Ok("OTP verified successfully.");

                return BadRequest("Invalid OTP.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDTO request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null)
                return BadRequest("User not found.");

            var resetToken = await _userManager.GeneratePasswordResetTokenAsync(user);
            var resetResult = await _userManager.ResetPasswordAsync(user, resetToken, request.NewPassword);

            if (resetResult.Succeeded)
                return Ok("Password reset successfully.");

            return BadRequest(resetResult.Errors.Select(e => e.Description));
        }
    }
}
