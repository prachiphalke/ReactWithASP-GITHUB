using MediatR;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.DTO;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.Models;

namespace ReactWithASP.Server.CQRS.Commands.ShiftCommands
{
    public class AddShiftCommand : IRequest<ShiftResponse>
    {
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public string ShiftType { get; set; }

        public class AddShiftCommandHandler : IRequestHandler<AddShiftCommand, ShiftResponse>
        {
            private readonly IShiftRepository _shiftRepository;

            public AddShiftCommandHandler(IShiftRepository shiftRepository)
            {
                _shiftRepository = shiftRepository;
            }

            public async Task<ShiftResponse> Handle(AddShiftCommand request, CancellationToken cancellationToken)
            {
                var shift = new Shift
                {
                    ShiftType = request.ShiftType,
                    StartTime = request.StartTime,
                    EndTime = request.EndTime
                };

                await _shiftRepository.AddShiftAsync(shift);

                return new ShiftResponse
                {
                    ShiftType = shift.ShiftType,
                    StartTime = shift.StartTime,
                    EndTime = shift.EndTime,
                    Success = true,
                    Message = "Shift added successfully"
                };
            }
        }
    }
}
