using Microsoft.EntityFrameworkCore;
using ReactWithASP.Server.Data;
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
                .Where(b => !b.IsDeleted)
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
                .FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);
        }

        public async Task<Booking> GetBookingByUserAndWeekAsync(string userId, DateOnly from, DateOnly to)
        {
            return await _context.Bookings
                .FirstOrDefaultAsync(b => b.UserId == userId && b.From == from && b.To == to && !b.IsDeleted);
        }

        public async Task<Booking> CreateBookingAsync(Booking booking)
        {
            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();
            return booking; // Return the created booking instead of bool
        }


        public async Task<bool> UpdateBookingAsync(int id, Booking booking)
        {
            var existingBooking = await _context.Bookings.FindAsync(id);
            if (existingBooking == null) return false;

            // Update fields
            existingBooking.UserId = booking.UserId;
            existingBooking.NodalPointId = booking.NodalPointId;
            existingBooking.From = booking.From;
            existingBooking.To = booking.To;
            existingBooking.MondaySlotId = booking.MondaySlotId;
            existingBooking.TuesdaySlotId = booking.TuesdaySlotId;
            existingBooking.WednesdaySlotId = booking.WednesdaySlotId;
            existingBooking.ThursdaySlotId = booking.ThursdaySlotId;
            existingBooking.FridaySlotId = booking.FridaySlotId;

            return await _context.SaveChangesAsync() > 0;
        }


        public async Task<bool> DeleteBookingAsync(int id)
        {
            var booking = await _context.Bookings.FindAsync(id);
            if (booking == null) return false;

            booking.IsDeleted = true;
            return await _context.SaveChangesAsync() > 0;
        }
    }
}
