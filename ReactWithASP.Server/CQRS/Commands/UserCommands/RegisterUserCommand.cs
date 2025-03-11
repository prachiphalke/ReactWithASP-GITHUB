using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;
using ReactWithASP.Server.Data;

namespace ReactWithASP.Server.CQRS.Commands.UserCommands
{
    public class RegisterUserCommand
    {
        private readonly ReactWithASPDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ILogger<RegisterUserCommand> _logger;

        public RegisterUserCommand(ReactWithASPDbContext context, UserManager<ApplicationUser> userManager, ILogger<RegisterUserCommand> logger)
        {
            _context = context;
            _userManager = userManager;
            _logger = logger;
        }

        public async Task<(bool Success, string Message)> ExecuteAsync(UserRegistrationDTO model)
        {
            _logger.LogInformation($"Starting registration for user: {model.Email}");

            // Validate shift type
            if (!Enum.IsDefined(typeof(ShiftType), model.ShiftType))
            {
                _logger.LogError($"Invalid shift type provided: {model.ShiftType}");
                return (false, "Invalid shift type provided.");
            }

            // Check if shift exists
            var shift = await _context.Shifts.FirstOrDefaultAsync(s => s.ShiftType == model.ShiftType.ToString());
            if (shift == null)
            {
                _logger.LogError($"Shift not found for type: {model.ShiftType}");
                return (false, "Shift not found.");
            }

            model.ShiftId = shift.Id;

            // Check if email is already registered
          
            var existingUser = await _userManager.FindByEmailAsync(model.Email);
            if (existingUser != null)
            {
                var existingOtp = await _context.OtpDetails
                    .FirstOrDefaultAsync(o => o.Email == model.Email && !o.IsVerified);

                if (existingOtp != null)
                {
                    _logger.LogWarning($"User {model.Email} already registered but OTP not verified.");
                    return (false, "You have already registered. Please verify your OTP.");
                }

                _logger.LogError($"Email already verified and registered: {model.Email}");
                return (false, "Email is already registered.");
            }



            TempDataStorage.TempRegistrationData[model.Email] = model;

           
            var otpCode = new Random().Next(100000, 999999);
            _context.OtpDetails.Add(new OtpDetails
            {
                Email = model.Email,
                OtpCode = otpCode,
                GeneratedAt = DateTime.Now,
                IsVerified = false
            });
            await _context.SaveChangesAsync();
            _logger.LogInformation($"OTP generated for {model.Email}: {otpCode}");
             
            try
            {
                var smtpClient = new SmtpClient("smtp.gmail.com")
                {
                    Port = 587,
                    Credentials = new NetworkCredential("prachi.intern092024@gmail.com", "kwrm uybt lgjo eusb"), 
                    EnableSsl = true
                };

                var mailMessage = new MailMessage
                {
                    From = new MailAddress("prachi.intern092024@gmail.com"),
                    Subject = "Your OTP Code",
                    Body = $"Your OTP code is {otpCode}. It is valid for 5 minutes.",
                    IsBodyHtml = true
                };
                mailMessage.To.Add(model.Email);

                smtpClient.Send(mailMessage);
                _logger.LogInformation($"OTP email successfully sent to {model.Email}");
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error sending OTP to {model.Email}: {ex.Message}");
                return (false, $"Error sending OTP: {ex.Message}");
            }

            return (true, "OTP sent to your email. Please verify to complete registration.");
        }
    }
}
