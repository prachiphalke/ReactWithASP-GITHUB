using ReactWithASP.Server.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ReactWithASP.Server.Repository.Interface
{
    public interface IUserRepository
    {
        Task<ApplicationUser> GetByIdAsync(string userId);
        Task<List<ApplicationUser>> GetAllAsync();
        Task<List<ApplicationUser>> GetByApprovalStatusAsync(bool isApproved);
        Task AddAsync(ApplicationUser user);
        Task UpdateAsync(ApplicationUser user);
        Task SaveAsync();

        Task<ApplicationUser> GetByEmail(string email);
        Task UpdateUser(ApplicationUser user);

    }
}
