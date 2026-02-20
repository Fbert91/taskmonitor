using Microsoft.EntityFrameworkCore;
using TaskMonitor.Domain.Entities;

namespace TaskMonitor.Infrastructure.Data;

public class TaskMonitorDbContext : DbContext
{
    public TaskMonitorDbContext(DbContextOptions<TaskMonitorDbContext> options) : base(options)
    {
    }

    public DbSet<Project> Projects { get; set; } = null!;
    public DbSet<TaskItem> Tasks { get; set; } = null!;
    public DbSet<TaskSubtask> Subtasks { get; set; } = null!;
    public DbSet<AuditLog> AuditLogs { get; set; } = null!;
    public DbSet<TaskDependency> TaskDependencies { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Project configuration
        modelBuilder.Entity<Project>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Description).HasMaxLength(1000);
            entity.Property(e => e.RowVersion).IsRowVersion();
            entity.HasMany(e => e.Tasks)
                .WithOne(t => t.Project)
                .HasForeignKey(t => t.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // TaskItem configuration
        modelBuilder.Entity<TaskItem>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(300);
            entity.Property(e => e.Description).HasMaxLength(2000);
            entity.Property(e => e.Status).HasConversion<int>();
            entity.Property(e => e.Priority).HasConversion<int>();
            entity.Property(e => e.RowVersion).IsRowVersion();
            entity.HasMany(e => e.Subtasks)
                .WithOne(s => s.TaskItem)
                .HasForeignKey(s => s.TaskItemId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasMany(e => e.DependentTasks)
                .WithOne(d => d.DependentTask)
                .HasForeignKey(d => d.DependentTaskId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasMany(e => e.DependsOnTasks)
                .WithOne(d => d.DependsOnTask)
                .HasForeignKey(d => d.DependsOnTaskId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // TaskSubtask configuration
        modelBuilder.Entity<TaskSubtask>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(300);
        });

        // AuditLog configuration
        modelBuilder.Entity<AuditLog>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.EntityType).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Action).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Changes).HasMaxLength(5000);
            entity.HasIndex(e => new { e.EntityType, e.EntityId });
            entity.HasIndex(e => e.Timestamp);
        });

        // TaskDependency configuration
        modelBuilder.Entity<TaskDependency>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.DependentTask)
                .WithMany(t => t.DependentTasks)
                .HasForeignKey(e => e.DependentTaskId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(e => e.DependsOnTask)
                .WithMany(t => t.DependsOnTasks)
                .HasForeignKey(e => e.DependsOnTaskId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(e => new { e.DependentTaskId, e.DependsOnTaskId }).IsUnique();
        });
    }
}

