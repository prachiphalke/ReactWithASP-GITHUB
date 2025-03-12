using MediatR;
using ReactWithASP.Server.DTOs;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repositories.Interfaces;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.DTO;




namespace ReactWithASP.Server.CQRS.Bookings
{
    public class CreateBookingCommand : IRequest<BookingResponseDTO>
    {
        public BookingDTO Booking { get; set; }

        public CreateBookingCommand(BookingDTO booking)
        {
            Booking = booking;
        }
    }

    public class CreateBookingHandler : IRequestHandler<CreateBookingCommand, BookingResponseDTO>
    {
        private readonly IBookingRepository _bookingRepository;

        public CreateBookingHandler(IBookingRepository bookingRepository)
        {
            _bookingRepository = bookingRepository;
        }

        public async Task<BookingResponseDTO> Handle(CreateBookingCommand request, CancellationToken cancellationToken)
        {
            var bookingEntity = new Booking
            {
                UserId = request.Booking.UserId,             
                From = request.Booking.From,
                To = request.Booking.To,
                MondaySlotId = request.Booking.MondaySlotId == 0 ? null : request.Booking.MondaySlotId,
                TuesdaySlotId = request.Booking.TuesdaySlotId == 0 ? null : request.Booking.TuesdaySlotId,
                WednesdaySlotId = request.Booking.WednesdaySlotId == 0 ? null : request.Booking.WednesdaySlotId,
                ThursdaySlotId = request.Booking.ThursdaySlotId == 0 ? null : request.Booking.ThursdaySlotId,
                FridaySlotId = request.Booking.FridaySlotId == 0 ? null : request.Booking.FridaySlotId
            };

            var createdBooking = await _bookingRepository.CreateBookingAsync(bookingEntity);

            if (createdBooking == null)  // Ensure repository returns Booking, not bool
            {
                throw new Exception("Failed to create booking.");
            }

            return new BookingResponseDTO
            {
                Id = createdBooking.Id,
                UserId = createdBooking.UserId,
                From = createdBooking.From,
                To = createdBooking.To,
                MondaySlotId = createdBooking.MondaySlotId,
                TuesdaySlotId = createdBooking.TuesdaySlotId,
                WednesdaySlotId = createdBooking.WednesdaySlotId,
                ThursdaySlotId = createdBooking.ThursdaySlotId,
                FridaySlotId = createdBooking.FridaySlotId
            };
        }
    }
}
