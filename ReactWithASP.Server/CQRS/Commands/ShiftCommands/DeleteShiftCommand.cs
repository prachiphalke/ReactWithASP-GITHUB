using MediatR;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Commands.ShiftCommands
{
    public class DeleteShiftCommand : IRequest<string>
    {
        public int Id { get; set; }

        public class Handler : IRequestHandler<DeleteShiftCommand, string>
        {
            private readonly IShiftRepository _shiftRepository;

            public Handler(IShiftRepository shiftRepository)
            {
                _shiftRepository = shiftRepository;
            }

            public async Task<string> Handle(DeleteShiftCommand request, CancellationToken cancellationToken)
            {
                bool isDeleted = await _shiftRepository.DeleteShiftAsync(request.Id);

                return isDeleted ? "Shift deleted successfully." : "Shift not found or could not be deleted.";
            }
        }
    }
}
