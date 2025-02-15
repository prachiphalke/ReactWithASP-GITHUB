using MediatR;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Commands.Admin
{
    public class ApproveUserCommand : IRequest<bool>
    {
        public string UserId { get; set; }

        public ApproveUserCommand(string userId)
        {
            UserId = userId;
        }

        public class ApproveUserHandler : IRequestHandler<ApproveUserCommand, bool>
        {
            private readonly IAdminRepository _adminRepository;

            public ApproveUserHandler(IAdminRepository adminRepository)
            {
                _adminRepository = adminRepository;
            }

            public async Task<bool> Handle(ApproveUserCommand request, CancellationToken cancellationToken)
            {
                return await _adminRepository.ApproveUserAsync(request.UserId);
            }
        }
    }
}
