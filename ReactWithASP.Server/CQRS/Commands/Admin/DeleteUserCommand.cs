using MediatR;
using ReactWithASP.Server.Repository.Interface;
using System.Threading;
using System.Threading.Tasks;

namespace ReactWithASP.Server.CQRS.Commands.Admin
{
    public class DeleteUserCommand : IRequest<bool>
    {
        public string UserId { get; }
      

        public DeleteUserCommand(string userId)
        {
            UserId = userId;
       
        }

        public class DeleteUserCommandHandler : IRequestHandler<DeleteUserCommand, bool>
        {
            private readonly IAdminRepository _adminRepository;

            public DeleteUserCommandHandler(IAdminRepository adminRepository)
            {
                _adminRepository = adminRepository;
            }

            public async Task<bool> Handle(DeleteUserCommand request, CancellationToken cancellationToken)
            {
                return await _adminRepository.DeleteUserAsync(request.UserId);

            }
        }
    }
}
