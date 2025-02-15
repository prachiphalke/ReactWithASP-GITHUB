using System.Net.Mail;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;

namespace ReactWithASP.Server.Services
{
    public class OtpService
    {
        private readonly Dictionary<string, (string Otp, DateTime Expiry)> _otpStore = new();
        private const int OtpExpiryMinutes = 5;

        public string GenerateAndSendOtp(string email)
        {
            // Generate OTP
            string otp = new Random().Next(100000, 999999).ToString();
            DateTime expiry = DateTime.UtcNow.AddMinutes(OtpExpiryMinutes);

            // Store OTP in memory
            _otpStore[email] = (otp, expiry);

            // Send OTP via email
            if (!SendEmail(email, otp))
                throw new Exception("Failed to send OTP");

            return otp;
        }

        public bool VerifyOtp(string email, string otp)
        {
            if (!_otpStore.ContainsKey(email))
                throw new Exception("Email not found");

            var (storedOtp, expiry) = _otpStore[email];

            if (DateTime.UtcNow > expiry)
            {
                _otpStore.Remove(email); // Remove expired OTP
                throw new Exception("OTP has expired");
            }

            if (storedOtp != otp)
                throw new Exception("Invalid OTP");

            _otpStore.Remove(email); // Remove valid OTP after use
            return true;
        }

        private bool SendEmail(string to, string otp)
        {
            try
            {
                using var mail = new MailMessage();
                mail.From = new MailAddress("prachi.intern092024@gmail.com");
                mail.To.Add(to);
                mail.Subject = "Your OTP Code";
                mail.Body = $"Your OTP Code is {otp}. It is valid for {OtpExpiryMinutes} minutes.";
                mail.IsBodyHtml = true;

                using var smtp = new SmtpClient("your-smtp-server")
                {
                    Port = 587,
                    Credentials = new System.Net.NetworkCredential("prachi.intern092024@gmail.com", "kwrm uybt lgjo eusb"),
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
    }
}
