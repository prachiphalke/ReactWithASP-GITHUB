using ReactWithASP.Server.CQRS.Commands.ShiftCommands;
using ReactWithASP.Server.CQRS.Queries.ShiftQueries;
using Microsoft.AspNetCore.Mvc;
using MediatR;


namespace ReactWithASP.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ShiftsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ShiftsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost("add-shift")]
        public async Task<IActionResult> AddShift([FromBody] AddShiftCommand command)
        {
            var result = await _mediator.Send(command);
            return Ok(result);
        }


        [HttpGet("get-all-shifts")]
        public async Task<IActionResult> GetAllShifts()
        {
            var result = await _mediator.Send(new GetAllShiftsQuery());
            return Ok(result);
        }

        [HttpGet("get-it-shifts")]
        public async Task<IActionResult> GetITShifts()
        {
            var result = await _mediator.Send(new GetITShiftsQuery());
            return Ok(result);
        }

        [HttpGet("get-normal-shifts")]
        public async Task<IActionResult> GetNormalShifts()
        {
            var result = await _mediator.Send(new GetNormalShiftsQuery());
            return Ok(result);
        }

        [HttpDelete("delete-shift/{id}")]
        public async Task<IActionResult> DeleteShift(int id)
        {
            var result = await _mediator.Send(new DeleteShiftCommand { Id = id });
            return Ok(new { message = result });
        }
    }
}
