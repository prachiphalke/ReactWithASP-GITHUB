using ReactWithASP.Server.Models;

namespace ReactWithASP.Server.Repository.Interface
{
    public interface IShiftRepository
    {
        Task<string> AddShiftAsync(Shift shift);  // Updated to match async convention
        Task<List<Shift>> GetAllShiftsAsync();    // Added Async suffix for consistency
        Task<List<Shift>> GetITShiftsAsync();     // Added Async suffix for consistency
        Task<List<Shift>> GetNormalShiftsAsync(); // Added Async suffix for consistency
        Task<bool> DeleteShiftAsync(int id);  // Change return type from string to bool
    }
}
