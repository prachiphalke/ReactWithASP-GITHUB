using MediatR;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading.Tasks;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.CQRS.Commands;
using ReactWithASP.Server.CQRS.Queries;
using ReactWithASP.Server.CQRS.Commands.NodalPoint;
using ReactWithASP.Server.CQRS.Queries.NodalPoint;

namespace ReactWithASP.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NodalPointController : ControllerBase
    {
        private readonly IMediator _mediator;

        public NodalPointController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost("add-nodal-point")]
        public async Task<IActionResult> AddNodalPoint([FromBody] AddNodalPointCommand command)
        {
            var result = await _mediator.Send(command);
            return Ok(new { Message = result });
        }

        //[HttpGet("get-nodal-points")]
        [HttpGet(Name = "GetWeatherForecast")]
        public async Task<IActionResult> GetNodalPoints()
        {
            var result = await _mediator.Send(new GetNodalPointsQuery());
            return Ok(result);
        }

        [HttpDelete("delete-nodal-point/{id}")]
        public async Task<IActionResult> DeleteNodalPoint(int id)
        {
            var result = await _mediator.Send(new DeleteNodalPointCommand { Id = id });
            return Ok(new { Message = result });
        }
    }
}
