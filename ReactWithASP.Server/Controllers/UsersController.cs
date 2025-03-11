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
            ILogger<UsersController> logger)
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
                //ShiftType = userStatus.ShiftType,
                IsApproved = userStatus.IsApproved,
                IsRejected = userStatus.IsRejected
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

            _logger.LogInformation($"Received registration request for {model.Email}. ShiftId: {model.ShiftId}");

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
            var otpRecord = await _context.OtpDetails
                .Where(o => o.Email == request.Email)
                .OrderByDescending(o => o.GeneratedAt)
                .FirstOrDefaultAsync();

            if (otpRecord == null)
            {
                Console.WriteLine("No OTP found for this email.");
                return BadRequest(new { Success = false, Message = "No OTP found for this email." });
            }

            Console.WriteLine($"Stored OTP: {otpRecord.OtpCode}, Entered OTP: {request.OtpCode}");

            if (otpRecord.OtpCode != request.OtpCode)
            {
                Console.WriteLine("Invalid OTP entered.");
                return BadRequest(new { Success = false, Message = "Invalid OTP." });
            }

            if (otpRecord.GeneratedAt.AddMinutes(5) < DateTime.UtcNow)
            {
                Console.WriteLine("OTP has expired.");
                return BadRequest(new { Success = false, Message = "OTP has expired." });
            }

            otpRecord.IsVerified = true;
            await _context.SaveChangesAsync();

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
            if (user != null)
            {
                user.IsApproved = true;
                await _context.SaveChangesAsync();
            }

            Console.WriteLine("OTP verified successfully.");
            return Ok(new { Success = true, Message = "OTP verified successfully." });
        }


        [HttpPut("edit-profile")]
        public async Task<IActionResult> EditProfile([FromBody] ProfileUpdateDTO request)
        {
            var result = await _updateUserProfileCommand.ExecuteAsync(request);
            if (!result.Success)
            {
                return StatusCode(500, "Error updating profile.");
            }

         
            var emailSender = new EmailSender();
            await emailSender.SendEmailAsync(request.Email, "Profile Updated Successfully", "Your profile has been updated successfully! Your approval is pending.");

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
            var user = await _userRepository.GetByEmail(request.Email);

            if (user == null)
                return BadRequest("User not found.");

            if (user.IsApproved)
                return BadRequest("User is already approved and cannot be re-registered.");

            user.IsApproved = false;
            user.IsRejected = false;


            _otpService.GenerateAndSendOtp(request.Email);

            await _userRepository.UpdateUser(user);

            return Ok("User re-registration request accepted. Please verify OTP.");
        }

        [HttpPost("send-otp-re-registration")]
        public IActionResult SendOtpForReRegistration([FromBody] ReRegisterUserDto request)
        {
            var user = _userRepository.GetByEmail(request.Email).Result;

            if (user == null)
                return BadRequest("User not found.");

            if (user.IsApproved)
                return BadRequest("User is already approved and cannot be re-registered.");

            _otpService.GenerateAndSendOtp(request.Email);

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
                ShiftType = user.ShiftType,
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

       
            var emailSender = new EmailSender();
            await emailSender.SendEmailAsync(request.Email, "New OTP Code", $"Your new OTP is {newOtp}. It is valid for 5 minutes.");

            return Ok(new { Success = true, Message = "New OTP sent successfully." });
        }



    }
}
