using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ReactWithASP.Server.Repository.Interface
{
    public interface INodalPointRepository
    {
        Task<string> AddNodalPoint(NodalPoint nodalPoint);
        Task<List<NodalPoint>> GetNodalPoints();
        Task<string> DeleteNodalPoint(int id);
        Task<List<NodalPointResponse>> GetAllNodalPoints();
        Task<List<NodalPointResponse>> GetNodalPointsAsync();

    }
}
