using ReactWithASP.Server.CQRS.Commands;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.DTO;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.Repository.Implementation;
using ReactWithASP.Server.CQRS.Commands.CabBooking;
using ReactWithASP.Server.Data;
using System.Text.Json;


namespace ReactWithASP.Server.Repository.Implementation
{
    public class CabBookingRepository : ICabBookingRepository
    {
        private readonly ReactWithASPDbContext _context;

        public CabBookingRepository(ReactWithASPDbContext context)
        {
            _context = context;
        }


        public async Task<bool> AnyBookingConflict(string userId, int shiftType, DateOnly bookingDate)
        {
            return await _context.CabBookings
                .AnyAsync(cb => cb.UserId == userId && cb.ShiftId == shiftType && cb.BookingDate == bookingDate);
        }
        public async Task<CalendarAvailabilityDTO> GetCalendarAvailabilityAsync(int shiftId)
        {
            var availableDates = await _context.CabBookings
                .Where(cb => cb.ShiftId == shiftId)
                .Select(cb => cb.BookingDate)
                .Distinct()
                .ToListAsync();

            return new CalendarAvailabilityDTO
            {
                ShiftId = shiftId,
                AvailableDates = availableDates.Select(d => d.ToString("yyyy-MM-dd")).ToList()
            };
        }


       
        public async Task<CabBookingResponseDTO> AddBookingsAsync(IEnumerable<CabBooking> bookings)
        {
            foreach (var booking in bookings)
            {
                if (string.IsNullOrEmpty(booking.Status)) 
                {
                    booking.Status = "Pending"; 
                }
            }

         
            await _context.CabBookings.AddRangeAsync(bookings);
            await _context.SaveChangesAsync();

          
            foreach (var booking in bookings)
            {
                booking.Status = "Booked"; 
            }

            
            await _context.SaveChangesAsync();

            var firstBooking = bookings.FirstOrDefault();
            if (firstBooking == null)
                return new CabBookingResponseDTO { Success = false, Message = "No bookings found." };

            return new CabBookingResponseDTO
            {
                Success = true,
                Message = "Booking added successfully.", 
                UserId = firstBooking.UserId,
                BookingDates = bookings.Select(b => b.BookingDate.ToString("yyyy-MM-dd")).ToList(),
                ShiftId = firstBooking.ShiftId,
                StartDate = firstBooking.StartDate,
                EndDate = firstBooking.EndDate,
                LeaveDay = string.IsNullOrEmpty(firstBooking.LeaveDay) ? null : firstBooking.LeaveDay,
                ShiftType = firstBooking.ShiftType
            };
        }


        public async Task<CabBooking> GetBookingByIdAsync(int bookingId)
        {
            return await _context.CabBookings
                .FirstOrDefaultAsync(cb => cb.Id == bookingId);
        }

      
        public async Task<CabBookingResponseDTO> DeleteBookingAsync(int bookingId)
        {
            var booking = await GetBookingByIdAsync(bookingId);
            if (booking != null)
            {
                _context.CabBookings.Remove(booking);
                await _context.SaveChangesAsync();
                return new CabBookingResponseDTO { Success = true, Message = "Booking deleted successfully" };
            }
            return new CabBookingResponseDTO { Success = false, Message = "Booking not found" };
        }

       
        public async Task<CabBookingResponseDTO> BookDateRangeAsync(BookDateRangeCommand command)
        {
            if (command == null || string.IsNullOrEmpty(command.UserId) || command.ShiftId <= 0)
            {
                return new CabBookingResponseDTO { Success = false, Message = "Invalid request parameters." };
            }

           
            if (command.StartDate.DayOfWeek != DayOfWeek.Monday || command.EndDate.DayOfWeek != DayOfWeek.Friday)
            {
                return new CabBookingResponseDTO { Success = false, Message = "Booking must start on Monday and end on Friday." };
            }

            
            var today = DateTime.Today;
            var currentTime = DateTime.Now;
            if (today.DayOfWeek == DayOfWeek.Friday && currentTime.Hour >= 17)
            {
                return new CabBookingResponseDTO { Success = false, Message = "Booking is closed after 5 PM on Friday." };
            }

          
            var shift = await _context.Shifts.FirstOrDefaultAsync(s => s.Id == command.ShiftId);

            if (shift == null)
            {
                return new CabBookingResponseDTO
                {
                    Success = false,
                    Message = "Invalid Shift ID. Shift details not found."
                };
            }

          
            var bookingDates = new List<DateOnly>();
            var currentDate = DateOnly.FromDateTime(command.StartDate);
            var endDate = DateOnly.FromDateTime(command.EndDate);
            var leaveDay = command.LeaveDay?.ToLower();

            while (currentDate <= endDate)
            {
                if (leaveDay == null || !currentDate.DayOfWeek.ToString().ToLower().StartsWith(leaveDay))
                {
                    bookingDates.Add(currentDate);
                }
                currentDate = currentDate.AddDays(1);
            }

            if (!bookingDates.Any())
            {
                return new CabBookingResponseDTO { Success = false, Message = "No valid booking dates available." };
            }

          
            var existingBooking = await _context.CabBookings
                .FirstOrDefaultAsync(cb => cb.UserId == command.UserId && cb.ShiftId == command.ShiftId &&
                                           cb.StartDate == command.StartDate && cb.EndDate == command.EndDate);

            if (existingBooking != null)
            {
                return new CabBookingResponseDTO { Success = false, Message = "You already have a booking for this week." };
            }

            
            var convertedBookingDates = bookingDates.Select(d => d.ToDateTime(TimeOnly.MinValue)).ToList();

            
            var booking = new CabBooking
            {
                UserId = command.UserId,
                ShiftId = command.ShiftId,
                ShiftType = command.ShiftType,
                StartDate = command.StartDate,
                EndDate = command.EndDate,
                LeaveDay = command.LeaveDay,
                
                Status = "Booked"
            };

            await _context.CabBookings.AddAsync(booking);
            await _context.SaveChangesAsync();
            _context.Entry(booking).Reload();

            
            return new CabBookingResponseDTO
            {
                Success = true,
                Message = "Cab booked successfully for the given date range.",
                UserId = command.UserId,
                BookingDates = bookingDates.Select(d => d.ToString("yyyy-MM-dd")).ToList(),
                ShiftId = command.ShiftId,
                StartDate = command.StartDate,
                EndDate = command.EndDate,
                LeaveDay = command.LeaveDay,
                ShiftType = command.ShiftType,
                BookingId = booking.Id.ToString(),
                ShiftTime = shift != null ? $"{shift.StartTime} - {shift.EndTime}" : "N/A"
            };
        }


     
        public async Task<IEnumerable<CabBookingResponseDTO>> GetAllBookingsAsync()
        {
            var bookings = await _context.CabBookings
                .Include(cb => cb.User) 
                .Include(cb => cb.Shift)
                .ToListAsync();

            return bookings.Select(cb => new CabBookingResponseDTO
            {
                Success = true,
                UserId = cb.UserId,
                UserName = cb.User.Name,  
                Address = cb.User.Address,  
                MobileNumber = cb.User.MobileNumber,  
                BookingId = cb.Id.ToString(),  
                BookingDates = new List<string> { cb.BookingDate.ToString("yyyy-MM-dd") },
                ShiftId = cb.ShiftId,
                ShiftTime = cb.Shift.ShiftTime,
                StartDate = cb.StartDate,
                EndDate = cb.EndDate,
                LeaveDay = cb.LeaveDay,
                ShiftType = cb.ShiftType,
                Status = cb.Status
            }).ToList();
        }

