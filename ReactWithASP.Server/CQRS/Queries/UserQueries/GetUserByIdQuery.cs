using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using System.Threading.Tasks;

namespace ReactWithASP.Server.CQRS.Queries.UserQueries
{
    public class GetUserByIdQuery
    {
        private readonly UserManager<ApplicationUser> _userManager;

        public GetUserByIdQuery(UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
        }

        public async Task<UserResponseDTO> ExecuteAsync(string userId)
        {
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null)
            {
                return null;
            }

            return new UserResponseDTO
            {
                UserId = user.Id,
                Name = user.Name,
                Email = user.Email,
                MobileNumber = user.MobileNumber,
                Address = user.Address,
                NodalPoint = user.NodalPoint,
                //ShiftType = user.ShiftType,
                IsApproved = user.IsApproved,
                IsRejected = user.IsRejected
            };
        }
    }
}
