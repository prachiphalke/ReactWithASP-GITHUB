using MediatR;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Commands.Admin
{
    public class UpdateBookingStatusCommand : IRequest<bool>
    {
        public int BookingId { get; set; }
        public string Status { get; set; }

        public UpdateBookingStatusCommand(int bookingId, string status)
        {
            BookingId = bookingId;
            Status = status;
        }
    }

    public class UpdateBookingStatusHandler : IRequestHandler<UpdateBookingStatusCommand, bool>
    {
        private readonly IAdminRepository _adminRepository;

        public UpdateBookingStatusHandler(IAdminRepository adminRepository)
        {
            _adminRepository = adminRepository;
        }

        public async Task<bool> Handle(UpdateBookingStatusCommand request, CancellationToken cancellationToken)
        {
            return await _adminRepository.UpdateBookingStatusAsync(request.BookingId, request.Status);
        }
    }
}
