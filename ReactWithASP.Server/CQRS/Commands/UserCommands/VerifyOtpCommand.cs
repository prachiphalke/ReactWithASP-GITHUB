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

            // Retrieve temporary registration data
            if (!TempDataStorage.TempRegistrationData.TryGetValue(request.Email, out var registrationData))
            {
                _logger.LogError($"Registration data not found for email: {request.Email}");
                return (false, "Registration data not found. Please register again.");
            }

            // Check if ShiftId exists in the Shifts table
            var shiftExists = await _context.Shifts.AnyAsync(s => s.Id == registrationData.ShiftId);
            if (!shiftExists)
            {
                _logger.LogError($"ShiftId {registrationData.ShiftId} not found in the Shifts table.");
                return (false, "Invalid ShiftId. Please register again.");
            }

            // Create new user after OTP verification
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
                ShiftType = registrationData.ShiftType,
                ShiftId = registrationData.ShiftId // Ensure ShiftId is assigned
            };

            var result = await _userManager.CreateAsync(user, registrationData.Password);
            if (!result.Succeeded)
            {
                foreach (var error in result.Errors)
                {
                    _logger.LogError($"User creation failed for {registrationData.Email}: {error.Description}");
                }
                return (false, $"Registration failed: {string.Join(", ", result.Errors.Select(e => e.Description))}");
            }

            // Update OTP details
            otpDetails.IsVerified = true;
            _context.OtpDetails.Update(otpDetails);

            // Remove temporary registration data
            TempDataStorage.TempRegistrationData.Remove(request.Email);

            await _context.SaveChangesAsync();

            _logger.LogInformation($"OTP verified for user: {user.Email}");
            _logger.LogInformation($"User status updated: IsApproved = {user.IsApproved}");

            return (true, "Registration successful. Please wait for admin approval.");
        }
    }
}
