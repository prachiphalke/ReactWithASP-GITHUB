using MediatR;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;


namespace ReactWithASP.Server.CQRS.Commands.Admin
{
    public class RejectUserCommand : IRequest<RejectUserResponse>
    {
        public string UserId { get; set; }
        public string Reason { get; set; }
    }

    public class RejectUserHandler : IRequestHandler<RejectUserCommand, RejectUserResponse>
    {
        private readonly IAdminRepository _adminRepository;

        public RejectUserHandler(IAdminRepository adminRepository)
        {
            _adminRepository = adminRepository;
        }

        public async Task<RejectUserResponse> Handle(RejectUserCommand request, CancellationToken cancellationToken)
        {
            var result = await _adminRepository.RejectUserAsync(request.UserId, request.Reason);
            return new RejectUserResponse { Success = result, Message = result ? "User rejected successfully." : "Failed to reject user." };
        }
    }
}
