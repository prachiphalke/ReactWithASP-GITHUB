using MediatR;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.DTO;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace ReactWithASP.Server.CQRS.Queries.ShiftQueries
{
    public class GetAllShiftsQuery : IRequest<List<ShiftDTO>>
    {
        public class GetAllShiftsQueryHandler : IRequestHandler<GetAllShiftsQuery, List<ShiftDTO>>
        {
            private readonly IShiftRepository _shiftRepository;

            public GetAllShiftsQueryHandler(IShiftRepository shiftRepository)
            {
                _shiftRepository = shiftRepository;
            }

            public async Task<List<ShiftDTO>> Handle(GetAllShiftsQuery request, CancellationToken cancellationToken)
            {
                var shifts = await _shiftRepository.GetAllShiftsAsync();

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