        public async Task<IEnumerable<CabBookingResponseDTO>> GetBookingsByUserIdAsync(string userId)
        {
            var bookings = await _context.CabBookings
                .Where(cb => cb.UserId == userId)
                .Include(cb => cb.User)  
                .Include(cb => cb.Shift)
                .ToListAsync();

            if (!bookings.Any())
            {
                return new List<CabBookingResponseDTO>(); 
            }

            return bookings.Select(cb => new CabBookingResponseDTO
            {
                Success = true,
                UserId = cb.UserId,
                UserName = cb.User.Name,  
                Address = cb.User.Address,  
                MobileNumber = cb.User.MobileNumber,  
                BookingId = cb.Id.ToString(),  
                BookingDates = new List<string> { cb.BookingDate.ToString("yyyy-MM-dd") },
                ShiftId = cb.ShiftId,
                ShiftTime = cb.Shift.ShiftTime,
                StartDate = cb.StartDate,
                EndDate = cb.EndDate,
                LeaveDay = cb.LeaveDay,
                ShiftType = cb.ShiftType,
                Status = cb.Status
            }).ToList();
        }
        public async Task<CabBookingResponseDTO> GetBookingStatusAsync(int bookingId)
        {
            var booking = await _context.CabBookings
                .Where(cb => cb.Id == bookingId)
                .FirstOrDefaultAsync();

            if (booking == null)
            {
                return new CabBookingResponseDTO
                {
                    Status = "Not Found",
                    Message = "Booking not found."
                };
            }

            return new CabBookingResponseDTO
            {
                Status = booking.Status,
                Message = $"Booking status: {booking.Status}"
            };
        }


        public async Task<CabBookingResponseDTO> BookCabAsync(BookCabCommand command)
        {
            if (string.IsNullOrEmpty(command.UserId) || command.ShiftId <= 0 || command.BookingDates == null || !command.BookingDates.Any())
            {
                return new CabBookingResponseDTO { Success = false, Message = "Missing or invalid parameters." };
            }

            var bookings = command.BookingDates
                .Select(date => new CabBooking
                {
                    UserId = command.UserId,
                    ShiftId = command.ShiftId,
                    ShiftType = command.ShiftType,
                    BookingDate = date,
                    StartDate = command.StartDate,
                    EndDate = command.EndDate,
                    LeaveDay = string.IsNullOrEmpty(command.LeaveDay) ? null : command.LeaveDay,
                    Status = "Pending" 
                })
                .ToList();

            await _context.CabBookings.AddRangeAsync(bookings);
            await _context.SaveChangesAsync();

          
            foreach (var booking in bookings)
            {
                booking.Status = "Booked";
            }

            await _context.SaveChangesAsync();

            return new CabBookingResponseDTO
            {
                Success = true,
                Message = "Cab booked successfully.",
                UserId = command.UserId,
                BookingDates = bookings.Select(b => b.BookingDate.ToString("yyyy-MM-dd")).ToList(),
                ShiftId = command.ShiftId,
                StartDate = command.StartDate,
                EndDate = command.EndDate,
                LeaveDay = command.LeaveDay,
                ShiftType = command.ShiftType
            };
        }

    }
}
