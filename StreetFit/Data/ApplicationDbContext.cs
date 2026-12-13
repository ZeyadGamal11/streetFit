using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using StreetFit.Models;

namespace StreetFit.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<GymProfile> Gyms { get; set; }
    public DbSet<TrainerProfile> Trainers { get; set; }
    public DbSet<Availability> Availabilities { get; set; }
    public DbSet<Booking> Bookings { get; set; }
    public DbSet<StoreProduct> Products { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<Review> Reviews { get; set; }
    public DbSet<Subscription> Subscriptions { get; set; }
    public DbSet<Complaint> Complaints { get; set; }
    public DbSet<Skill> Skills { get; set; }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // ApplicationUser relationships
        builder.Entity<ApplicationUser>()
            .HasOne(u => u.OwnedGym)
            .WithOne(g => g.Owner)
            .HasForeignKey<GymProfile>(g => g.OwnerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Entity<ApplicationUser>()
            .HasOne(u => u.TrainerProfile)
            .WithOne(t => t.User)
            .HasForeignKey<TrainerProfile>(t => t.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Gym and Trainer relationship (One to Many, GymTrainers)
        builder.Entity<TrainerProfile>()
            .HasOne(t => t.Gym)
            .WithMany(g => g.GymTrainers)
            .HasForeignKey(t => t.GymId)
            .OnDelete(DeleteBehavior.SetNull); // Nullable GymId

        // Skill relationship
        builder.Entity<Skill>()
            .HasOne(s => s.TrainerProfile)
            .WithMany(t => t.Skills)
            .HasForeignKey(s => s.TrainerProfileId)
            .OnDelete(DeleteBehavior.Cascade);

        // Booking relationships
        builder.Entity<Booking>()
            .HasOne(b => b.User)
            .WithMany(u => u.Bookings)
            .HasForeignKey(b => b.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Entity<Booking>()
            .HasOne(b => b.Trainer)
            .WithMany(t => t.Bookings)
            .HasForeignKey(b => b.TrainerId)
            .OnDelete(DeleteBehavior.Restrict);

        // Order relationships
        builder.Entity<Order>()
            .HasOne(o => o.User)
            .WithMany(u => u.Orders)
            .HasForeignKey(o => o.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // Review relationships
        builder.Entity<Review>()
            .HasOne(r => r.Reviewer)
            .WithMany(u => u.Reviews)
            .HasForeignKey(r => r.ReviewerId)
            .OnDelete(DeleteBehavior.Cascade);

        // Subscription relationship
        builder.Entity<Subscription>()
            .HasOne(s => s.User)
            .WithMany(u => u.Subscriptions)
            .HasForeignKey(s => s.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // Complaint relationships
        builder.Entity<Complaint>()
            .HasOne(c => c.Reporter)
            .WithMany()
            .HasForeignKey(c => c.ReporterId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Entity<Complaint>()
            .HasOne(c => c.ReportedUser)
            .WithMany()
            .HasForeignKey(c => c.ReportedUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
