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
            var otpDetails = await _context.OtpDetails
    .Where(o => o.Email == request.Email && !o.IsVerified)
    .OrderByDescending(o => o.GeneratedAt)
    .FirstOrDefaultAsync();

            if (otpDetails == null)
            {
                _logger.LogError($"OTP not found for email: {request.Email}");
                return (false, "OTP not found. Please request a new OTP.");
            }

            _logger.LogInformation($"Stored OTP for {request.Email}: {otpDetails.OtpCode}");
            _logger.LogInformation($"Entered OTP: {request.OtpCode}");

            if (otpDetails.OtpCode != request.OtpCode)
            {
                _logger.LogError($"Invalid OTP entered for email: {request.Email}");
                return (false, "Invalid OTP entered.");
            }

            if (DateTime.Now > otpDetails.GeneratedAt.AddMinutes(5))
            {
                _logger.LogError($"OTP expired for email: {request.Email}");
                return (false, "OTP has expired. Please request a new OTP.");
            }

            otpDetails.IsVerified = true;
            _context.OtpDetails.Update(otpDetails);
            await _context.SaveChangesAsync();

            if (!TempDataStorage.TempRegistrationData.TryGetValue(request.Email, out var registrationData))
            {
                _logger.LogError($"Temp registration data not found for email: {request.Email}");
                return (false, "Registration data not found. Please register again.");
            }
            _logger.LogInformation($"Found temp registration data for {request.Email}");


            var defaultShiftId = _context.Shifts.FirstOrDefault()?.Id ?? throw new Exception("No valid shifts available");

            var user = new ApplicationUser
            {
                UserName = registrationData.Email,
                Email = registrationData.Email,
                Name = registrationData.Name,
                MobileNumber = registrationData.MobileNumber,
                Address = registrationData.Address,
                NodalPoint = registrationData.NodalPoint,
                CustomNodalPoint = registrationData.NodalPoint == "Other" ? registrationData.CustomNodalPoint : null,
                IsApproved = false,
                IsRejected = false,
                ShiftId = defaultShiftId

            };

            var result = await _userManager.CreateAsync(user, registrationData.Password);
            if (!result.Succeeded)
            {
                _logger.LogError($"User creation failed for {registrationData.Email}: {string.Join(", ", result.Errors.Select(e => e.Description))}");

                otpDetails.IsVerified = false;
                _context.OtpDetails.Update(otpDetails);
                await _context.SaveChangesAsync(); // Save rollback

                return (false, $"Registration failed: {string.Join(", ", result.Errors.Select(e => e.Description))}");
            }

            TempDataStorage.TempRegistrationData.Remove(request.Email);

            _logger.LogInformation($"OTP verified and user created: {user.Email}");
            _logger.LogInformation($"User status updated: IsApproved = {user.IsApproved}");

            return (true, "Registration successful. Please wait for admin approval.");
        }

    }
}
