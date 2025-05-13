using System.Net.Mail;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Data;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Configuration;
using ReactWithASP.Server.DTO;

namespace ReactWithASP.Server.Services
{
    public class OtpService : IOtpService
    {
        private readonly Dictionary<string, (string Otp, DateTime Expiry)> _otpStore = new();
        private readonly ReactWithASPDbContext _context;
        private readonly ILogger<OtpService> _logger;
        private readonly IConfiguration _configuration;

        private const int OtpExpiryMinutes = 5;

        public OtpService(
            ReactWithASPDbContext context,
            ILogger<OtpService> logger,
            IConfiguration configuration)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
            _configuration = configuration ?? throw new ArgumentNullException(nameof(configuration));
        }

        public async Task<int> GenerateAndSendOtp(string email)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
            if (user == null)
            {
                throw new Exception("User is not registered.");
            }

            int otp = new Random().Next(100000, 999999);

            var existingOtp = await _context.OtpDetails.FirstOrDefaultAsync(o => o.Email == email);
            if (existingOtp != null)
            {
                _context.OtpDetails.Remove(existingOtp);
            }

            var otpRecord = new OtpDetails
            {
                Email = email,
                OtpCode = otp,
                GeneratedAt = DateTime.UtcNow,
                IsVerified = false
            };

            _context.OtpDetails.Add(otpRecord);
            await _context.SaveChangesAsync();

            SendMail(email, otp, "Your BizMove OTP for Secure Access",
                $@"<p>Your OTP Code is <b>{otp}</b>. It is valid for {OtpExpiryMinutes} minutes.</p>");

            return otp;
        }

        public bool VerifyOtp(string email, int otp)
        {
            var otpRecord = _context.OtpDetails
                .FirstOrDefault(o => o.Email == email && o.OtpCode == otp && !o.IsVerified);

            if (otpRecord == null)
                throw new Exception("Invalid OTP or already used.");

            if (DateTime.UtcNow > otpRecord.GeneratedAt.AddMinutes(OtpExpiryMinutes))
            {
                _context.OtpDetails.Remove(otpRecord);
                _context.SaveChanges();
                throw new Exception("OTP has expired. Please request a new one.");
            }

            otpRecord.IsVerified = true;
            _context.SaveChanges();

            return true;
        }

        public async Task<OtpResponseDTO> ResendOtpForReRegistration(string email)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
            if (user == null)
            {
                return new OtpResponseDTO { Success = false, Message = "User not found." };
            }

            var existingOtp = await _context.OtpDetails.FirstOrDefaultAsync(o => o.Email == email);
            if (existingOtp != null && (DateTime.UtcNow - existingOtp.GeneratedAt).TotalMinutes < 1)
            {
                return new OtpResponseDTO { Success = false, Message = "You can request a new OTP after 1 minute." };
            }

            var newOtp = new Random().Next(100000, 999999);

            if (existingOtp != null)
            {
                existingOtp.OtpCode = newOtp;
                existingOtp.GeneratedAt = DateTime.UtcNow;
                existingOtp.IsVerified = false;
            }
            else
            {
                _context.OtpDetails.Add(new OtpDetails
                {
                    Email = email,
                    OtpCode = newOtp,
                    GeneratedAt = DateTime.UtcNow,
                    IsVerified = false
                });
            }

            await _context.SaveChangesAsync();

            SendMail(email, newOtp, "Your New OTP for Re-Registration",
                $@"<p>Your OTP is: <b>{newOtp}</b>. It will expire in 5 minutes.</p>");

            return new OtpResponseDTO { Success = true, Message = "A new OTP has been sent to your email." };
        }

        private void SendMail(string email, int otpCode, string subject, string messageBody)
        {
            var server = _configuration.GetValue<string>("EmailSettings:SmtpServer")!;
            var port = _configuration.GetValue<int>("EmailSettings:Port");
            var senderEmail = _configuration.GetValue<string>("EmailSettings:SenderEmail");
            var senderPassword = _configuration.GetValue<string>("EmailSettings:SenderPassword");
            var senderName = _configuration.GetValue<string>("EmailSettings:SenderName");

            MailMessage mailMessage = new()
            {
                From = new MailAddress(senderEmail, senderName),
                Subject = subject,
                IsBodyHtml = true,
                Body = $@"
                <html>
                <body>
                    <p>Dear User,</p>
                    {messageBody}
                    <p><b>For security reasons, please do not share this code with anyone.</b></p>
                    <p>Safe & Convenient Rides,<br><b>BizMove Team</b></p>
                </body>
                </html>"
            };
            mailMessage.To.Add(email);

            using var smtp = new SmtpClient(server, port)
            {
                EnableSsl = true,
                Credentials = new System.Net.NetworkCredential(senderEmail, senderPassword)
            };

            try
            {
                smtp.Send(mailMessage);
                _logger.LogInformation($"OTP email successfully sent to {email}");
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error sending OTP to {email}: {ex.Message}");
            }
        }
    }
}
