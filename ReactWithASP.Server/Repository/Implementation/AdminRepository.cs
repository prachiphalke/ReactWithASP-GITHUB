using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repository.Interface;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;
using ReactWithASP.Server.Data;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Repository.Implementation;
using ReactWithASP.Server.Services;
using System.Data.Common;
using System.Data;


namespace ReactWithASP.Server.Repository.Implementation
{
    public class AdminRepository : IAdminRepository
    {
        private readonly ReactWithASPDbContext _context;
        private readonly IEmailSender _emailSender;
       

        public AdminRepository(ReactWithASPDbContext context, IEmailSender emailSender)
        {
            _context = context;
            _emailSender = emailSender;
            
        }

        public async Task<List<PendingCabBookingResponse>> GetPendingCabBookingsAsync()
        {
            var bookings = await _context.CabBookings
                .Where(c => c.Status == "Pending")
                .OrderByDescending(c => c.BookingDate)
                .ToListAsync();

            return bookings.Select(c => new PendingCabBookingResponse
            {
                Id = c.Id,
                UserId = c.UserId,
                BookingDate = c.BookingDate.ToDateTime(TimeOnly.MinValue).ToString("yyyy-MM-dd"),
                //ShiftType = c.ShiftType.ToString()
            }).ToList();
        }

        public async Task<bool> ApproveUserAsync(string userId)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null) return false;

            user.IsApproved = true;
            await _context.SaveChangesAsync();

            string subject = "Account Approved - BizMove";
            string body = $@"
        <p>Dear {user.Name},</p>
        <p>We are pleased to inform you that your account has been <b>approved</b>.</p>
        <p>You can now log in to your account and start using BizMove services.</p>
        <p>Safe & Convenient Rides,<br><b>BizMove Team<b></p>
        <p><small>This is an automated message. Please do not reply to this email.</small></p>";

            await _emailSender.SendEmailAsync(user.Email, subject, body);

            return true;
        }

        public async Task<bool> RejectUserAsync(string userId, string reason)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null) return false;

            user.IsRejected = true;
            user.ReasonForRejection = reason;
            await _context.SaveChangesAsync();

            string subject = "Update on Your BizMove Account Registration Status";
            string body = $@"
        <p>Dear {user.Name},</p>
        <p>Unfortunately, your account has been <b>rejected</b> for the following reason:</p>
        <p><i>{reason}</i></p>
        <p>If you believe this is a mistake, please contact the admin.</p>
        <p>Best Regards,<br>BizMove Team</p>
        <p><small>This is an automated message. Please do not reply to this email.</small></p>";

            await _emailSender.SendEmailAsync(user.Email, subject, body);
            return true;
        }

        public async Task<List<GetAllEmployeesResponse>> GetAllEmployeesAsync()
        {
            var employees = await _context.Users
                .Where(u => u.IsApproved == true && u.IsRejected == false)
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
            var totalUsers = await _context.Users.CountAsync();
            var pendingUsers = await _context.Users.CountAsync(u => !u.IsApproved && !u.IsRejected);
            var approvedUsers = await _context.Users.CountAsync(u => u.IsApproved);
            var rejectedUsers = await _context.Users.CountAsync(u => u.IsRejected);

            return new GetDashboardDataResponse
            {
                TotalUsers = totalUsers,
                PendingUsers = pendingUsers,
                ApprovedUsers = approvedUsers,
                RejectedUsers = rejectedUsers
            };
        }

        public async Task<bool> UpdateBookingStatusAsync(int bookingId, string status)
        {
            var booking = await _context.CabBookings.FindAsync(bookingId);
            if (booking == null || (status != "Approved" && status != "Rejected"))
            {
                return false;
            }

            booking.Status = status;
            await _context.SaveChangesAsync();
            return true;
        }
        public async Task<bool> DeleteUserAsync(string userId)
        {
            var user = await _context.Users.FindAsync(userId);
           
            if (user == null) return false;

            _context.Users.Remove(user);
           
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<GetAllUsersResponse> GetAllUsersAsync()
        {
            var pendingUsers = await _context.Users
                .Where(u => !u.IsApproved && !u.IsRejected)
                .Select(u => new UserDetails
                {
                    Id = u.Id,  
                    Name = u.Name,
                    Email = u.Email,
                    MobileNumber = u.MobileNumber,
                    Address = u.Address,
                    NodalPoint = u.NodalPoint,
                    //ShiftType = u.ShiftType == ShiftType.Support_Rotational_Shifts ? "Standard Shifts" : "Support Rotational Shifts"
                })
                .ToListAsync();

            var approvedUsers = await _context.Users
                .Where(u => u.IsApproved)
                .Select(u => new UserDetails
                {
                    Id = u.Id,  
                    Name = u.Name,
                    Email = u.Email,
                    MobileNumber = u.MobileNumber,
                    Address = u.Address,
                    NodalPoint = u.NodalPoint,
                    //ShiftType = u.ShiftType == ShiftType.Support_Rotational_Shifts ? "Standard Shifts" : "Support Rotational Shifts"
                })
                .ToListAsync();

            var rejectedUsers = await _context.Users
                .Where(u => u.IsRejected)
                .Select(u => new UserDetails
                {
                    Id = u.Id,  
                    Name = u.Name,
                    Email = u.Email,
                    MobileNumber = u.MobileNumber,
                    Address = u.Address,
                    NodalPoint = u.NodalPoint,
                    //ShiftType = u.ShiftType == ShiftType.Support_Rotational_Shifts ? "Standard Shifts" : "Support Rotational Shifts"
                })
                .ToListAsync();

            return new GetAllUsersResponse
            {
                PendingUsers = pendingUsers,
                ApprovedUsers = approvedUsers,
                RejectedUsers = rejectedUsers
            };
        }
    }
}
