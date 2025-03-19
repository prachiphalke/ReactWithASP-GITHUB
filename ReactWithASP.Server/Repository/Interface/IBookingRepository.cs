using ReactWithASP.Server.DTOs;
using ReactWithASP.Server.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ReactWithASP.Server.Repositories.Interfaces
{
    public interface IBookingRepository
    {
        Task<List<Booking>> GetAllBookingsAsync();
        Task<Booking> GetBookingByIdAsync(int id);
        Task<Booking> GetBookingByUserAndWeekAsync(string userId, DateOnly from, DateOnly to);
        Task<Booking> CreateBookingAsync(Booking booking);
        Task<bool> UpdateBookingAsync(int id, Booking booking);
        Task<bool> DeleteBookingAsync(int id);
        Task<BookingResponseDTO> GetBookingByUserId(Guid userId);
    }
}