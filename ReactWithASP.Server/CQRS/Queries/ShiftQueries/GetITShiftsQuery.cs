using MediatR;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.DTO;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;


namespace ReactWithASP.Server.CQRS.Queries.ShiftQueries
{
    public class GetITShiftsQuery : IRequest<List<ShiftDTO>>
    {
        public class GetITShiftsQueryHandler : IRequestHandler<GetITShiftsQuery, List<ShiftDTO>>
        {
            private readonly IShiftRepository _shiftRepository;

            public GetITShiftsQueryHandler(IShiftRepository shiftRepository)
            {
                _shiftRepository = shiftRepository;
            }

            public async Task<List<ShiftDTO>> Handle(GetITShiftsQuery request, CancellationToken cancellationToken)
            {
                var shifts = await _shiftRepository.GetITShiftsAsync();

                return shifts.Select(s => new ShiftDTO
                {
                    Id = s.Id,
                    ShiftType = s.ShiftType,
                    StartTime = s.StartTime,
                    EndTime = s.EndTime
                }).ToList();
            }
        }
    }
}
