using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ReactWithASP.Server.Data;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.DTO;


namespace ReactWithASP.Server.Repository.Implementation
{
    public class UserRepository : IUserRepository
    {
        private readonly ReactWithASPDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public UserRepository(ReactWithASPDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        public async Task<ApplicationUser> GetByIdAsync(string userId)
        {
            return await _userManager.FindByIdAsync(userId);
        }

        public async Task<List<ApplicationUser>> GetAllAsync()
        {
            return await _userManager.Users.ToListAsync();
        }

        public async Task<List<ApplicationUser>> GetByApprovalStatusAsync(bool isApproved)
        {
            return await _userManager.Users.Where(user => user.IsApproved == isApproved).ToListAsync();
        }

        public async Task AddAsync(ApplicationUser user)
        {
            await _userManager.CreateAsync(user);
        }

        public async Task UpdateAsync(ApplicationUser user)
        {
            await _userManager.UpdateAsync(user);
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }

        public async Task<List<UserResponseDTO>> GetAllUsers()
        {
            return await _context.Users
                .Select(u => new UserResponseDTO
                {
                    UserId = u.Id,  
                    Name = u.Name,
                    Email = u.Email,
                    MobileNumber = u.MobileNumber,
                    Address = u.Address,
                    NodalPoint = u.NodalPoint,
                    //ShiftType = u.ShiftType
                })
                .ToListAsync();
        }


        public async Task<ApplicationUser> GetByEmail(string email)
        {
            return await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
        }

        public async Task UpdateUser(ApplicationUser user)
        {
            _context.Users.Update(user);
            await _context.SaveChangesAsync();
        }       

    }
}
