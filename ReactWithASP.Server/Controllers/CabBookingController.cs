using ReactWithASP.Server.CQRS.Commands;
using ReactWithASP.Server.CQRS.Queries;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repository.Interface;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using System.Collections.Generic;
using System.Threading.Tasks;
using ReactWithASP.Server.Repository.Implementation;
using ReactWithASP.Server.CQRS.Commands.CabBooking;

namespace ReactWithASP.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CabBookingController : ControllerBase
    {
        private readonly ICabBookingRepository _repository;
        private readonly ILogger<CabBookingController> _logger;

        public CabBookingController(ICabBookingRepository repository, ILogger<CabBookingController> logger)
        {
            _repository = repository;
            _logger = logger;
        }

        [HttpPost("book")]
        public async Task<IActionResult> BookCab([FromBody] BookCabCommand command)
        {
            if (command == null)
                return BadRequest(new { Success = false, Message = "Invalid booking request." });

            var result = await _repository.BookCabAsync(command);

            if (!result.Success)
                return Conflict(result);

            return Ok(result);
        }

        [HttpGet("calendar-availability")]
        public async Task<IActionResult> GetCalendarAvailability([FromQuery] int shiftId)
        {
            var availability = await _repository.GetCalendarAvailabilityAsync(shiftId);
            return Ok(availability);
        }

        //[HttpGet("list")]
        //public async Task<IActionResult> GetBookings()
        //{
        //    var bookings = await _repository.GetAllBookingsAsync();
        //    return Ok(bookings);
        //}


        [HttpGet("list")]
        public async Task<IActionResult> GetBookings()
        {
            // Retrieve the full CabBooking model, not the DTO
            var bookings = await _repository.GetAllBookingsAsync();

            // Select the necessary properties from CabBooking
            var bookingData = bookings.Select(b => new
            {
                b.UserId,
                b.UserName,  // UserName is now part of CabBookingResponseDTO
                b.Address,  // Include Address
                b.MobileNumber,  // Include MobileNumber
                b.BookingId,  // Include BookingId
                b.BookingDates,  // BookingDates are already formatted in the DTO
                b.ShiftId,
                b.ShiftTime,
                b.StartDate,
                b.EndDate,
                b.LeaveDay,
                b.ShiftType,
                b.Status
            }).ToList();

            return Ok(bookingData);
        }







        [HttpGet("listByUserId")]
        public async Task<IActionResult> GetBookingsByUserId([FromQuery] string userId)
        {
            var bookings = await _repository.GetBookingsByUserIdAsync(userId);
            return Ok(bookings);
        }

        [HttpGet("status/{id}")]
        public async Task<IActionResult> GetBookingStatus(int id)
        {
            var booking = await _repository.GetBookingByIdAsync(id);

            if (booking == null)
            {
                return NotFound("Booking not found.");
            }

            string statusMessage = booking.Status == "Booked"
                ? "Cab booking successful"
                : $"Booking status: {booking.Status}";



            return Ok(new { Status = booking.Status, Message = statusMessage });

        }


        [HttpPost("book-date-range")]
        public async Task<IActionResult> BookDateRange([FromBody] BookDateRangeCommand command)
        {
            var result = await _repository.BookDateRangeAsync(command);
            if (!result.Success)
                return Conflict(result);

            return Ok(result);
        }


        [HttpDelete("delete/{bookingId}")]
        public async Task<IActionResult> DeleteBooking([FromRoute] int bookingId)
        {
            var result = await _repository.DeleteBookingAsync(bookingId);
            if (!result.Success)
                return NotFound(result);

            return Ok(result);


        }
        

    }
}
