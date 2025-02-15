using MediatR;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.DTO;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace ReactWithASP.Server.CQRS.Queries.ShiftQueries
{
    public class GetNormalShiftsQuery : IRequest<List<ShiftDTO>>
    {
        public class GetNormalShiftsQueryHandler : IRequestHandler<GetNormalShiftsQuery, List<ShiftDTO>>
        {
            private readonly IShiftRepository _shiftRepository;

            public GetNormalShiftsQueryHandler(IShiftRepository shiftRepository)
            {
                _shiftRepository = shiftRepository;
            }

            public async Task<List<ShiftDTO>> Handle(GetNormalShiftsQuery request, CancellationToken cancellationToken)
            {
                var shifts = await _shiftRepository.GetNormalShiftsAsync();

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
