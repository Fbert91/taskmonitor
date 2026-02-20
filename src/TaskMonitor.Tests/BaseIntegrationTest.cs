using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using TaskMonitor.Infrastructure.Data;
using TaskMonitor.Infrastructure.Repositories;
using TaskMonitor.Application.Services;
using Xunit;

namespace TaskMonitor.Tests;

/// <summary>
/// Base class for integration tests that provides proper DbContext setup/teardown
/// and transaction-based rollback between tests to ensure isolation.
/// </summary>
public abstract class BaseIntegrationTest : IAsyncLifetime
{
    protected TaskMonitorDbContext Context { get; private set; } = null!;
    protected ILoggerFactory LoggerFactory { get; private set; } = null!;
    
    protected TaskRepository TaskRepository { get; private set; } = null!;
    protected ProjectRepository ProjectRepository { get; private set; } = null!;
    protected AuditLogRepository AuditLogRepository { get; private set; } = null!;
    protected TaskDependencyRepository DependencyRepository { get; private set; } = null!;
    
    protected TaskService TaskService { get; private set; } = null!;
    protected ProjectService ProjectService { get; private set; } = null!;

    /// <summary>
    /// Called before each test to set up a fresh DbContext with in-memory database
    /// </summary>
    public virtual async Task InitializeAsync()
    {
        // Create a new in-memory SQLite database for this test
        var options = new DbContextOptionsBuilder<TaskMonitorDbContext>()
            .UseSqlite("DataSource=:memory:")
            .LogTo(Console.WriteLine, LogLevel.Debug)
            .Options;

        Context = new TaskMonitorDbContext(options);
        
        // Keep the connection open for the lifetime of the test
        // This is critical for in-memory SQLite databases
        await Context.Database.OpenConnectionAsync();
        await Context.Database.EnsureCreatedAsync();

        // Set up logger factory
        LoggerFactory = Microsoft.Extensions.Logging.LoggerFactory.Create(builder =>
            builder.AddConsole().SetMinimumLevel(LogLevel.Warning));

        // Initialize repositories
        TaskRepository = new TaskRepository(Context, LoggerFactory.CreateLogger<TaskRepository>());
        ProjectRepository = new ProjectRepository(Context, LoggerFactory.CreateLogger<ProjectRepository>());
        AuditLogRepository = new AuditLogRepository(Context, LoggerFactory.CreateLogger<AuditLogRepository>());
        DependencyRepository = new TaskDependencyRepository(Context, LoggerFactory.CreateLogger<TaskDependencyRepository>());

        // Initialize services
        var taskServiceLogger = LoggerFactory.CreateLogger<TaskService>();
        var projectServiceLogger = LoggerFactory.CreateLogger<ProjectService>();
        
        TaskService = new TaskService(TaskRepository, DependencyRepository, AuditLogRepository, taskServiceLogger);
        ProjectService = new ProjectService(ProjectRepository, AuditLogRepository, projectServiceLogger);

        // Seed default data
        await SeedDataAsync();
    }

    /// <summary>
    /// Called after each test to clean up and dispose resources
    /// </summary>
    public virtual async Task DisposeAsync()
    {
        try
        {
            // Clear all tracked entities
            foreach (var entity in Context.ChangeTracker.Entries().ToList())
            {
                entity.State = EntityState.Detached;
            }

            // Close the connection and dispose
            await Context.Database.CloseConnectionAsync();
        }
        finally
        {
            await Context.DisposeAsync();
            LoggerFactory.Dispose();
        }
    }

    /// <summary>
    /// Override this method in derived tests to seed test-specific data
    /// </summary>
    protected virtual async Task SeedDataAsync()
    {
        // Seed a default project that tests can use
        var defaultProject = TestFixtures.CreateProject(1, "Test Project", "Default test project");
        Context.Projects.Add(defaultProject);
        await Context.SaveChangesAsync();
    }

    /// <summary>
    /// Helper method to detach all tracked entities for a fresh state
    /// </summary>
    protected void DetachAllEntities()
    {
        var changedEntriesCopy = Context.ChangeTracker.Entries()
            .Where(e => e.State != EntityState.Unchanged)
            .ToList();

        foreach (var entry in changedEntriesCopy)
        {
            entry.State = EntityState.Detached;
        }
    }

    /// <summary>
    /// Helper method to refresh an entity from the database
    /// </summary>
    protected async Task<T?> RefreshEntityAsync<T>(T entity) where T : class
    {
        if (entity == null) return null;
        
        Context.Entry(entity).State = EntityState.Detached;
        return await Context.Set<T>().AsNoTracking().FirstOrDefaultAsync();
    }
}
