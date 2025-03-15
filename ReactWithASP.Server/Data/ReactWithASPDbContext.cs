using ReactWithASP.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Collections.Generic;
using System.Reflection.Emit;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;



namespace ReactWithASP.Server.Data
{
    public class ReactWithASPDbContext : IdentityDbContext<ApplicationUser>
    {
        private readonly ILogger<ReactWithASPDbContext> _logger;

        public ReactWithASPDbContext(DbContextOptions<ReactWithASPDbContext> options, ILogger<ReactWithASPDbContext> logger)
            : base(options)
        {
            _logger = logger;
        }
        public DbSet<Admin> Admins { get; set; }
        public DbSet<Shift> Shifts { get; set; }
        public DbSet<CabBooking> CabBookings { get; set; }
        public DbSet<NodalPoint> NodalPoints { get; set; }
        public DbSet<ProfileUpdateRequest> ProfileUpdateRequests { get; set; }
        public DbSet<OtpDetails> OtpDetails { get; set; }
        public DbSet<TimeSlot> TimeSlots { get; set; }
        public DbSet<Booking> Bookings { get; set; }



        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

          
            modelBuilder.Entity<Shift>().HasData(
            
          
            new Shift { Id = 1, ShiftType = "Normal", StartTime = new DateTime(2024, 1, 1, 10, 0, 0), EndTime = new DateTime(2024, 1, 1, 19, 0, 0) },
            new Shift { Id = 2, ShiftType = "Normal", StartTime = new DateTime(2024, 1, 1, 12, 0, 0), EndTime = new DateTime(2024, 1, 1, 21, 0, 0) },
            new Shift { Id = 3, ShiftType = "Normal", StartTime = new DateTime(2024, 1, 1, 16, 0, 0), EndTime = new DateTime(2024, 1, 1, 1, 0, 0) },
            new Shift { Id = 4, ShiftType = "Normal", StartTime = new DateTime(2024, 1, 1, 18, 0, 0), EndTime = new DateTime(2024, 1, 1, 3, 0, 0) },

           
            new Shift { Id = 5, ShiftType = "IT", StartTime = new DateTime(2024, 1, 1, 22, 0, 0), EndTime = new DateTime(2024, 1, 1, 8, 0, 0) },
            new Shift { Id = 6, ShiftType = "IT", StartTime = new DateTime(2024, 1, 1, 0, 0, 0), EndTime = new DateTime(2024, 1, 1, 9, 0, 0) }
            );

            _logger.LogInformation("Seed data for shifts completed.");

           

            modelBuilder.Entity<CabBooking>()
                .HasOne(cb => cb.Shift)
                .WithMany()
                .HasForeignKey(cb => cb.ShiftId)
                .OnDelete(DeleteBehavior.Restrict); 

            modelBuilder.Entity<CabBooking>()
                .HasOne(cb => cb.User)
                .WithMany()
                .HasForeignKey(cb => cb.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<CabBooking>()
                .HasOne(cb => cb.NodalPoint)
                .WithMany()
                .HasForeignKey(cb => cb.NodalPointId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Admin>(entity =>
            {
                entity.HasKey(a => a.Id);
                entity.Property(a => a.Email).IsRequired();
                entity.Property(a => a.PasswordHash).IsRequired();
                entity.Property(a => a.IsApproved).HasDefaultValue(true);
            });


            modelBuilder.Entity<OtpDetails>()
            .HasKey(o => o.Id);
        }
    }
}
