using MediatR;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.DTO;


namespace ReactWithASP.Server.CQRS.Commands.Login
{
    public class LoginCommand : IRequest<LoginResponse>
    {
        public string Email { get; set; }
        public string Password { get; set; }
        public string Role { get; set; }

        public LoginCommand(string email, string password, string role)
        {
            Email = email;
            Password = password;
            Role = role;
        }


        public class Handler : IRequestHandler<LoginCommand, LoginResponse>
        {
            private readonly UserManager<ApplicationUser> _userManager;
            private readonly SignInManager<ApplicationUser> _signInManager;

            public Handler(UserManager<ApplicationUser> userManager, SignInManager<ApplicationUser> signInManager)
            {
                _userManager = userManager;
                _signInManager = signInManager;
            }

            public async Task<LoginResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
            {
                var user = await _userManager.FindByEmailAsync(request.Email);
                if (user == null)
                {
                    return null;
                }

                if (!user.IsApproved)
                {
                    return new LoginResponse
                    {
                        IsRejected = true,
                        Message = "Your registration was rejected."
                    };
                }


                var passwordResult = await _signInManager.CheckPasswordSignInAsync(user, request.Password, false);
                if (!passwordResult.Succeeded)
                    return null; 

                var userRoles = await _userManager.GetRolesAsync(user);
                var isAdmin = userRoles.Contains("Admin");

                if ((request.Role.Equals("Admin", System.StringComparison.OrdinalIgnoreCase) && !isAdmin) ||
                    (request.Role.Equals("User", System.StringComparison.OrdinalIgnoreCase) && isAdmin))
                {
                    return null; 
                }

                string shiftType = user.ShiftType == ShiftType.Support_Rotational_Shifts ? "IT" : "Normal";

                return new LoginResponse
                {
                    UserId = user.Id,
                    UserName = user.Name,
                    Email = user.Email,
                    IsAdmin = isAdmin,
                   
                    ShiftType = shiftType,

                    IsRejected = false
                };
            }
        }
    }
}
