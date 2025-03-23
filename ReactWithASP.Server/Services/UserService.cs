using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using ReactWithASP.Server.Repositories.Interfaces;
using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.Services
{
    public class UserService : IUserService
    {
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IUserRepository _userRepository;

        public UserService(IHttpContextAccessor httpContextAccessor, IUserRepository userRepository)
        {
            _httpContextAccessor = httpContextAccessor;
            _userRepository = userRepository;
        }

        public async Task<string> GetUserId()
        {
            var email = _httpContextAccessor.HttpContext?.Session.GetString("UserEmail");

            if (string.IsNullOrEmpty(email))
                throw new UnauthorizedAccessException("User email not found in session.");

            var user = await _userRepository.GetByEmail(email);

            if (user == null)
                throw new UnauthorizedAccessException("User not found.");

            return user.Id;  // ✅ Correct, returns string
        }


    }
}
