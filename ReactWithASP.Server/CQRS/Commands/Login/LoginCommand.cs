using MediatR;
using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.DTO;
using Microsoft.EntityFrameworkCore;
using ReactWithASP.Server.Data;
namespace ReactWithASP.Server.CQRS.Commands.Login.Admin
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
            private readonly ReactWithASPDbContext _dbContext;
            public Handler(UserManager<ApplicationUser> userManager, SignInManager<ApplicationUser> signInManager, ReactWithASPDbContext dbContext)
            {
                _userManager = userManager;
                _signInManager = signInManager;
                _dbContext = dbContext;
            }
            public async Task<LoginResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
            {
                // Check if the role is "Admin"
                if (request.Role.Equals("Admin", StringComparison.OrdinalIgnoreCase))
                {
                    // Fetch admin from the Admins table
                    var admin = await _dbContext.Admins.FirstOrDefaultAsync(a => a.Email == request.Email);
                    if (admin == null)
                    {
                        Console.WriteLine("Admin not found.");
                        return null;
                    }

                    // Verify the password
                    var passwordHasher = new PasswordHasher<ReactWithASP.Server.Models.Admin>(); // Use the Admin class here
                    
                    var passwordResult = passwordHasher.VerifyHashedPassword(null, admin.PasswordHash, request.Password);
                    if (passwordResult != PasswordVerificationResult.Success)
                    {
                        Console.WriteLine("Invalid password.");
                        return null; // Invalid password
                    }
                    // Check if the admin is approved
                    if (!admin.IsApproved)
                    {
                        Console.WriteLine("Admin is not approved.");
                        return new LoginResponse
                        {
                            IsRejected = false,
                            Message = "Your registration is pending approval."
                        };
                    }

                    // ✅ Successful login response for admin
                    Console.WriteLine("Admin login successful.");
                    return new LoginResponse
                    {
                        UserId = admin.Id.ToString(),
                        UserName = "Admin", // You can add a Name field to the Admin table if needed
                        Email = admin.Email,
                        IsAdmin = true,
                        IsRejected = false
                    };
                }
                else
                {
                    // Handle user login (from AspNetUsers table)

                    var user = await _userManager.FindByEmailAsync(request.Email);
                    if (user == null)
                    {
                        Console.WriteLine("User not found.");
                        return null; // User does not exist
                    }

                    // ✅ If user is rejected, allow re-registration

                    if (user.IsRejected)
                    {
                        Console.WriteLine("User is rejected.");
                        return new LoginResponse
                        {
                            IsRejected = true,
                            Message = "Your registration was rejected. Please re-register with updated information."
                        };
                    }

                    // ✅ If user is not yet approved, prevent login but don't throw an exception
                    if (!user.IsApproved)
                    {
                        Console.WriteLine("User is not approved.");
                        return new LoginResponse
                        {
                            IsRejected = false, // Not rejected, just pending
                            Message = "Your registration is pending approval."
                        };
                    }

                    // ✅ Check if password is correct
                    var passwordResult = await _signInManager.CheckPasswordSignInAsync(user, request.Password, false);
                    if (!passwordResult.Succeeded)
                    {
                        Console.WriteLine("Invalid password.");
                        return null; // Invalid password
                    }

                    // ✅ Check if user role matches
                    var userRoles = await _userManager.GetRolesAsync(user);
                    var isAdmin = userRoles.Contains("Admin");

                    if ((request.Role.Equals("Admin", System.StringComparison.OrdinalIgnoreCase) && !isAdmin) ||
                        (request.Role.Equals("User", System.StringComparison.OrdinalIgnoreCase) && isAdmin))
                    {
                        Console.WriteLine("Role mismatch.");
                        return null; // Role mismatch
                    }

                    // ✅ Successful login response for user
                    Console.WriteLine("User login successful.");
                    return new LoginResponse
                    {
                        UserId = user.Id,
                        UserName = user.Name,
                        Email = user.Email,
                        IsAdmin = isAdmin,
                        IsRejected = false
                    };
                }
            }
        }

    }
}