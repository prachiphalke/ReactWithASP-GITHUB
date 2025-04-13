using ReactWithASP.Server.CQRS.Commands;
using ReactWithASP.Server.CQRS.Queries;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repository.Implementation;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using ReactWithASP.Server.Services;
using Microsoft.AspNetCore.Identity.UI.Services;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.CQRS.Queries.UserQueries;
using ReactWithASP.Server.CQRS.Commands.UserCommands;
using Microsoft.EntityFrameworkCore;
using ReactWithASP.Server.Data;

namespace ReactWithASP.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        private readonly ILogger<UsersController> _logger;
        private readonly IUserRepository _userRepository;
        private readonly GetUserByIdQuery _getUserByIdQuery;
        private readonly GetAllUsersQuery _getAllUsersQuery;
        private readonly GetUsersByApprovalStatusQuery _getUsersByApprovalStatusQuery;
        private readonly RegisterUserCommand _registerUserCommand;
        private readonly VerifyOtpCommand _verifyOtpCommand;
        private readonly UpdateUserProfileCommand _updateUserProfileCommand;
        private readonly IOtpService _otpService;
        private readonly ReactWithASPDbContext _context;
        private readonly IUserService _userService;
        private readonly ReactWithASP.Server.Services.IEmailSender _emailSender;

        public UsersController(
            IUserRepository userRepository,
            GetUserByIdQuery getUserByIdQuery,
            GetAllUsersQuery getAllUsersQuery,
            GetUsersByApprovalStatusQuery getUsersByApprovalStatusQuery,
            RegisterUserCommand registerUserCommand,
            VerifyOtpCommand verifyOtpCommand,
            UpdateUserProfileCommand updateUserProfileCommand,
            IOtpService otpService,
            ReactWithASPDbContext context,
            ILogger<UsersController> logger,
            IUserService userService,
            ReactWithASP.Server.Services.IEmailSender emailSender)
        {
            _userRepository = userRepository;
            _getUserByIdQuery = getUserByIdQuery;
            _getAllUsersQuery = getAllUsersQuery;
            _getUsersByApprovalStatusQuery = getUsersByApprovalStatusQuery;
            _registerUserCommand = registerUserCommand;
            _verifyOtpCommand = verifyOtpCommand;
            _updateUserProfileCommand = updateUserProfileCommand;
            _otpService = otpService ?? throw new ArgumentNullException(nameof(otpService));
            _logger = logger;
            _context = context;
            _userService = userService;
            _emailSender = emailSender;
        }

        [HttpGet]
        public async Task<IActionResult> GetUsersStatus()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userStatus = await _getUserByIdQuery.ExecuteAsync(userId);

            if (userStatus == null)
            {
                _logger.LogError($"User not found for UserId {userId}");
                return NotFound(new { Message = "User not found." });
            }

            var userResponse = new UserResponseDTO
            {
                UserId = userStatus.UserId,
                Name = userStatus.Name,
                Email = userStatus.Email,
                MobileNumber = userStatus.MobileNumber,
                Address = userStatus.Address,
                NodalPoint = userStatus.NodalPoint,
                IsApproved = userStatus.IsApproved,
                IsRejected = userStatus.IsRejected,
            
            };

            return Ok(new { Success = true, Data = userResponse });
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] UserRegistrationDTO model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new { Success = false, Error = "Invalid input." });
            }

            _logger.LogInformation($"Received registration request for {model.Email}.");

            var existingUser = await _userRepository.GetByEmail(model.Email);
            if (existingUser != null)
            {
                if (existingUser.IsApproved)
                {
                    return BadRequest(new { Success = false, Message = "User is already registered and approved." });
                }
                else if (existingUser.IsRejected)
                {
                    return BadRequest(new { Success = false, Message = "User registration was rejected. Please contact admin." });
                }
                else
                {
                    return BadRequest(new { Success = false, Message = "User is already registered but not yet approved." });
                }
            }

            var result = await _registerUserCommand.ExecuteAsync(model);
            if (!result.Success)
            {
                return StatusCode(500, new { Success = false, Message = result.Message });
            }

            return Ok(new { Success = true, Message = "OTP sent to your email." });
        }



        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp([FromBody] VerifyOtpRequestDTO request)
        {
            _logger.LogInformation($"Received OTP verification request for {request.Email}");

            var result = await _verifyOtpCommand.ExecuteAsync(request);
            if (!result.Success)
            {
                _logger.LogWarning($"OTP verification failed for {request.Email}: {result.Message}");
                return BadRequest(new { Success = false, Message = result.Message });
            }

            _logger.LogInformation($"OTP verification successful for {request.Email}");
            return Ok(new { Success = true, Message = result.Message });
        }



        [HttpPut("edit-profile")]
        public async Task<IActionResult> EditProfile([FromBody] ProfileUpdateDTO request)
        {
            var result = await _updateUserProfileCommand.ExecuteAsync(request);
            if (!result.Success)
            {
                return StatusCode(500, "Error updating profile.");
            }


            //var emailSender = new EmailSender();
            //await emailSender.SendEmailAsync(request.Email, "Profile Updated Successfully", "Your profile has been updated successfully! Your approval is pending.");

            await _emailSender.SendEmailAsync(request.Email, "Profile Updated Successfully", "Your profile has been updated successfully! Your approval is pending.");

            return Ok(new { Success = true, Message = "Profile updated successfully." });
        }



        [HttpGet("{userId}")]
        public async Task<IActionResult> GetUserById(string userId)
        {
            var user = await _getUserByIdQuery.ExecuteAsync(userId);
            if (user == null)
            {
                return NotFound(new { Success = false, Message = "User not found." });
            }

            return Ok(new { Success = true, Data = user });
        }



        [HttpPost("re-register")]
        public async Task<IActionResult> ReRegisterUser([FromBody] ReRegisterUserDto request)
        {
            // Validate the request
            if (request == null || string.IsNullOrEmpty(request.Email))
            {
                return BadRequest("Invalid request data.");
            }

            // Verify the OTP first
            if (string.IsNullOrEmpty(request.OtpCode))
            {
                return BadRequest("OTP code is required.");
            }

            // Parse the OTP to integer
            if (!int.TryParse(request.OtpCode, out int otpCode))
            {
                return BadRequest("Invalid OTP format.");
            }

            // Verify OTP
            bool isOtpValid = _otpService.VerifyOtp(request.Email, otpCode);
            if (!isOtpValid)
            {
                return BadRequest("Invalid OTP or OTP expired. Please request a new OTP.");
            }

            // Fetch the user by email
            var user = await _userRepository.GetByEmail(request.Email);
            if (user == null)
            {
                return BadRequest("User not found.");
            }

            // Ensure the user has been rejected (to allow re-registration)
            if (!user.IsRejected)
            {
                return BadRequest("Your registration is still pending approval. Please wait for admin action.");
            }

            // Validate all necessary fields
            if (string.IsNullOrEmpty(request.Name) ||
                string.IsNullOrEmpty(request.MobileNumber) ||
                string.IsNullOrEmpty(request.Address) ||
                string.IsNullOrEmpty(request.NodalPoint))
            {
                return BadRequest("All fields are required.");
            }

            // Update user details
            user.Name = request.Name;
            user.MobileNumber = request.MobileNumber;
            user.Address = request.Address;
            user.NodalPoint = request.NodalPoint;
            user.CustomNodalPoint = request.CustomNodalPoint;

            // Handle password reset (optional)
            if (!string.IsNullOrEmpty(request.Password))
            {
                // Use PasswordHasher to hash the new password
                var passwordHasher = new PasswordHasher<ApplicationUser>();
                user.PasswordHash = passwordHasher.HashPassword(user, request.Password);
            }

            user.IsApproved = false;
            user.IsRejected = false;

            try
            {
                // Update the user in the database
                await _userRepository.UpdateUser(user);
                return Ok("User re-registered successfully! Your application is pending approval.");
            }
            catch (Exception ex)
            {
                return BadRequest($"An error occurred: {ex.Message}");
            }
        }



        [HttpPost("send-otp-re-registration")]
        public async Task<IActionResult> SendOtpForReRegistration([FromBody] ReRegisterUserDto request)
        {
            if (request == null || string.IsNullOrWhiteSpace(request.Email))
                return BadRequest("Invalid request. Email is required.");

            var user = await _userRepository.GetByEmail(request.Email);

            if (user == null)
                return BadRequest("User not found.");

            if (user.IsApproved)
                return BadRequest("User is already approved and cannot be re-registered.");

            int otp = await _otpService.GenerateAndSendOtp(request.Email);  // ✅ Fix the async call

            await _otpService.GenerateAndSendOtp(request.Email);

            return Ok("OTP sent successfully for re-registration.");
        }




        [HttpPost("verify-otp-re-registration")]
        public async Task<IActionResult> VerifyOtpForReRegistration([FromBody] VerifyOtpRequestDTO request)
        {
            if (!_otpService.VerifyOtp(request.Email, request.OtpCode))
                return BadRequest("Invalid OTP or OTP expired.");

            var user = await _userRepository.GetByEmail(request.Email);

            if (user == null)
                return BadRequest("User not found.");

            await _userRepository.UpdateUser(user);

            return Ok(new { message = "OTP verified successfully. You can now re-register." });

        }


        [HttpPost("resend-otp-re-registration")]
        public async Task<IActionResult> ResendOtpReRegistration([FromBody] ResendOtpRequestDTO request)
        {
            if (string.IsNullOrEmpty(request.Email))
            {
                return BadRequest("Email is required.");
            }

            var result = await _otpService.ResendOtpForReRegistration(request.Email);

            if (!result.Success)
            {
                return BadRequest(result.Message);
            }

            return Ok(result.Message);
        }

        [HttpGet("get-registration-details/{email}")]
        public async Task<IActionResult> GetRegistrationDetails(string email)
        {
            var user = await _userRepository.GetByEmail(email); // Use repository instead of userManager

            if (user == null)
            {
                return NotFound(new { message = "User not found." });
            }

            if (user.IsApproved)
            {
                return BadRequest(new { message = "User is already approved. Cannot re-register." });
            }

            var response = new
            {
                Name = user.Name,
                Email = user.Email,
                MobileNumber = user.MobileNumber,
                Address = user.Address,
                NodalPoint = user.NodalPoint,
                CustomNodalPoint = user.CustomNodalPoint,
                ShiftId = user.ShiftId
            };

            return Ok(response);
        }

        [HttpPost("resend-otp")]
        public async Task<IActionResult> ResendOtp([FromBody] ResendOtpRequestDTO request)
        {
            if (string.IsNullOrEmpty(request.Email))
            {
                return BadRequest(new { Success = false, Message = "Email is required." });
            }

            var existingOtps = await _context.OtpDetails
                .Where(o => o.Email == request.Email && !o.IsVerified)
                .ToListAsync();

            if (!existingOtps.Any())
            {
                return BadRequest(new { Success = false, Message = "No pending OTP found. Please register first." });
            }

          
            var mostRecentOtp = existingOtps.OrderByDescending(o => o.GeneratedAt).First();

       
            foreach (var otp in existingOtps.Where(o => o.Id != mostRecentOtp.Id))
            {
                _context.OtpDetails.Remove(otp);
            }

            var newOtp = new Random().Next(100000, 999999);
            mostRecentOtp.OtpCode = newOtp;
            mostRecentOtp.GeneratedAt = DateTime.Now;

            await _context.SaveChangesAsync();


            //var emailSender = new EmailSender();
            //await emailSender.SendEmailAsync(request.Email, "New OTP Code", $"Your new OTP is {newOtp}. It is valid for 5 minutes.");

          
            await _emailSender.SendEmailAsync(request.Email, "New OTP Code", $"Your new OTP is {newOtp}. It is valid for 5 minutes.");

            return Ok(new { Success = true, Message = "New OTP sent successfully." });
        }
    }
}
