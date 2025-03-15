using MediatR;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using ReactWithASP.Server.CQRS.Commands.Login;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.CQRS.Commands.Login.Admin;


namespace ReactWithASP.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LoginController : ControllerBase
    {
        private readonly IMediator _mediator;

        public LoginController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginCommand command)
        {
            var result = await _mediator.Send(command);
            if (result == null)
                return Unauthorized("Invalid credentials or access not granted.");

            return Ok(result);
        }
    }
}
