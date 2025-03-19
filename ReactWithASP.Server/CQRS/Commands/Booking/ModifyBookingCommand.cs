using MediatR;
using ReactWithASP.Server.DTOs;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repositories.Interfaces;

namespace ReactWithASP.Server.CQRS.Bookings
{
    public class ModifyBookingCommand : IRequest<bool>
    {
        public int Id { get; set; } // Booking ID to modify
        public BookingDTO Booking { get; set; } // Updated booking data
    }

    public class ModifyBookingCommandHandler : IRequestHandler<ModifyBookingCommand, bool>
    {
        private readonly IBookingRepository _bookingRepository;

        public ModifyBookingCommandHandler(IBookingRepository bookingRepository)
        {
            _bookingRepository = bookingRepository;
        }

        public async Task<bool> Handle(ModifyBookingCommand request, CancellationToken cancellationToken)
        {
            // Convert BookingDTO to Booking entity
            var booking = new Booking
            {
                UserId = request.Booking.UserId,
                From = request.Booking.From,
                To = request.Booking.To,
                MondaySlotId = request.Booking.MondaySlotId,
                TuesdaySlotId = request.Booking.TuesdaySlotId,
                WednesdaySlotId = request.Booking.WednesdaySlotId,
                ThursdaySlotId = request.Booking.ThursdaySlotId,
                FridaySlotId = request.Booking.FridaySlotId
            };

            // Call the repository to update the booking
            return await _bookingRepository.UpdateBookingAsync(request.Id, booking);
        }
    }
}