using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ReactWithASP.Server.Data;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repository.Interface;
using Microsoft.EntityFrameworkCore;


namespace ReactWithASP.Server.Repository.Implementation
{
    public class NodalPointRepository : INodalPointRepository
    {
        private readonly ReactWithASPDbContext _context;

        public NodalPointRepository(ReactWithASPDbContext context)
        {
            _context = context;
        }

        //Add Nodal Point
        public async Task<string> AddNodalPoint(NodalPoint nodalPoint)
        {
            if (nodalPoint == null)
                return "Invalid Nodal Point data.";

            await _context.NodalPoints.AddAsync(nodalPoint);
            await _context.SaveChangesAsync();
            return "Nodal Point added successfully.";
        }

        //Get All Nodal Points (Basic Model)
        public async Task<List<NodalPoint>> GetNodalPoints()
        {
            return await _context.NodalPoints.AsNoTracking().ToListAsync();
        }

        //Get All Nodal Points (DTO Response)
        public async Task<List<NodalPointResponse>> GetAllNodalPoints()
        {
            return await _context.NodalPoints
                .AsNoTracking()
                .Select(n => new NodalPointResponse
                {
                    Id = n.Id,
                    LocationName = n.LocationName
                })
                .ToListAsync();
        }

        //Get All Nodal Points (Alternative Async Version)
        public async Task<List<NodalPointResponse>> GetNodalPointsAsync()
        {
            return await _context.NodalPoints
                .AsNoTracking()
                .Select(n => new NodalPointResponse
                {
                    Id = n.Id,
                    LocationName = n.LocationName
                })
                .ToListAsync();
        }

        //Delete Nodal Point
        public async Task<string> DeleteNodalPoint(int id)
        {
            var nodalPoint = await _context.NodalPoints.FindAsync(id);
            if (nodalPoint == null)
                return "Nodal Point not found.";

            _context.NodalPoints.Remove(nodalPoint);
            await _context.SaveChangesAsync();
            return "Nodal Point deleted successfully.";
        }
    }
}
