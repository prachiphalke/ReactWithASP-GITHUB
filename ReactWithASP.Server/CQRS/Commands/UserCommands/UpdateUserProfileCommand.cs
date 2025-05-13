using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using System.Net.Mail;
using ReactWithASP.Server.Data;

namespace ReactWithASP.Server.CQRS.Commands.UserCommands
{
    public class UpdateUserProfileCommand(
        UserManager<ApplicationUser> userManager,
        ILogger<UpdateUserProfileCommand> logger,
        IConfiguration configuration)
    {
        public async Task<(bool Success, string Message)> ExecuteAsync(ProfileUpdateDTO request)
        {
            logger.LogInformation($"Attempting to update profile for user ID: {request.Id}");

            var user = await userManager.FindByIdAsync(request.Id);
            if (user == null)
            {
                logger.LogWarning($"User not found with ID: {request.Id}");
                return (false, "User not found.");
            }

            user.Name = request.Name;
            user.MobileNumber = request.MobileNumber;
            user.Address = request.Address;
            user.NodalPoint = request.NodalPoint;
            user.IsApproved = false;
            user.IsRejected = false;

            var result = await userManager.UpdateAsync(user);
            if (!result.Succeeded)
            {
                logger.LogError($"Error updating user profile for {request.Id}");
                return (false, "Error updating profile.");
            }

            logger.LogInformation($"Profile updated for user {request.Id}, sending confirmation email...");
            SendMail(user.Email);

            return (true, "Profile updated successfully. Approval status has been reset.");
        }

        void SendMail(string email)
        {
            var server = configuration.GetValue<string>("EmailSettings:SmtpServer")!;
            var port = configuration.GetValue<int>("EmailSettings:Port");
            var senderEmail = configuration.GetValue<string>("EmailSettings:SenderEmail");
            var senderPassword = configuration.GetValue<string>("EmailSettings:SenderPassword");
            var senderName = configuration.GetValue<string>("EmailSettings:SenderName");

            MailMessage mailMessage = new MailMessage
            {
                From = new MailAddress(senderEmail, senderName),
                Subject = "BizMove Profile Update Confirmation",
                Body = $@"
        <html>
        <body>
            <p>Dear User,</p>
            <p>This is to confirm that your profile on <b>BizMove</b> has been successfully updated.</p>
            <p>Your changes have been recorded, and your registration is currently pending admin approval.</p>
            <p>Thank you for keeping your information up to date.</p>
            <p>Safe & Convenient Rides,<br><b>BizMove Team</b></p>
        </body>
        </html>",
                IsBodyHtml = true
            };
            mailMessage.To.Add(email);

            using var smtp = new SmtpClient(server, port)
            {
                EnableSsl = true,
                Credentials = new System.Net.NetworkCredential(senderEmail, senderPassword) // <-- REQUIRED
            };

            try
            {
                smtp.Send(mailMessage);
                logger.LogInformation($"Confirmation email sent to {email}");
            }
            catch (Exception ex)
            {
                logger.LogError($"Error sending profile update email to {email}: {ex.Message}");
            }
        }

    }
}