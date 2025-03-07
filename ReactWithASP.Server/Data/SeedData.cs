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
                var adminName = "Admin";
                var mobileNumber = "1234567890";
                var address = "123 Admin Lane, Downtown City";
                var nodalPoint = "Yellow Blossom";
                var shiftType = ShiftType.Standard_Shifts; 

                try
                {
                    var dbContext = serviceProvider.GetRequiredService<ReactWithASPDbContext>(); 
                    var existingShift = await dbContext.Shifts
                        .Where(s => s.ShiftType == shiftType.ToString())
                        .FirstOrDefaultAsync(); 

                    if (existingShift == null)
                    {
                        logger.LogInformation($"Shift Type '{shiftType}' not found, creating a new one.");

                        existingShift = new Shift
                        {
                            ShiftType = shiftType.ToString(),                                                          // Default category 'Normal' for admin
                        };

                        dbContext.Shifts.Add(existingShift);
                        await dbContext.SaveChangesAsync(); 
                    }

                   
                    var user = await userManager.FindByEmailAsync(adminEmail);
                    if (user == null)
                    {
                        
                        user = new ApplicationUser
                        {
                            UserName = adminEmail,
                            Email = adminEmail,
                            Name = adminName,
                            MobileNumber = mobileNumber,
                            Address = address,
                            IsApproved = true,  
                            NodalPoint = nodalPoint,
                            ShiftType = shiftType,  
                            ShiftId = existingShift.Id   
                        };

                        var result = await userManager.CreateAsync(user, adminPassword);
                        if (result.Succeeded)
                        {
                            
                            if (!await roleManager.RoleExistsAsync("Admin"))
                            {
                                await roleManager.CreateAsync(new IdentityRole("Admin"));
                            }

                            await userManager.AddToRoleAsync(user, "Admin");
                            logger.LogInformation($"Admin user created successfully with email: {adminEmail}");
                        }
                        else
                        {
                           
                            foreach (var error in result.Errors)
                            {
                                logger.LogError($"Error creating admin user: {error.Description}");
                            }
                        }
                    }

                    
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
