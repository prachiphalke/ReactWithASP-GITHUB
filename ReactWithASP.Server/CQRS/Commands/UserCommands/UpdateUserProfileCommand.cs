using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using System.Threading.Tasks;


namespace ReactWithASP.Server.CQRS.Commands.UserCommands
{
    public class UpdateUserProfileCommand
    {
        private readonly UserManager<ApplicationUser> _userManager;

        public UpdateUserProfileCommand(UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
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

            return (true, "Profile updated successfully. Approval status has been reset.");
        }
    }
}
