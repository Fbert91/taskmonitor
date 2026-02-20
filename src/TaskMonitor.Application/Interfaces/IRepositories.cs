using TaskMonitor.Domain.Entities;
using TaskStatus = TaskMonitor.Domain.Entities.TaskStatus;

namespace TaskMonitor.Application.Interfaces;

public interface ITaskRepository
{
    Task<TaskItem?> GetByIdAsync(int id);
    Task<IEnumerable<TaskItem>> GetByProjectIdAsync(int projectId);
    Task<IEnumerable<TaskItem>> GetByStatusAsync(TaskStatus status);
    Task<IEnumerable<TaskItem>> GetAllAsync();
    Task<PaginatedResult<TaskItem>> GetAllPaginatedAsync(int pageNumber, int pageSize);
    Task<PaginatedResult<TaskItem>> GetByProjectIdPaginatedAsync(int projectId, int pageNumber, int pageSize);
    Task<PaginatedResult<TaskItem>> GetByStatusPaginatedAsync(TaskStatus status, int pageNumber, int pageSize);
    Task<TaskItem> CreateAsync(TaskItem task);
    Task<TaskItem> UpdateAsync(TaskItem task);
    Task<bool> DeleteAsync(int id);
    Task<IEnumerable<TaskItem>> GetMultipleAsync(int[] ids);
    Task<bool> BulkDeleteAsync(int[] ids);
}

public interface IProjectRepository
{
    Task<Project?> GetByIdAsync(int id);
    Task<IEnumerable<Project>> GetAllAsync();
    Task<PaginatedResult<Project>> GetAllPaginatedAsync(int pageNumber, int pageSize);
    Task<Project> CreateAsync(Project project);
    Task<Project> UpdateAsync(Project project);
    Task<bool> DeleteAsync(int id);
}

public interface IAuditLogRepository
{
    Task<AuditLog> LogAsync(string entityType, int entityId, string action, string? userId, string? username, string? changes);
    Task<IEnumerable<AuditLog>> GetByEntityAsync(string entityType, int entityId);
    Task<IEnumerable<AuditLog>> GetAllAsync(int skip = 0, int take = 100);
}

public interface ITaskDependencyRepository
{
    Task<TaskDependency?> GetByIdAsync(int id);
    Task<IEnumerable<TaskDependency>> GetTaskDependenciesAsync(int taskId);
    Task<IEnumerable<TaskDependency>> GetTaskDependentsAsync(int taskId);
    Task<TaskDependency> CreateAsync(TaskDependency dependency);
    Task<bool> DeleteAsync(int id);
    Task<bool> CanCompleteTaskAsync(int taskId);
}

public interface ITaskService
{
    Task<TaskItem> CreateTaskAsync(int projectId, string title, string description, TaskPriority priority);
    Task<TaskItem> UpdateTaskStatusAsync(int taskId, TaskStatus status);
    Task<IEnumerable<TaskItem>> GetTasksByStatusAsync(TaskStatus status);
    Task<IEnumerable<TaskItem>> GetProjectTasksAsync(int projectId);
    Task<bool> CompleteTaskAsync(int taskId);
    Task<PaginatedResult<TaskItem>> GetTasksPaginatedAsync(int pageNumber, int pageSize);
    Task<TaskItem?> GetTaskAsync(int id);
    Task<IEnumerable<TaskItem>> CreateBulkTasksAsync(int projectId, IEnumerable<(string Title, string Description, TaskPriority Priority)> tasks);
    Task<bool> BulkDeleteTasksAsync(int[] ids);
    Task AddTaskDependencyAsync(int dependentTaskId, int dependsOnTaskId);
    Task RemoveTaskDependencyAsync(int dependencyId);
    Task LogTimeAsync(int taskId, int minutes);
    int CalculateTimeTracking(int? estimatedMinutes, int? spentMinutes);
}

public interface IProjectService
{
    Task<Project> CreateProjectAsync(string name, string description);
    Task<Project?> GetProjectAsync(int id);
    Task<IEnumerable<Project>> GetAllProjectsAsync();
    Task<PaginatedResult<Project>> GetAllProjectsPaginatedAsync(int pageNumber, int pageSize);
    Task UpdateProjectAsync(int id, string name, string description);
}

