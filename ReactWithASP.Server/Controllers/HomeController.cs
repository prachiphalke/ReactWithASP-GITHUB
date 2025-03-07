using Microsoft.AspNetCore.Mvc;

namespace ReactWithASP.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class HomeController : ControllerBase
    {
       
        [HttpGet]
        public IActionResult Get()
        {
            return Ok(new
            {
                Message = "Welcome to CabRosterApp",
                Version = "1.0.0",
                DocumentationUrl = "https://your-docs-link.com",
                Timestamp = DateTime.UtcNow 
            });
        }
    }
}
