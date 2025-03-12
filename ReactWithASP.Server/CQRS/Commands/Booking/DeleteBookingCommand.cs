using MediatR;
using ReactWithASP.Server.Repositories.Interfaces;

namespace ReactWithASP.Server.CQRS.Bookings
{
    public class DeleteBookingCommand : IRequest<bool>
    {
        public int Id { get; set; }

        public DeleteBookingCommand(int id)
        {
            Id = id;
        }
    }

    public class DeleteBookingHandler : IRequestHandler<DeleteBookingCommand, bool>
    {
        private readonly IBookingRepository _bookingRepository;

        public DeleteBookingHandler(IBookingRepository bookingRepository)
        {
            _bookingRepository = bookingRepository;
        }

        public async Task<bool> Handle(DeleteBookingCommand request, CancellationToken cancellationToken)
        {
            return await _bookingRepository.DeleteBookingAsync(request.Id);
        }
    }
}
