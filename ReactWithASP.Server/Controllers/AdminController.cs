using MediatR;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using ReactWithASP.Server.CQRS.Queries.Admin;
using ReactWithASP.Server.CQRS.Commands.Admin;
using Newtonsoft.Json;
using Microsoft.AspNetCore.Authorization;

namespace ReactWithASP.Server.Controllers
{
    [Route("api/[controller]")]
  
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly IMediator _mediator;

        public AdminController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet("cab-bookings/pending")]
        public async Task<IActionResult> GetPendingCabBookings()
        {
            var result = await _mediator.Send(new GetPendingCabBookingsQuery());

            if (result == null || result.Count == 0)
            {
                return NotFound(new { Message = "No pending cab bookings found." });
            }

            return Ok(result);
        }

        [HttpPost("approve-user")]
        public async Task<IActionResult> ApproveUser([FromBody] ApproveUserCommand command)
        {
            var result = await _mediator.Send(command);
            if (!result) return NotFound("User not found");

            return Ok("User approved successfully");
        }

        [HttpPost("reject-user")]
        public async Task<IActionResult> RejectUser([FromBody] RejectUserCommand command)
        {
            var result = await _mediator.Send(command);
            if (result.Success)
                return Ok(result);
            return BadRequest(result);
        }

        [HttpGet("GetAllEmployees")]
        public async Task<IActionResult> GetAllEmployees()
        {
            var employees = await _mediator.Send(new GetAllEmployeesQuery());
            return Ok(employees);
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboardData()
        {
            var result = await _mediator.Send(new GetDashboardDataQuery());
            return Ok(result);
        }

        [HttpPut("admin/cab-bookings/{id}/status")]
        public async Task<IActionResult> UpdateBookingStatusByAdmin(int id, [FromBody] string status)
        {
            var result = await _mediator.Send(new UpdateBookingStatusCommand(id, status));

            if (!result)
            {
                return BadRequest(new { Error = "Invalid booking ID or status." });
            }

            return Ok(new { Message = $"Booking status updated to {status}.", BookingId = id });
        }

        [HttpGet("get-all-users")]
       
        public async Task<IActionResult> GetAllUsers()
        {
            var result = await _mediator.Send(new GetAllUsersQuery());
            return Ok(result);
        }

        [HttpDelete("delete-user/{userId}")]
        public async Task<IActionResult> DeleteUser(string userId)
        {
            var result = await _mediator.Send(new DeleteUserCommand(userId));
            if (!result) return NotFound("User not found");

            return Ok("Rejected User deleted successfully");
        }




    }
}
