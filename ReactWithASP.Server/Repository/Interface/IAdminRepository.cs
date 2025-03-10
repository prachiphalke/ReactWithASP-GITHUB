using System.Collections.Generic;
using System.Threading.Tasks;
using ReactWithASP.Server.DTO;


namespace ReactWithASP.Server.Repository.Interface
{
    public interface IAdminRepository
    {
        Task<List<PendingCabBookingResponse>> GetPendingCabBookingsAsync();
        Task<bool> ApproveUserAsync(string userId);
        Task<bool> RejectUserAsync(string userId, string reason);
        Task<List<GetAllEmployeesResponse>> GetAllEmployeesAsync();  
        Task<GetDashboardDataResponse> GetDashboardDataAsync();
        Task<bool> UpdateBookingStatusAsync(int bookingId, string status);
        Task<GetAllUsersResponse> GetAllUsersAsync();
        
        Task<bool> DeleteUserAsync(string userId);


    }
}
