using MediatR;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Repository.Interface;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;


namespace ReactWithASP.Server.CQRS.Queries.Admin
{
    public class GetAllEmployeesQuery : IRequest<List<GetAllEmployeesResponse>> { }

    public class GetAllEmployeesHandler : IRequestHandler<GetAllEmployeesQuery, List<GetAllEmployeesResponse>>
    {
        private readonly IAdminRepository _adminRepository;

        public GetAllEmployeesHandler(IAdminRepository adminRepository)
        {
            _adminRepository = adminRepository;
        }

        public async Task<List<GetAllEmployeesResponse>> Handle(GetAllEmployeesQuery request, CancellationToken cancellationToken)
        {
            return await _adminRepository.GetAllEmployeesAsync();
        }
    }
}
