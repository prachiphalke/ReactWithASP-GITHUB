using ReactWithASP.Server.Models;

namespace ReactWithASP.Server.Repository.Interface
{
    public interface ITimeSlotRepository
    {
        Task<IEnumerable<TimeSlot>> GetAllTimeSlotsAsync();
        Task<TimeSlot> GetTimeSlotByIdAsync(int id);
        Task<TimeSlot> AddTimeSlotAsync(TimeSlot timeSlot);
        Task<bool> DeleteTimeSlotAsync(int id);
    }
}
