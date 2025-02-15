using MediatR;
using ReactWithASP.Server.Repository.Interface;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.DTO;

namespace ReactWithASP.Server.CQRS.Queries.Admin
{
    public class GetPendingCabBookingsQuery : IRequest<List<PendingCabBookingResponse>>
    {
    }

    public class GetPendingCabBookingsHandler : IRequestHandler<GetPendingCabBookingsQuery, List<PendingCabBookingResponse>>
    {
        private readonly IAdminRepository _adminRepository;

        public GetPendingCabBookingsHandler(IAdminRepository adminRepository)
        {
            _adminRepository = adminRepository;
        }

        public async Task<List<PendingCabBookingResponse>> Handle(GetPendingCabBookingsQuery request, CancellationToken cancellationToken)
        {
            return await _adminRepository.GetPendingCabBookingsAsync();
        }
    }
}
