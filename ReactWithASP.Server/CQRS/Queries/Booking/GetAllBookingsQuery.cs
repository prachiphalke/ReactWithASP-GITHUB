using MediatR;
using ReactWithASP.Server.DTOs;
using ReactWithASP.Server.Repositories.Interfaces;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace ReactWithASP.Server.CQRS.Bookings
{
    public class GetAllBookingsQuery : IRequest<List<BookingResponseDTO>> { }

    public class GetAllBookingsHandler : IRequestHandler<GetAllBookingsQuery, List<BookingResponseDTO>>
    {
        private readonly IBookingRepository _bookingRepository;

        public GetAllBookingsHandler(IBookingRepository bookingRepository)
        {
            _bookingRepository = bookingRepository;
        }

        public async Task<List<BookingResponseDTO>> Handle(GetAllBookingsQuery request, CancellationToken cancellationToken)
        {
            var bookings = await _bookingRepository.GetAllBookingsAsync();

            // Map Booking to BookingResponseDTO
            var bookingResponses = bookings.Select(b => new BookingResponseDTO
            {
                Id = b.Id,
                UserId = b.UserId,
                NodalPointId = b.NodalPointId,
                From = b.From,
                To = b.To,
                MondaySlotId = b.MondaySlotId,
                TuesdaySlotId = b.TuesdaySlotId,
                WednesdaySlotId = b.WednesdaySlotId,
                ThursdaySlotId = b.ThursdaySlotId,
                FridaySlotId = b.FridaySlotId
            }).ToList();

            return bookingResponses;
        }
    }
}
