using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System;
using System.Linq;
//using System.Net;
//using System.Net.Mail;
using System.Threading.Tasks;
using ReactWithASP.Server.Data;
using System.Collections.Generic;
using MimeKit;
using MailKit.Net.Smtp;
using MailKit.Security;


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

            // Store registration data in TempDataStorage
            TempDataStorage.TempRegistrationData[model.Email] = model;
            _logger.LogInformation($"Registration data stored in TempDataStorage for {model.Email}");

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
                var message = new MimeMessage();
                message.From.Add(new MailboxAddress("BizMove", "srv_bizmoveeversana@eversana.com"));
                message.To.Add(MailboxAddress.Parse(model.Email));
                message.Subject = "Your BizMove OTP for Secure Access";

                var bodyBuilder = new BodyBuilder
                {
                    HtmlBody = $@"
        <html>
        <body>
            <p>Dear User,</p>
            <p>Your One-Time Password (OTP) for BizMove Registration is <b>{otpCode}</b>. This code is valid for 5 minutes.</p>
            <p><b>For security reasons, please do not share this code with anyone.</b></p>
            <p>Safe & Convenient Rides,<br><b>BizMove Team</b></p>
        </body>
        </html>"
                };
                message.Body = bodyBuilder.ToMessageBody();

                using (var client = new MailKit.Net.Smtp.SmtpClient())
                {
                    await client.ConnectAsync("smtp.office365.com", 25, SecureSocketOptions.StartTls);
                    await client.AuthenticateAsync("srv_bizmoveeversana@eversana.com", "M%$@NVw0L94A870MgNpZ");
                    await client.SendAsync(message);
                    await client.DisconnectAsync(true);
                }

                _logger.LogInformation($"OTP email successfully sent to {model.Email}");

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
