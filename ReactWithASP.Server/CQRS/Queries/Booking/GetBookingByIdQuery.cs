using MediatR;
using ReactWithASP.Server.DTOs;
using ReactWithASP.Server.Repositories.Interfaces;
using System.Threading;
using System.Threading.Tasks;

namespace ReactWithASP.Server.CQRS.Bookings
{
    public class GetBookingByIdQuery : IRequest<BookingResponseDTO>
    {
        public int Id { get; set; }

        public GetBookingByIdQuery(int id)
        {
            Id = id;
        }
    }

    public class GetBookingByIdHandler : IRequestHandler<GetBookingByIdQuery, BookingResponseDTO>
    {
        private readonly IBookingRepository _bookingRepository;

        public GetBookingByIdHandler(IBookingRepository bookingRepository)
        {
            _bookingRepository = bookingRepository;
        }

        public async Task<BookingResponseDTO> Handle(GetBookingByIdQuery request, CancellationToken cancellationToken)
        {
            var booking = await _bookingRepository.GetBookingByIdAsync(request.Id);

            if (booking == null) return null;

            return new BookingResponseDTO
            {
                Id = booking.Id,
                UserId = booking.UserId,
                NodalPointId = booking.NodalPointId,
                From = booking.From,
                To = booking.To,
                MondaySlotId = booking.MondaySlotId,
                TuesdaySlotId = booking.TuesdaySlotId,
                WednesdaySlotId = booking.WednesdaySlotId,
                ThursdaySlotId = booking.ThursdaySlotId,
                FridaySlotId = booking.FridaySlotId
            };
        }
    }
}
