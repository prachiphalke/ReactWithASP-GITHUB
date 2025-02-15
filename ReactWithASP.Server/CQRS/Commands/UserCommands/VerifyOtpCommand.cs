using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System;
using System.Threading.Tasks;
using ReactWithASP.Server.Data;

namespace ReactWithASP.Server.CQRS.Commands.UserCommands
{
    public class VerifyOtpCommand
    {
        private readonly ReactWithASPDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ILogger<VerifyOtpCommand> _logger;

        public VerifyOtpCommand(ReactWithASPDbContext context, UserManager<ApplicationUser> userManager, ILogger<VerifyOtpCommand> logger)
        {
            _context = context;
            _userManager = userManager;
            _logger = logger;
        }

        public async Task<(bool Success, string Message)> ExecuteAsync(VerifyOtpRequestDTO request)
        {
            var otpDetails = await _context.OtpDetails.FirstOrDefaultAsync(o => o.Email == request.Email);
            if (otpDetails == null)
            {
                return (false, "OTP not found. Please request a new OTP.");
            }

            if (otpDetails.OtpCode != request.OtpCode)
            {
                return (false, "Invalid OTP entered.");
            }

            if (DateTime.Now > otpDetails.GeneratedAt.AddMinutes(5))
            {
                return (false, "OTP has expired. Please request a new OTP.");
            }

            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null)
            {
                return (false, "User not found.");
            }

            otpDetails.IsVerified = true;
            _context.OtpDetails.Update(otpDetails);
            await _context.SaveChangesAsync();

            return (true, "OTP verified successfully. Please wait for admin approval.");
        }
    }
}
