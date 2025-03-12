using MediatR;
using ReactWithASP.Server.DTOs;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repositories.Interfaces;
using System.Threading;
using System.Threading.Tasks;

namespace ReactWithASP.Server.CQRS.Bookings
{
    public class UpdateBookingCommand : IRequest<bool>
    {
        public int Id { get; set; }
        public BookingDTO Booking { get; set; }

        public UpdateBookingCommand(int id, BookingDTO booking)
        {
            Id = id;
            Booking = booking;
        }

        public class UpdateBookingCommandHandler : IRequestHandler<UpdateBookingCommand, bool>
        {
            private readonly IBookingRepository _bookingRepository;

            public UpdateBookingCommandHandler(IBookingRepository bookingRepository)
            {
                _bookingRepository = bookingRepository;
            }

            public async Task<bool> Handle(UpdateBookingCommand request, CancellationToken cancellationToken)
            {
                var booking = new Booking
                {
                    Id = request.Id,
                    UserId = request.Booking.UserId,
                    NodalPointId = request.Booking.NodalPointId,
                    From = request.Booking.From,
                    To = request.Booking.To,
                    MondaySlotId = request.Booking.MondaySlotId,
                    TuesdaySlotId = request.Booking.TuesdaySlotId,
                    WednesdaySlotId = request.Booking.WednesdaySlotId,
                    ThursdaySlotId = request.Booking.ThursdaySlotId,
                    FridaySlotId = request.Booking.FridaySlotId
                };

                return await _bookingRepository.UpdateBookingAsync(request.Id, booking);
            }
        }
    }
}
