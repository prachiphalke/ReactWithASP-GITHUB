using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using System.Threading.Tasks;
using ReactWithASP.Server.Services;
using System;
using Microsoft.AspNetCore.Identity.UI.Services;

namespace ReactWithASP.Server.CQRS.Commands.UserCommands
{
    public class UpdateUserProfileCommand
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly Services.IEmailSender _emailSender;

        public UpdateUserProfileCommand(UserManager<ApplicationUser> userManager, Services.IEmailSender emailSender)
        {
            _userManager = userManager;
            _emailSender = emailSender;
        }

        public async Task<(bool Success, string Message)> ExecuteAsync(ProfileUpdateDTO request)
        {
            var user = await _userManager.FindByIdAsync(request.Id);
            if (user == null)
            {
                return (false, "User not found.");
            }

            user.Name = request.Name;
            user.MobileNumber = request.MobileNumber;
            user.Address = request.Address;
            user.NodalPoint = request.NodalPoint;
            user.IsApproved = false;
            user.IsRejected = false;

            var result = await _userManager.UpdateAsync(user);
            if (!result.Succeeded)
            {
                return (false, "Error updating profile.");
            }

            try
            {
                string subject = "BizMove Profile Update Confirmation";
                string body = $@"
               <html>
                <body>
                    <p>Dear User,</p>
                    <p>This is to confirm that your profile on <b>BizMove</b> has been successfully updated.</p>
                    <p>Your changes have been recorded, and your registration is currently pending admin approval.</p>
                    <p>Thank you for keeping your information up to date.</p>
                    <p>Safe & Convenient Rides,<br><b>BizMove Team</b></p>
                </body>
                </html>";

                await _emailSender.SendEmailAsync(request.Email, subject, body);
            }
            catch (Exception ex)
            {
                Console.WriteLine("Email send error: " + ex.Message);
                // Optional logging
            }

            return (true, "Profile updated successfully. Approval status has been reset.");
        }

    }
}
