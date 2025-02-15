using MediatR;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Queries.Admin
{
    public class GetDashboardDataQuery : IRequest<GetDashboardDataResponse> { }

    public class GetDashboardDataHandler : IRequestHandler<GetDashboardDataQuery, GetDashboardDataResponse>
    {
        private readonly IAdminRepository _adminRepository;

        public GetDashboardDataHandler(IAdminRepository adminRepository)
        {
            _adminRepository = adminRepository;
        }

        public async Task<GetDashboardDataResponse> Handle(GetDashboardDataQuery request, CancellationToken cancellationToken)
        {
            return await _adminRepository.GetDashboardDataAsync();
        }
    }
}
