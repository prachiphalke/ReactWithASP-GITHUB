using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using ReactWithASP.Server.Data;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.Services;

namespace ReactWithASP.Server.Repository.Implementation
{
    public class AdminRepository : IAdminRepository
    {
        private readonly ReactWithASPDbContext _context;
        private readonly IEmailSender _emailSender;
        private readonly ILogger<AdminRepository> _logger;

        public AdminRepository(
            ReactWithASPDbContext context,
            IEmailSender emailSender,
            ILogger<AdminRepository> logger)
        {
            _context = context;
            _emailSender = emailSender;
            _logger = logger;
        }

        public async Task<List<PendingCabBookingResponse>> GetPendingCabBookingsAsync()
        {
            _logger.LogInformation("Fetching pending cab bookings");

            var bookings = await _context.CabBookings
                .Where(c => c.Status == "Pending")
                .OrderByDescending(c => c.BookingDate)
                .ToListAsync();

            return bookings.Select(c => new PendingCabBookingResponse
            {
                Id = c.Id,
                UserId = c.UserId,
                BookingDate = c.BookingDate.ToDateTime(TimeOnly.MinValue).ToString("yyyy-MM-dd")
            }).ToList();
        }

        public async Task<bool> ApproveUserAsync(string userId)
        {
            _logger.LogInformation($"Approving user with ID: {userId}");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                _logger.LogWarning($"User not found with ID: {userId}");
                return false;
            }

            user.IsApproved = true;
            await _context.SaveChangesAsync();

            string subject = "Account Approved - BizMove";
            string body = $@"
                <p>Dear {user.Name},</p>
                <p>Your account has been <b>approved</b>. You can now use BizMove services.</p>
                <p>Safe & Convenient Rides,<br><b>BizMove Team</b></p>
                <p><small>This is an automated message. Please do not reply.</small></p>";

            await _emailSender.SendEmailAsync(user.Email, subject, body);
            _logger.LogInformation($"Approval email sent to {user.Email}");

            return true;
        }

        public async Task<bool> RejectUserAsync(string userId, string reason)
        {
            _logger.LogInformation($"Rejecting user with ID: {userId}, Reason: {reason}");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                _logger.LogWarning($"User not found with ID: {userId}");
                return false;
            }

            user.IsRejected = true;
            user.ReasonForRejection = reason;
            await _context.SaveChangesAsync();

            string subject = "BizMove Account Rejection Notice";
            string body = $@"
                <p>Dear {user.Name},</p>
                <p>Your account has been <b>rejected</b> for the following reason:</p>
                <p><i>{reason}</i></p>
                <p>Please contact support if you have questions.</p>
                <p>Best Regards,<br>BizMove Team</p>
                <p><small>This is an automated message. Please do not reply.</small></p>";

            await _emailSender.SendEmailAsync(user.Email, subject, body);
            _logger.LogInformation($"Rejection email sent to {user.Email}");

            return true;
        }

        public async Task<List<GetAllEmployeesResponse>> GetAllEmployeesAsync()
        {
            _logger.LogInformation("Fetching all approved employees");

            var employees = await _context.Users
                .Where(u => u.IsApproved && !u.IsRejected)
                .ToListAsync();

            return employees.Select(u => new GetAllEmployeesResponse
            {
                UserId = u.Id,
                FullName = u.Name,
                Email = u.Email,
                Role = "User",
                CreatedAt = DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss")
            }).ToList();
        }

        public async Task<GetDashboardDataResponse> GetDashboardDataAsync()
        {
            _logger.LogInformation("Fetching dashboard data");

            var totalUsers = await _context.Users.CountAsync();
            var pending = await _context.Users.CountAsync(u => !u.IsApproved && !u.IsRejected);
            var approved = await _context.Users.CountAsync(u => u.IsApproved);
            var rejected = await _context.Users.CountAsync(u => u.IsRejected);

            return new GetDashboardDataResponse
            {
                TotalUsers = totalUsers,
                PendingUsers = pending,
                ApprovedUsers = approved,
                RejectedUsers = rejected
            };
        }

        public async Task<bool> UpdateBookingStatusAsync(int bookingId, string status)
        {
            _logger.LogInformation($"Updating booking ID {bookingId} to status: {status}");

            var booking = await _context.CabBookings.FindAsync(bookingId);
            if (booking == null || (status != "Approved" && status != "Rejected"))
            {
                _logger.LogWarning("Invalid booking or status");
                return false;
            }

            booking.Status = status;
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteUserAsync(string userId)
        {
            _logger.LogInformation($"Deleting user with ID: {userId}");

            var user = await _context.Users.FindAsync(userId);
            if (user == null)
            {
                _logger.LogWarning("User not found");
                return false;
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<GetAllUsersResponse> GetAllUsersAsync()
        {
            _logger.LogInformation("Fetching all users (Pending, Approved, Rejected)");

            var pending = await _context.Users
                .Where(u => !u.IsApproved && !u.IsRejected)
                .Select(u => MapUserDetails(u))
                .ToListAsync();

            var approved = await _context.Users
                .Where(u => u.IsApproved)
                .Select(u => MapUserDetails(u))
                .ToListAsync();

            var rejected = await _context.Users
                .Where(u => u.IsRejected)
                .Select(u => MapUserDetails(u))
                .ToListAsync();

            return new GetAllUsersResponse
            {
                PendingUsers = pending,
                ApprovedUsers = approved,
                RejectedUsers = rejected
            };
        }

        private static UserDetails MapUserDetails(ApplicationUser u) => new UserDetails
        {
            Id = u.Id,
            Name = u.Name,
            Email = u.Email,
            MobileNumber = u.MobileNumber,
            Address = u.Address,
            NodalPoint = u.NodalPoint,
        };
    }
}
