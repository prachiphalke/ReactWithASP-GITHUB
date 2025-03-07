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


       
        [HttpGet("available-dates")]
        public IActionResult GetAvailableDates(int weeks = 4)
        {
            if (weeks <= 0)
            {
                return BadRequest(new { Error = "Weeks parameter must be greater than 0." });
            }

            var today = DateTime.Now.Date;
            var nextMonday = today.AddDays((8 - (int)today.DayOfWeek) % 7);


        
            var currentDateTime = DateTime.Now;
            var bookingDeadline = currentDateTime.DayOfWeek == DayOfWeek.Friday
                && currentDateTime.Hour >= 17;

            if (bookingDeadline)
            {
                
                return BadRequest(new { Error = "Bookings can only be made until Friday 5 PM" });
            }

    
            var availableDates = new List<DateTime>();

            
            for (var i = 0; i < weeks * 7; i++)
            {
                var date = nextMonday.AddDays(i);

               
                if (date.DayOfWeek != DayOfWeek.Saturday && date.DayOfWeek != DayOfWeek.Sunday && date >= today)
                {
                    availableDates.Add(date);
                }
            }

        
            return Ok(availableDates.Select(d => d.ToString("yyyy-MM-dd")));
        }
  
        [HttpGet("available-dates-it")]
        public IActionResult GetAvailableDatesForIT(int weeks = 4)
        {
            if (weeks <= 0)
            {
                return BadRequest(new { Error = "Weeks parameter must be greater than 0." });
            }

            var today = DateTime.Now.Date;
            var now = DateTime.Now;

           
            var nextAvailableDate = GetNextAvailableDate(today, now);

            var availableDates = new List<DateTime>();

            
            for (var i = 0; i < weeks * 7; i++)
            {
                var date = nextAvailableDate.AddDays(i);

              
                if (date.DayOfWeek != DayOfWeek.Saturday && date.DayOfWeek != DayOfWeek.Sunday)
                {
                    availableDates.Add(date);
                }
            }

  
            return Ok(availableDates.Select(d => d.ToString("yyyy-MM-dd")));
        }



        [HttpPost("book-cab")]
        public async Task<IActionResult> BookCab([FromBody] DateRangeRequest request)
        {
       
            Console.WriteLine($"Received booking request: {JsonConvert.SerializeObject(request)}");

       
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

       
            if (request.StartDate.Date != request.EndDate.Date)
            {
                return BadRequest(new { Error = "Only single-day bookings are allowed. StartDate and EndDate must be the same." });
            }

         
            var shift = await _context.Shifts.FindAsync(request.ShiftId);
            if (shift == null)
            {
                return BadRequest(new { Error = "Invalid ShiftId." });
            }


            var bookingDate = request.StartDate.Date;
            if (bookingDate < DateTime.Now.Date ||
                (shift.ShiftType == "IT" && (bookingDate.DayOfWeek == DayOfWeek.Saturday || bookingDate.DayOfWeek == DayOfWeek.Sunday)))
            {
                return BadRequest(new { Error = "Invalid booking date. Bookings cannot be in the past or on weekends for IT shifts." });
            }

            try
            {
              
                var cabBooking = new CabBooking
                {
                    UserId = request.UserId,
                    ShiftId = request.ShiftId,
                    StartDate = bookingDate, 
                    EndDate = bookingDate,   
                    BookingDate = DateOnly.FromDateTime(DateTime.Now),
                    Status = "Booked",
                    LeaveDay = request.LeaveDay,
                    ShiftType = (shift.ShiftType == "IT") ? 1 : 0
                };

                
                Console.WriteLine($"Trying to save the booking: {JsonConvert.SerializeObject(cabBooking)}");

          
                _context.CabBookings.Add(cabBooking);
                object value = await _context.SaveChangesAsync();

             
                Console.WriteLine($"Cab booked successfully: {cabBooking}");
                return Ok(new { Message = "Cab successfully booked!", 
                                BookingDetails = cabBooking,
                                Success = true,
                              });
            }
            catch (Exception ex)
            {
             
                Console.WriteLine($"Error booking cab: {ex.Message}");

                
                return StatusCode(500, new { Error = $"An error occurred: {ex.Message}", Details = ex.ToString() });
            }
        }

   
        private DateTime GetNextAvailableDate(DateTime today, DateTime now)
        {
       
            if (now.DayOfWeek == DayOfWeek.Friday && now.Hour >= 17 ||
                now.DayOfWeek == DayOfWeek.Saturday ||
                now.DayOfWeek == DayOfWeek.Sunday)
            {
              
                return today.AddDays((8 - (int)today.DayOfWeek) % 7);
            }

    
            return today;
        }

    }

}
