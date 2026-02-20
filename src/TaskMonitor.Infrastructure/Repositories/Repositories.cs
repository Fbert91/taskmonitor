using Microsoft.EntityFrameworkCore;
using TaskMonitor.Domain.Entities;
using TaskMonitor.Application.Interfaces;
using TaskMonitor.Infrastructure.Data;
using Microsoft.Extensions.Logging;
using TaskStatus = TaskMonitor.Domain.Entities.TaskStatus;

namespace TaskMonitor.Infrastructure.Repositories;

public class TaskRepository : ITaskRepository
{
    private readonly TaskMonitorDbContext _context;
    private readonly ILogger<TaskRepository> _logger;

    public TaskRepository(TaskMonitorDbContext context, ILogger<TaskRepository> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<TaskItem?> GetByIdAsync(int id)
    {
        try
        {
            return await _context.Tasks
                .AsNoTracking()
                .Include(t => t.Subtasks)
                .FirstOrDefaultAsync(t => t.Id == id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting task by id: {TaskId}", id);
            throw;
        }
    }

    public async Task<IEnumerable<TaskItem>> GetByProjectIdAsync(int projectId)
    {
        try
        {
            return await _context.Tasks
                .AsNoTracking()
                .Where(t => t.ProjectId == projectId)
                .Include(t => t.Subtasks)
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting tasks for project: {ProjectId}", projectId);
            throw;
        }
    }

    public async Task<IEnumerable<TaskItem>> GetByStatusAsync(TaskStatus status)
    {
        try
        {
            return await _context.Tasks
                .AsNoTracking()
                .Where(t => t.Status == status)
                .Include(t => t.Subtasks)
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting tasks by status: {Status}", status);
            throw;
        }
    }

    public async Task<IEnumerable<TaskItem>> GetAllAsync()
    {
        try
        {
            return await _context.Tasks
                .AsNoTracking()
                .Include(t => t.Subtasks)
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting all tasks");
            throw;
        }
    }

    public async Task<PaginatedResult<TaskItem>> GetAllPaginatedAsync(int pageNumber, int pageSize)
    {
        try
        {
            var totalCount = await _context.Tasks.CountAsync();
            var items = await _context.Tasks
                .AsNoTracking()
                .Include(t => t.Subtasks)
                .OrderByDescending(t => t.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PaginatedResult<TaskItem>
            {
                Items = items,
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting paginated tasks");
            throw;
        }
    }

    public async Task<PaginatedResult<TaskItem>> GetByProjectIdPaginatedAsync(int projectId, int pageNumber, int pageSize)
    {
        try
        {
            var totalCount = await _context.Tasks.CountAsync(t => t.ProjectId == projectId);
            var items = await _context.Tasks
                .AsNoTracking()
                .Where(t => t.ProjectId == projectId)
                .Include(t => t.Subtasks)
                .OrderByDescending(t => t.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PaginatedResult<TaskItem>
            {
                Items = items,
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting paginated tasks for project: {ProjectId}", projectId);
            throw;
        }
    }

    public async Task<PaginatedResult<TaskItem>> GetByStatusPaginatedAsync(TaskStatus status, int pageNumber, int pageSize)
    {
        try
        {
            var totalCount = await _context.Tasks.CountAsync(t => t.Status == status);
            var items = await _context.Tasks
                .AsNoTracking()
                .Where(t => t.Status == status)
                .Include(t => t.Subtasks)
                .OrderByDescending(t => t.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PaginatedResult<TaskItem>
            {
                Items = items,
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting paginated tasks by status: {Status}", status);
            throw;
        }
    }

    public async Task<TaskItem> CreateAsync(TaskItem task)
    {
        try
        {
            if (task == null) throw new ArgumentNullException(nameof(task));
            
            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();
            return task;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating task");
            throw;
        }
    }

    public async Task<TaskItem> UpdateAsync(TaskItem task)
    {
        try
        {
            if (task == null) throw new ArgumentNullException(nameof(task));
            
            // Check if the entity is already being tracked
            var existingEntry = _context.ChangeTracker.Entries<TaskItem>()
                .FirstOrDefault(e => e.Entity.Id == task.Id);
            
            if (existingEntry != null)
            {
                // If it's already tracked, update it directly
                existingEntry.CurrentValues.SetValues(task);
            }
            else
            {
                // If it's not tracked, attach it
                var entry = _context.Attach(task);
                entry.State = EntityState.Modified;
            }
            
            await _context.SaveChangesAsync();
            return task;
        }
        catch (DbUpdateConcurrencyException ex)
        {
            _logger.LogError(ex, "Concurrency conflict while updating task: {TaskId}", task.Id);
            throw new InvalidOperationException("The task was modified by another user. Please refresh and try again.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating task: {TaskId}", task.Id);
            throw;
        }
    }

    public async Task<bool> DeleteAsync(int id)
    {
        try
        {
            // Use FindAsync to get a tracked instance of the entity, or get it in a tracked state
            var task = await _context.Tasks.FindAsync(id);
            if (task == null) return false;

            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting task: {TaskId}", id);
            throw;
        }
    }

    public async Task<IEnumerable<TaskItem>> GetMultipleAsync(int[] ids)
    {
        try
        {
            if (ids == null || ids.Length == 0) return Enumerable.Empty<TaskItem>();
            
            return await _context.Tasks
                .AsNoTracking()
                .Where(t => ids.Contains(t.Id))
                .Include(t => t.Subtasks)
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting multiple tasks");
            throw;
        }
    }

    public async Task<bool> BulkDeleteAsync(int[] ids)
    {
        try
        {
            if (ids == null || ids.Length == 0) return true;

            var tasks = await _context.Tasks.Where(t => ids.Contains(t.Id)).ToListAsync();
            _context.Tasks.RemoveRange(tasks);
            await _context.SaveChangesAsync();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error bulk deleting tasks");
            throw;
        }
    }
}

public class ProjectRepository : IProjectRepository
{
    private readonly TaskMonitorDbContext _context;
    private readonly ILogger<ProjectRepository> _logger;

    public ProjectRepository(TaskMonitorDbContext context, ILogger<ProjectRepository> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<Project?> GetByIdAsync(int id)
    {
        try
        {
            return await _context.Projects
                .AsNoTracking()
                .Include(p => p.Tasks)
                .FirstOrDefaultAsync(p => p.Id == id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting project by id: {ProjectId}", id);
            throw;
        }
    }

    public async Task<IEnumerable<Project>> GetAllAsync()
    {
        try
        {
            return await _context.Projects
                .AsNoTracking()
                .Include(p => p.Tasks)
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting all projects");
            throw;
        }
    }

    public async Task<PaginatedResult<Project>> GetAllPaginatedAsync(int pageNumber, int pageSize)
    {
        try
        {
            var totalCount = await _context.Projects.CountAsync();
            var items = await _context.Projects
                .AsNoTracking()
                .Include(p => p.Tasks)
                .OrderByDescending(p => p.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PaginatedResult<Project>
            {
                Items = items,
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting paginated projects");
            throw;
        }
    }

    public async Task<Project> CreateAsync(Project project)
    {
        try
        {
            if (project == null) throw new ArgumentNullException(nameof(project));
            
            _context.Projects.Add(project);
            await _context.SaveChangesAsync();
            return project;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating project");
            throw;
        }
    }

    public async Task<Project> UpdateAsync(Project project)
    {
        try
        {
            if (project == null) throw new ArgumentNullException(nameof(project));
            
            // Check if the entity is already being tracked
            var existingEntry = _context.ChangeTracker.Entries<Project>()
                .FirstOrDefault(e => e.Entity.Id == project.Id);
            
            if (existingEntry != null)
            {
                // If it's already tracked, update it directly
                existingEntry.CurrentValues.SetValues(project);
            }
            else
            {
                // If it's not tracked, attach it
                var entry = _context.Attach(project);
                entry.State = EntityState.Modified;
            }
            
            await _context.SaveChangesAsync();
            return project;
        }
        catch (DbUpdateConcurrencyException ex)
        {
            _logger.LogError(ex, "Concurrency conflict while updating project: {ProjectId}", project.Id);
            throw new InvalidOperationException("The project was modified by another user. Please refresh and try again.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating project: {ProjectId}", project.Id);
            throw;
        }
    }

    public async Task<bool> DeleteAsync(int id)
    {
        try
        {
            // Use FindAsync to get a tracked instance of the entity
            var project = await _context.Projects.FindAsync(id);
            if (project == null) return false;

            _context.Projects.Remove(project);
            await _context.SaveChangesAsync();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting project: {ProjectId}", id);
            throw;
        }
    }
}

public class AuditLogRepository : IAuditLogRepository
{
    private readonly TaskMonitorDbContext _context;
    private readonly ILogger<AuditLogRepository> _logger;

    public AuditLogRepository(TaskMonitorDbContext context, ILogger<AuditLogRepository> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<AuditLog> LogAsync(string entityType, int entityId, string action, string? userId, string? username, string? changes)
    {
        try
        {
            var auditLog = new AuditLog
            {
                EntityType = entityType,
                EntityId = entityId,
                Action = action,
                UserId = userId,
                Username = username,
                Changes = changes,
                Timestamp = DateTime.UtcNow
            };

            _context.AuditLogs.Add(auditLog);
            await _context.SaveChangesAsync();
            return auditLog;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error logging audit: {EntityType} {EntityId}", entityType, entityId);
            throw;
        }
    }

    public async Task<IEnumerable<AuditLog>> GetByEntityAsync(string entityType, int entityId)
    {
        try
        {
            return await _context.AuditLogs
                .AsNoTracking()
                .Where(a => a.EntityType == entityType && a.EntityId == entityId)
                .OrderByDescending(a => a.Timestamp)
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting audit logs for entity");
            throw;
        }
    }

    public async Task<IEnumerable<AuditLog>> GetAllAsync(int skip = 0, int take = 100)
    {
        try
        {
            return await _context.AuditLogs
                .AsNoTracking()
                .OrderByDescending(a => a.Timestamp)
                .Skip(skip)
                .Take(take)
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting all audit logs");
            throw;
        }
    }
}

public class TaskDependencyRepository : ITaskDependencyRepository
{
    private readonly TaskMonitorDbContext _context;
    private readonly ILogger<TaskDependencyRepository> _logger;

    public TaskDependencyRepository(TaskMonitorDbContext context, ILogger<TaskDependencyRepository> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<TaskDependency?> GetByIdAsync(int id)
    {
        try
        {
            return await _context.TaskDependencies
                .AsNoTracking()
                .FirstOrDefaultAsync(d => d.Id == id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting task dependency by id: {DependencyId}", id);
            throw;
        }
    }

    public async Task<IEnumerable<TaskDependency>> GetTaskDependenciesAsync(int taskId)
    {
        try
        {
            return await _context.TaskDependencies
                .AsNoTracking()
                .Where(d => d.DependentTaskId == taskId)
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting task dependencies: {TaskId}", taskId);
            throw;
        }
    }

    public async Task<IEnumerable<TaskDependency>> GetTaskDependentsAsync(int taskId)
    {
        try
        {
            return await _context.TaskDependencies
                .AsNoTracking()
                .Where(d => d.DependsOnTaskId == taskId)
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting task dependents: {TaskId}", taskId);
            throw;
        }
    }

    public async Task<TaskDependency> CreateAsync(TaskDependency dependency)
    {
        try
        {
            if (dependency == null) throw new ArgumentNullException(nameof(dependency));
            
            _context.TaskDependencies.Add(dependency);
            await _context.SaveChangesAsync();
            return dependency;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating task dependency");
            throw;
        }
    }

    public async Task<bool> DeleteAsync(int id)
    {
        try
        {
            // Use FindAsync to get a tracked instance of the dependency
            var dependency = await _context.TaskDependencies.FindAsync(id);
            if (dependency == null) return false;

            _context.TaskDependencies.Remove(dependency);
            await _context.SaveChangesAsync();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting task dependency: {DependencyId}", id);
            throw;
        }
    }

    public async Task<bool> CanCompleteTaskAsync(int taskId)
    {
        try
        {
            var dependencies = await GetTaskDependenciesAsync(taskId);
            if (!dependencies.Any()) return true;

            var dependsOnTaskIds = dependencies.Select(d => d.DependsOnTaskId).ToArray();
            var incompleteTasks = await _context.Tasks
                .AsNoTracking()
                .Where(t => dependsOnTaskIds.Contains(t.Id) && t.Status != TaskStatus.Done)
                .CountAsync();

            return incompleteTasks == 0;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error checking if task can be completed: {TaskId}", taskId);
            throw;
        }
    }
}

