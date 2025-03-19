using Microsoft.EntityFrameworkCore;
using ReactWithASP.Server.Data;
using ReactWithASP.Server.DTOs;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repositories.Interfaces;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ReactWithASP.Server.Repositories.Implementation
{
    public class BookingRepository : IBookingRepository
    {
        private readonly ReactWithASPDbContext _context;

        public BookingRepository(ReactWithASPDbContext context)
        {
            _context = context;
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

            // Update fields
            existingBooking.UserId = booking.UserId;
            existingBooking.From = booking.From;
            existingBooking.To = booking.To;
            existingBooking.MondaySlotId = booking.MondaySlotId == 0 ? null : booking.MondaySlotId;
            existingBooking.TuesdaySlotId = booking.TuesdaySlotId == 0 ? null : booking.TuesdaySlotId;
            existingBooking.WednesdaySlotId = booking.WednesdaySlotId == 0 ? null : booking.WednesdaySlotId;
            existingBooking.ThursdaySlotId = booking.ThursdaySlotId == 0 ? null : booking.ThursdaySlotId;
            existingBooking.FridaySlotId = booking.FridaySlotId == 0 ? null : booking.FridaySlotId;

            return await _context.SaveChangesAsync() > 0;
        }
        public async Task<bool> DeleteBookingAsync(int id)
        {
            var booking = await _context.Bookings.FirstOrDefaultAsync(b => b.Id == id);

            if (booking == null) return false;

            _context.Bookings.Remove(booking); // Always hard delete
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
    }
}