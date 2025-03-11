using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ReactWithASP.Server.CQRS.Queries.UserQueries
{
    public class GetAllUsersQuery
    {
        private readonly UserManager<ApplicationUser> _userManager;

        public GetAllUsersQuery(UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
        }

        public async Task<List<UserResponseDTO>> ExecuteAsync()
        {
            var users = _userManager.Users.ToList();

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
