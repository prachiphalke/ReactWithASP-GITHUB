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
                var adminPassword = "Admin@12345";  // Consider moving to appsettings for better security
                var adminName = "Admin";
                var mobileNumber = "1234567890";
                var address = "123 Admin Lane, Downtown City";
                var nodalPoint = "Yellow Blossom";
                var shiftType = ShiftType.Standard_Shifts; // Default shift category for admin

                try
                {
                    var dbContext = serviceProvider.GetRequiredService<ReactWithASPDbContext>(); // Access DbContext
                    var existingShift = await dbContext.Shifts
                        .Where(s => s.ShiftType == shiftType.ToString())
                        .FirstOrDefaultAsync(); // Fetch the shift by category

                    // If no shift found for the given category, create a new shift
                    if (existingShift == null)
                    {
                        logger.LogInformation($"Shift Type '{shiftType}' not found, creating a new one.");

                        existingShift = new Shift
                        {
                            ShiftType = shiftType.ToString(), // Convert enum to string                                                          // Default category 'Normal' for admin
                        };

                        dbContext.Shifts.Add(existingShift);
                        await dbContext.SaveChangesAsync(); // Save to database
                    }

                    // Check if the admin user already exists
                    var user = await userManager.FindByEmailAsync(adminEmail);
                    if (user == null)
                    {
                        // Create admin user if it doesn't exist
                        user = new ApplicationUser
                        {
                            UserName = adminEmail,
                            Email = adminEmail,
                            Name = adminName,
                            MobileNumber = mobileNumber,
                            Address = address,
                            IsApproved = true,  // Admin is auto-approved
                            NodalPoint = nodalPoint,
                            ShiftType = shiftType,  // Add the Shift Category to the user
                            ShiftId = existingShift.Id   // Assign the existing shift ID to the admin user
                        };

                        var result = await userManager.CreateAsync(user, adminPassword);
                        if (result.Succeeded)
                        {
                            // Ensure that the Admin role exists, if not create it
                            if (!await roleManager.RoleExistsAsync("Admin"))
                            {
                                await roleManager.CreateAsync(new IdentityRole("Admin"));
                            }

                            await userManager.AddToRoleAsync(user, "Admin");
                            logger.LogInformation($"Admin user created successfully with email: {adminEmail}");
                        }
                        else
                        {
                            // Log error details if user creation failed
                            foreach (var error in result.Errors)
                            {
                                logger.LogError($"Error creating admin user: {error.Description}");
                            }
                        }
                    }

                    // Ensure the "User" role exists for other users
                    if (!await roleManager.RoleExistsAsync("User"))
                    {
                        await roleManager.CreateAsync(new IdentityRole("User"));
                    }

                    logger.LogInformation("Roles and admin user setup completed successfully.");
                }
                catch (Exception ex)
                {
                    logger.LogError($"An error occurred while seeding the database: {ex.Message}");
                }
            }
        }
    
}
