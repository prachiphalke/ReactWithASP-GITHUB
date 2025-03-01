using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Mvc;
using ReactWithASP.Server.Data;
using Newtonsoft.Json;

namespace ReactWithASP.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CalendarController : Controller
    {
        private readonly ReactWithASPDbContext _context;

        public CalendarController(ReactWithASPDbContext context)
        {
            _context = context;
        }


        // GET: /api/Calendar/available-dates
        [HttpGet("available-dates")]
        public IActionResult GetAvailableDates(int weeks = 4)
        {
            if (weeks <= 0)
            {
                return BadRequest(new { Error = "Weeks parameter must be greater than 0." });
            }

            var today = DateTime.Now.Date;
            var nextMonday = today.AddDays((8 - (int)today.DayOfWeek) % 7); // Calculate next Monday


            // Check if current time is past Friday 5 PM to restrict future booking
            var currentDateTime = DateTime.Now;
            var bookingDeadline = currentDateTime.DayOfWeek == DayOfWeek.Friday
                && currentDateTime.Hour >= 17;

            if (bookingDeadline)
            {
                // Don't allow booking after Friday 5PM (disable future bookings from this point)
                return BadRequest(new { Error = "Bookings can only be made until Friday 5 PM" });
            }

            // Logic to disable dates that are past the current week or are in the weekend
            var availableDates = new List<DateTime>();

            // Collect available dates for the given number of weeks
            for (var i = 0; i < weeks * 7; i++)
            {
                var date = nextMonday.AddDays(i);

                // Exclude weekends (Saturday & Sunday), also check for the date condition (past dates, blocked)
                if (date.DayOfWeek != DayOfWeek.Saturday && date.DayOfWeek != DayOfWeek.Sunday && date >= today)
                {
                    availableDates.Add(date);
                }
            }

            // Return available dates
            return Ok(availableDates.Select(d => d.ToString("yyyy-MM-dd")));
        }
        // GET: /api/Calendar/available-dates-it
        [HttpGet("available-dates-it")]
        public IActionResult GetAvailableDatesForIT(int weeks = 4)
        {
            if (weeks <= 0)
            {
                return BadRequest(new { Error = "Weeks parameter must be greater than 0." });
            }

            var today = DateTime.Now.Date;
            var now = DateTime.Now;

            // Determine the next available date
            var nextAvailableDate = GetNextAvailableDate(today, now);

            var availableDates = new List<DateTime>();

            // Collect available dates for IT shift (exclude weekends and past dates)
            for (var i = 0; i < weeks * 7; i++)
            {
                var date = nextAvailableDate.AddDays(i);

                // Skip weekends (Saturday & Sunday) for IT shift users
                if (date.DayOfWeek != DayOfWeek.Saturday && date.DayOfWeek != DayOfWeek.Sunday)
                {
                    availableDates.Add(date);
                }
            }

            // Return available dates in ISO 8601 format
            return Ok(availableDates.Select(d => d.ToString("yyyy-MM-dd")));
        }



        [HttpPost("book-cab")]
        public async Task<IActionResult> BookCab([FromBody] DateRangeRequest request)
        {
            // Log the booking request
            Console.WriteLine($"Received booking request: {JsonConvert.SerializeObject(request)}");

            // Validate the model
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // Single-day validation
            if (request.StartDate.Date != request.EndDate.Date)
            {
                return BadRequest(new { Error = "Only single-day bookings are allowed. StartDate and EndDate must be the same." });
            }

            // Check if it's a valid booking for the selected shift type
            var shift = await _context.Shifts.FindAsync(request.ShiftId);
            if (shift == null)
            {
                return BadRequest(new { Error = "Invalid ShiftId." });
            }

            // Validate booking date (no past dates and no weekends for IT shifts)
            var bookingDate = request.StartDate.Date;
            if (bookingDate < DateTime.Now.Date ||
                (shift.ShiftType == "IT" && (bookingDate.DayOfWeek == DayOfWeek.Saturday || bookingDate.DayOfWeek == DayOfWeek.Sunday)))
            {
                return BadRequest(new { Error = "Invalid booking date. Bookings cannot be in the past or on weekends for IT shifts." });
            }

            try
            {
                // Create a new CabBooking instance
                var cabBooking = new CabBooking
                {
                    UserId = request.UserId,
                    ShiftId = request.ShiftId,
                    StartDate = bookingDate, // Single-day booking
                    EndDate = bookingDate,   // Same as StartDate for single-day
                    BookingDate = DateOnly.FromDateTime(DateTime.Now),
                    Status = "Booked",
                    LeaveDay = request.LeaveDay,
                    ShiftType = (shift.ShiftType == "IT") ? 1 : 0
                };

                // Log the entity state for debugging purposes
                Console.WriteLine($"Trying to save the booking: {JsonConvert.SerializeObject(cabBooking)}");

                // Add to the context and save to the database
                _context.CabBookings.Add(cabBooking);
                object value = await _context.SaveChangesAsync();

                // Successful booking response
                Console.WriteLine($"Cab booked successfully: {cabBooking}");
                return Ok(new { Message = "Cab successfully booked!", 
                                BookingDetails = cabBooking,
                                Success = true,
                              });
            }
            catch (Exception ex)
            {
                // Log error for debugging
                Console.WriteLine($"Error booking cab: {ex.Message}");

                // Send detailed error info for troubleshooting
                return StatusCode(500, new { Error = $"An error occurred: {ex.Message}", Details = ex.ToString() });
            }
        }



        // Helper Method: Calculate next available date (adjusts for cutoff times and weekends)
        private DateTime GetNextAvailableDate(DateTime today, DateTime now)
        {
            // If today is after Friday 5 PM or on a weekend, shift to next Monday
            if (now.DayOfWeek == DayOfWeek.Friday && now.Hour >= 17 ||
                now.DayOfWeek == DayOfWeek.Saturday ||
                now.DayOfWeek == DayOfWeek.Sunday)
            {
                // Next Monday
                return today.AddDays((8 - (int)today.DayOfWeek) % 7);
            }

            // Otherwise, today is the next available date
            return today;
        }

    }

}
