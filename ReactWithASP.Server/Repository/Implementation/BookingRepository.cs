using Microsoft.EntityFrameworkCore;
using ReactWithASP.Server.Data;
using ReactWithASP.Server.DTOs;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repositories.Interfaces;
using ReactWithASP.Server.Services;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ReactWithASP.Server.Repositories.Implementation
{
    public class BookingRepository : IBookingRepository
    {
        private readonly ReactWithASPDbContext _context;
        private readonly IEmailSender _emailSender;

        public BookingRepository(ReactWithASPDbContext context, IEmailSender emailSender)
        {
            _context = context;
            _emailSender = emailSender;
        }

        public async Task<List<Booking>> GetAllBookingsAsync()
        {
            return await _context.Bookings
                .Include(b => b.MondaySlot)
                .Include(b => b.TuesdaySlot)
                .Include(b => b.WednesdaySlot)
                .Include(b => b.ThursdaySlot)
                .Include(b => b.FridaySlot)
                .ToListAsync();
        }

        public async Task<Booking> GetBookingByIdAsync(int id)
        {
            return await _context.Bookings
                .Include(b => b.MondaySlot)
                .Include(b => b.TuesdaySlot)
                .Include(b => b.WednesdaySlot)
                .Include(b => b.ThursdaySlot)
                .Include(b => b.FridaySlot)
                .FirstOrDefaultAsync(b => b.Id == id);
        }

        public async Task<Booking> GetBookingByUserAndWeekAsync(string userId, DateOnly from, DateOnly to)
        {
            return await _context.Bookings
                .Include(b => b.MondaySlot)
                .Include(b => b.TuesdaySlot)
                .Include(b => b.WednesdaySlot)
                .Include(b => b.ThursdaySlot)
                .Include(b => b.FridaySlot)
                .FirstOrDefaultAsync(b => b.UserId == userId && b.From == from && b.To == to);
        }

        public async Task<Booking> CreateBookingAsync(Booking booking)
        {
            booking.MondaySlotId = booking.MondaySlotId == 0 ? null : booking.MondaySlotId;
            booking.TuesdaySlotId = booking.TuesdaySlotId == 0 ? null : booking.TuesdaySlotId;
            booking.WednesdaySlotId = booking.WednesdaySlotId == 0 ? null : booking.WednesdaySlotId;
            booking.ThursdaySlotId = booking.ThursdaySlotId == 0 ? null : booking.ThursdaySlotId;
            booking.FridaySlotId = booking.FridaySlotId == 0 ? null : booking.FridaySlotId;

            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            // Send email notification for successful booking
            await SendBookingConfirmationEmail(booking, "created");

            return booking;
        }

        public async Task<bool> UpdateBookingAsync(int id, Booking booking)
        {
            var existingBooking = await _context.Bookings
                .Include(b => b.MondaySlot)
                .Include(b => b.TuesdaySlot)
                .Include(b => b.WednesdaySlot)
                .Include(b => b.ThursdaySlot)
                .Include(b => b.FridaySlot)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (existingBooking == null) return false;

            existingBooking.UserId = booking.UserId;
            existingBooking.From = booking.From;
            existingBooking.To = booking.To;
            existingBooking.MondaySlotId = booking.MondaySlotId == 0 ? null : booking.MondaySlotId;
            existingBooking.TuesdaySlotId = booking.TuesdaySlotId == 0 ? null : booking.TuesdaySlotId;
            existingBooking.WednesdaySlotId = booking.WednesdaySlotId == 0 ? null : booking.WednesdaySlotId;
            existingBooking.ThursdaySlotId = booking.ThursdaySlotId == 0 ? null : booking.ThursdaySlotId;
            existingBooking.FridaySlotId = booking.FridaySlotId == 0 ? null : booking.FridaySlotId;

            var result = await _context.SaveChangesAsync() > 0;

            if (result)
            {
                // Send email notification for successful modification
                await SendBookingConfirmationEmail(existingBooking, "modified");
            }

            return result;
        }

        public async Task<bool> DeleteBookingAsync(int id)
        {
            var booking = await _context.Bookings.FirstOrDefaultAsync(b => b.Id == id);

            if (booking == null) return false;

            _context.Bookings.Remove(booking);

            return await _context.SaveChangesAsync() > 0;
        }

        public async Task<BookingResponseDTO> GetBookingByUserId(Guid userId)
        {
            var booking = await _context.Bookings
                .Where(b => b.UserId == userId.ToString())
                .Select(b => new BookingResponseDTO
                {
                    Id = b.Id,
                    UserId = b.UserId,
                    SlotIds = new List<int>
                    {
                        b.MondaySlotId ?? 0,
                        b.TuesdaySlotId ?? 0,
                        b.WednesdaySlotId ?? 0,
                        b.ThursdaySlotId ?? 0,
                        b.FridaySlotId ?? 0
                    },
                    MondaySlotId = b.MondaySlotId,
                    TuesdaySlotId = b.TuesdaySlotId,
                    WednesdaySlotId = b.WednesdaySlotId,
                    ThursdaySlotId = b.ThursdaySlotId,
                    FridaySlotId = b.FridaySlotId,
                    NodalPointId = Guid.Empty,
                    From = b.From,
                    To = b.To
                })
                .FirstOrDefaultAsync();

            return booking;
        }

        private async Task SendBookingConfirmationEmail(Booking booking, string action)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == booking.UserId);
            if (user == null) return;

            string subject = $"Booking {action} Successfully - BizMove";
            string body = $@"
<html>
<body style='font-family: Arial, sans-serif; color: #000000; background-color: #ffffff; padding: 20px;'>
    <p style='font-size: 14px;'><b>Dear {user.Name},</b></p>
    <p style='font-size: 14px;'>Your booking has been successfully {action}. Below are your booking details:</p>

    <p style='font-size: 14px;'><b>Booking Details:</b></p>
    <p style='margin-left: 10px;'><b>📅 From:</b> {booking.From:dd-MM-yyyy}<br><b>📅 To:</b> {booking.To:dd-MM-yyyy}</p>

    <p style='font-size: 14px;'><b>Daily Schedule:</b></p>
    <ul style='list-style-type: disc;'>
        <li><b>Monday:</b> {GetSlotName(booking.MondaySlotId)}</li>
        <li><b>Tuesday:</b> {GetSlotName(booking.TuesdaySlotId)}</li>
        <li><b>Wednesday:</b> {GetSlotName(booking.WednesdaySlotId)}</li>
        <li><b>Thursday:</b> {GetSlotName(booking.ThursdaySlotId)}</li>
        <li><b>Friday:</b> {GetSlotName(booking.FridaySlotId)}</li>
    </ul>

    <p style='font-size: 14px;'>Safe & Convenient Rides,<br><b>BizMove Team</b></p>
    <p style='font-size: 12px; color: #666666;'>This is an automated message. Please do not reply to this email.</p>
</body>
</html>";



            await _emailSender.SendEmailAsync(user.Email, subject, body);
        }

        private string GetSlotName(int? slotId)
        {
            if (slotId == null || slotId == 0) return "Leave";
            var slot = _context.TimeSlots.FirstOrDefault(s => s.Id == slotId);
            if (slot == null) return "Leave";

            // Format the times as "hh:mm tt" (e.g., 10:00 AM, 7:00 PM)
            string formattedStartTime = DateTime.Today.Add(slot.StartTime).ToString("hh:mm tt");
            string formattedEndTime = DateTime.Today.Add(slot.EndTime).ToString("hh:mm tt");
            return $"{formattedStartTime} - {formattedEndTime}";
        }

    }
}