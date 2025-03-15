using ReactWithASP.Server.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace ReactWithASP.Server.Data
{
    public static class SeedData
    {
        public static async Task Initialize(IServiceProvider serviceProvider,
    UserManager<ApplicationUser> userManager,
    RoleManager<IdentityRole> roleManager,
    ILogger logger)
        {
            var adminEmail = "admin@gmail.com";
            var adminPassword = "Admin@12345";

            try
            {
                var dbContext = serviceProvider.GetRequiredService<ReactWithASPDbContext>();

                // Check if the admin already exists in the Admins table
                var admin = await dbContext.Admins.FirstOrDefaultAsync(a => a.Email == adminEmail);
                if (admin == null)
                {
                    // Create a new admin
                    admin = new Admin
                    {
                        Email = adminEmail,
                        PasswordHash = HashPassword(adminPassword), // Hash the password
                        IsApproved = true
                    };

                    dbContext.Admins.Add(admin);
                    await dbContext.SaveChangesAsync();
                    logger.LogInformation("Admin user created successfully in the Admins table.");
                }

                // Ensure the "Admin" role exists in AspNetRoles
                if (!await roleManager.RoleExistsAsync("Admin"))
                {
                    await roleManager.CreateAsync(new IdentityRole("Admin"));
                }

                logger.LogInformation("Roles and admin user setup completed successfully.");
            }
            catch (Exception ex)
            {
                logger.LogError($"An error occurred while seeding the database: {ex.Message}");
            }
        }

        // Helper method to hash the password
        private static string HashPassword(string password)
        {
            return new PasswordHasher<Admin>().HashPassword(null, password);
        }
    }
}