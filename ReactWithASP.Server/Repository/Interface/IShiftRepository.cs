using ReactWithASP.Server.Models;

namespace ReactWithASP.Server.Repository.Interface
{
    public interface IShiftRepository
    {
        Task<string> AddShiftAsync(Shift shift);  
        Task<List<Shift>> GetAllShiftsAsync();    
        Task<List<Shift>> GetITShiftsAsync();    
        Task<List<Shift>> GetNormalShiftsAsync(); 
        Task<bool> DeleteShiftAsync(int id); 
    }
}
