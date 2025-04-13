using System.Net.Mail;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Data;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;

namespace ReactWithASP.Server.Services
{
    public class OtpService : IOtpService
    {
        private readonly Dictionary<string, (string Otp, DateTime Expiry)> _otpStore = new();
        private readonly ReactWithASPDbContext _context;
        private const int OtpExpiryMinutes = 5;
        private readonly IEmailSender _emailSender;
        private readonly EmailSettings _emailSettings;

        public OtpService(ReactWithASPDbContext context, IEmailSender emailSender, IOptions<EmailSettings> emailSettings)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
            _emailSender = emailSender;
            _emailSettings = emailSettings.Value;
           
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

            bool emailSent = await Task.Run(() => SendEmail(email, otp.ToString()));  // ✅ Wrap non-async SendEmail in Task.Run
            if (!emailSent)
            {
                throw new Exception("Failed to send OTP.");
            }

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

        private bool SendEmail(string to, string otp)
        {
            try
            {
                using var mail = new MailMessage();
                mail.From = new MailAddress(_emailSettings.SenderEmail);
                mail.To.Add(to);
                mail.Subject = "Your BizMove OTP for Secure Access";
                mail.Body = $"Your OTP Code is {otp}. It is valid for {OtpExpiryMinutes} minutes.";
                mail.IsBodyHtml = true;

                using var smtp = new SmtpClient(_emailSettings.SmtpServer)
                {
                    Port = _emailSettings.SmtpPort,
                    Credentials = new System.Net.NetworkCredential(_emailSettings.SenderEmail, _emailSettings.SenderPassword),
                    EnableSsl = true
                };

                smtp.Send(mail);
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error sending email: {ex.Message}");
                return false;
            }
        }


        public async Task<OtpResponseDTO> ResendOtpForReRegistration(string email)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
            if (user == null)
            {
                return new OtpResponseDTO { Success = false, Message = "User not found." };
            }

            // Check if the user requested OTP too recently (e.g., within last 1 minute)
            var existingOtp = await _context.OtpDetails.FirstOrDefaultAsync(o => o.Email == email);
            if (existingOtp != null && (DateTime.UtcNow - existingOtp.GeneratedAt).TotalMinutes < 1)
            {
                return new OtpResponseDTO { Success = false, Message = "You can request a new OTP after 1 minute." };
            }

            var newOtp = new Random().Next(100000, 999999);  // Generates an int instead of string

            if (existingOtp != null)
            {
                existingOtp.OtpCode = newOtp;  // No conversion issue
            }

            else
            {
                _context.OtpDetails.Add(new OtpDetails
                {
                    Email = email,
                    OtpCode = newOtp,
                    GeneratedAt = DateTime.UtcNow
                });
            }

            await _context.SaveChangesAsync();

            // Send OTP via email
            await _emailSender.SendEmailAsync(email, "Your New OTP for Re-Registration",
                $"Your OTP is: {newOtp}. It will expire in 5 minutes.");

            return new OtpResponseDTO { Success = true, Message = "A new OTP has been sent to your email." };
        }


    }
}
