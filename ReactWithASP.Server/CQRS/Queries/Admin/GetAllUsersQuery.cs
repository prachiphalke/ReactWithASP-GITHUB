using MediatR;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Repository.Interface;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace ReactWithASP.Server.CQRS.Queries.Admin
{
    public class GetAllUsersQuery : IRequest<GetAllUsersResponse> { }

    public class GetAllUsersHandler : IRequestHandler<GetAllUsersQuery, GetAllUsersResponse>
    {
        private readonly IAdminRepository _adminRepository;

        public GetAllUsersHandler(IAdminRepository adminRepository)
        {
            _adminRepository = adminRepository;
        }

        public async Task<GetAllUsersResponse> Handle(GetAllUsersQuery request, CancellationToken cancellationToken)
        {
            return await _adminRepository.GetAllUsersAsync();
        }
    }
}
