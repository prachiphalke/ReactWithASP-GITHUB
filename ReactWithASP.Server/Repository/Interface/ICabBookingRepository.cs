using ReactWithASP.Server.CQRS.Commands.CabBooking;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Models;

namespace ReactWithASP.Server.Repository.Interface
{
    public interface ICabBookingRepository
    {
        Task<bool> AnyBookingConflict(string userId, int shiftType, DateOnly bookingDate);
        Task<CabBookingResponseDTO> AddBookingsAsync(IEnumerable<CabBooking> bookings);
        Task<CabBooking> GetBookingByIdAsync(int bookingId);
        Task<CabBookingResponseDTO> DeleteBookingAsync(int bookingId);
        Task<CabBookingResponseDTO> BookDateRangeAsync(BookDateRangeCommand command);
        Task<IEnumerable<CabBooking>> GetBookingsByUserIdAsync(string userId);
        Task<CabBookingResponseDTO> GetBookingStatusAsync(int bookingId);
        Task<IEnumerable<CabBooking>> GetAllBookingsAsync();
        Task<CabBookingResponseDTO> BookCabAsync(BookCabCommand command);
        Task<CalendarAvailabilityDTO> GetCalendarAvailabilityAsync(int shiftId);
    }
}
