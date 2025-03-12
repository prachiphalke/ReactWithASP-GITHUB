using MediatR;
using Microsoft.AspNetCore.Mvc;
using ReactWithASP.Server.CQRS.Commands.TimeSlot;
using ReactWithASP.Server.CQRS.Queries.TimeSlot;
using ReactWithASP.Server.DTO;

namespace ReactWithASP.Server.Controllers
{
    [ApiController]
    [Route("api/timeslot")]
    public class TimeSlotController : ControllerBase
    {
        private readonly IMediator _mediator;

        public TimeSlotController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _mediator.Send(new GetAllTimeSlotsQuery());
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> AddTimeSlot([FromBody] AddTimeSlotCommand command)
        {
            if (command == null)
                return BadRequest("Invalid request data.");

            var result = await _mediator.Send(command);
            return Ok(result);
        }


        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTimeSlot(int id)
        {
            var isDeleted = await _mediator.Send(new DeleteTimeSlotCommand { Id = id });

            if (!isDeleted)
            {
                return NotFound(new { Message = "Time slot not found." });
            }

            return Ok(new { Message = "Time slot deleted successfully!" });
        }

    }

}
