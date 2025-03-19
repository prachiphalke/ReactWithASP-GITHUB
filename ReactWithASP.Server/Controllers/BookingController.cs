using MediatR;
using Microsoft.AspNetCore.Mvc;
using ReactWithASP.Server.CQRS.Bookings;
using ReactWithASP.Server.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ReactWithASP.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BookingController : ControllerBase
    {
        private readonly IMediator _mediator;

        public BookingController(IMediator mediator)
        {
            _mediator = mediator;
        }


        [HttpGet]
        public async Task<ActionResult<List<BookingResponseDTO>>> GetAllBookings()
        {
            var result = await _mediator.Send(new GetAllBookingsQuery());
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<BookingResponseDTO>> GetBookingById(int id)
        {
            var result = await _mediator.Send(new GetBookingByIdQuery(id));
            if (result == null)
                return NotFound("Booking not found.");
            return Ok(result);
        }


        [HttpPost]
        public async Task<ActionResult<BookingResponseDTO>> CreateBooking([FromBody] BookingDTO booking)
        {
            // Check if it's past the booking deadline
            var now = DateTime.Now;
            bool isFridayAfter1155PM = now.DayOfWeek == DayOfWeek.Friday &&
                                       (now.TimeOfDay >= new TimeSpan(23, 55, 0));
            bool isWeekend = now.DayOfWeek == DayOfWeek.Saturday ||
                             now.DayOfWeek == DayOfWeek.Sunday;

            if (isFridayAfter1155PM || isWeekend)
            {
                return BadRequest("Booking is closed after Friday 11:55 PM until the end of weekend.");
            }

            var result = await _mediator.Send(new CreateBookingCommand(booking));
            return CreatedAtAction(nameof(GetBookingById), new { id = result.Id }, result);
        }


        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateBooking(int id, [FromBody] BookingDTO booking)
        {
            var result = await _mediator.Send(new UpdateBookingCommand(id, booking));
            if (!result)
                return NotFound("Booking not found or update failed.");
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBooking(int id)
        {
            var result = await _mediator.Send(new DeleteBookingCommand(id));
            if (!result)
                return NotFound("Booking not found.");
            return Ok(new { message = "Booking deleted successfully." });
        }

        [HttpGet("user/{userId}")]
        public async Task<ActionResult<BookingResponseDTO>> GetBookingByUserId(Guid userId)
        {
            var result = await _mediator.Send(new GetBookingByUserIdQuery(userId));
            if (result == null)
                return NotFound("Booking not found for the user.");
            return Ok(result);
        }
        [HttpPut("modify/{id}")]
        public async Task<ActionResult<ModifyBookingResponse>> ModifyBooking(int id, [FromBody] BookingDTO booking)
        {
            var result = await _mediator.Send(new ModifyBookingCommand { Id = id, Booking = booking });
            return result ? Ok(new ModifyBookingResponse { Success = true, Message = "Booking modified successfully." })
                         : NotFound(new ModifyBookingResponse { Success = false, Message = "Booking not found or modification failed." });
        }
    }
    
}
