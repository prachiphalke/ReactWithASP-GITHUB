using ReactWithASP.Server.Models;
using System.Threading.Tasks;
using ReactWithASP.Server.Models;

namespace ReactWithASP.Server.Repository.Interface
{
    public interface ILoginRepository
    {
        Task<ApplicationUser> AuthenticateUser(string email, string password);
    }
}
