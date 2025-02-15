using ReactWithASP.Server.Data;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repository.Interface;
using Microsoft.EntityFrameworkCore;



namespace ReactWithASP.Server.Repository.Implementation
{
    public class ShiftRepository : IShiftRepository
    {
        private readonly ReactWithASPDbContext _context;

        public ShiftRepository(ReactWithASPDbContext context)
        {
            _context = context;
        }

        public async Task<string> AddShiftAsync(Shift shift)
        {
            _context.Shifts.Add(shift);
            await _context.SaveChangesAsync();
            return "Shift added successfully.";
        }

        public async Task<List<Shift>> GetAllShiftsAsync()
        {
            return await _context.Shifts.ToListAsync();
        }

        public async Task<List<Shift>> GetITShiftsAsync()
        {
            return await _context.Shifts
                .Where(s => s.ShiftType.ToLower() == "it")
                .ToListAsync();
        }

        public async Task<List<Shift>> GetNormalShiftsAsync()
        {
            return await _context.Shifts
                .Where(s => s.ShiftType.ToLower() == "normal")
                .ToListAsync();
        }


        public async Task<bool> DeleteShiftAsync(int id)
        {
            var shift = await _context.Shifts.FindAsync(id);
            if (shift == null)
            {
                return false; // Instead of returning a string, return false
            }

            _context.Shifts.Remove(shift);
            await _context.SaveChangesAsync();
            return true; // Instead of returning a string, return true
        }
    }
}
