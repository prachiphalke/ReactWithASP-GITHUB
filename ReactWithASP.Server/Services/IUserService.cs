using System.Threading.Tasks;

namespace ReactWithASP.Server.Services
{
    public interface IUserService
    {
        Task<string> GetUserId();  // ✅ Change from Task<int> to Task<string>
    }

}
