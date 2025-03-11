using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ReactWithASP.Server.CQRS.Queries.UserQueries
{
    public class GetUsersByApprovalStatusQuery
    {
        private readonly UserManager<ApplicationUser> _userManager;

        public GetUsersByApprovalStatusQuery(UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
        }

        public async Task<List<UserResponseDTO>> ExecuteAsync(bool isApproved)
        {
            var users = _userManager.Users.Where(user => user.IsApproved == isApproved).ToList();

            return users.Select(user => new UserResponseDTO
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
            }).ToList();
        }
    }
}
