using TaskMonitor.Domain.Entities;
using TaskMonitor.Application.Interfaces;
using Microsoft.Extensions.Logging;
using TaskStatus = TaskMonitor.Domain.Entities.TaskStatus;

namespace TaskMonitor.Application.Services;

public class TaskService : ITaskService
{
    private readonly ITaskRepository _taskRepository;
    private readonly ITaskDependencyRepository _dependencyRepository;
    private readonly IAuditLogRepository _auditLogRepository;
    private readonly ILogger<TaskService> _logger;

    public TaskService(
        ITaskRepository taskRepository,
        ITaskDependencyRepository dependencyRepository,
        IAuditLogRepository auditLogRepository,
        ILogger<TaskService> logger)
    {
        _taskRepository = taskRepository ?? throw new ArgumentNullException(nameof(taskRepository));
        _dependencyRepository = dependencyRepository ?? throw new ArgumentNullException(nameof(dependencyRepository));
        _auditLogRepository = auditLogRepository ?? throw new ArgumentNullException(nameof(auditLogRepository));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    public async Task<TaskItem> CreateTaskAsync(int projectId, string title, string description, TaskPriority priority)
    {
        if (projectId <= 0) throw new ArgumentException("ProjectId must be greater than 0", nameof(projectId));
        if (string.IsNullOrWhiteSpace(title)) throw new ArgumentException("Title is required", nameof(title));

        var task = new TaskItem
        {
            ProjectId = projectId,
            Title = title,
            Description = description ?? string.Empty,
            Priority = priority,
            Status = TaskStatus.Todo,
            CreatedAt = DateTime.UtcNow
        };

        var createdTask = await _taskRepository.CreateAsync(task);
        
        // Log the creation
        await _auditLogRepository.LogAsync(
            "Task", 
            createdTask.Id, 
            "Create", 
            null, 
            null, 
            $"Created task '{title}'");

        _logger.LogInformation("Task created: {TaskId} - {Title}", createdTask.Id, title);
        return createdTask;
    }

    public async Task<TaskItem> UpdateTaskStatusAsync(int taskId, TaskStatus status)
    {
        var task = await _taskRepository.GetByIdAsync(taskId) 
            ?? throw new InvalidOperationException($"Task {taskId} not found");

        // Check if task can be completed (all dependencies satisfied)
        if (status == TaskStatus.Done && !await _dependencyRepository.CanCompleteTaskAsync(taskId))
        {
            throw new InvalidOperationException("Cannot complete task. There are incomplete dependencies.");
        }

        var oldStatus = task.Status;
        task.Status = status;
        
        if (status == TaskStatus.Done && task.CompletedAt == null)
        {
            task.CompletedAt = DateTime.UtcNow;
        }
        else if (status != TaskStatus.Done)
        {
            task.CompletedAt = null; // Clear completed date if not done
        }

        var updatedTask = await _taskRepository.UpdateAsync(task);
        
        // Log the change
        await _auditLogRepository.LogAsync(
            "Task",
            taskId,
            "Update",
            null,
            null,
            $"Status changed from {oldStatus} to {status}");

        _logger.LogInformation("Task status updated: {TaskId} from {OldStatus} to {NewStatus}", taskId, oldStatus, status);
        return updatedTask;
    }

    public async Task<IEnumerable<TaskItem>> GetTasksByStatusAsync(TaskStatus status)
    {
        return await _taskRepository.GetByStatusAsync(status);
    }

    public async Task<IEnumerable<TaskItem>> GetProjectTasksAsync(int projectId)
    {
        if (projectId <= 0) throw new ArgumentException("ProjectId must be greater than 0", nameof(projectId));
        return await _taskRepository.GetByProjectIdAsync(projectId);
    }

    public async Task<bool> CompleteTaskAsync(int taskId)
    {
        await UpdateTaskStatusAsync(taskId, TaskStatus.Done);
        return true;
    }

    public async Task<PaginatedResult<TaskItem>> GetTasksPaginatedAsync(int pageNumber, int pageSize)
    {
        if (pageNumber < 1) throw new ArgumentException("PageNumber must be greater than 0", nameof(pageNumber));
        if (pageSize < 1 || pageSize > 100) throw new ArgumentException("PageSize must be between 1 and 100", nameof(pageSize));
        
        return await _taskRepository.GetAllPaginatedAsync(pageNumber, pageSize);
    }

    public async Task<TaskItem?> GetTaskAsync(int id)
    {
        if (id <= 0) throw new ArgumentException("Id must be greater than 0", nameof(id));
        return await _taskRepository.GetByIdAsync(id);
    }

    public async Task<IEnumerable<TaskItem>> CreateBulkTasksAsync(int projectId, IEnumerable<(string Title, string Description, TaskPriority Priority)> tasks)
    {
        if (projectId <= 0) throw new ArgumentException("ProjectId must be greater than 0", nameof(projectId));
        if (tasks == null) throw new ArgumentNullException(nameof(tasks));

        var taskList = tasks.ToList();
        if (taskList.Count == 0) throw new ArgumentException("Tasks collection cannot be empty", nameof(tasks));
        if (taskList.Count > 100) throw new ArgumentException("Cannot create more than 100 tasks at once", nameof(tasks));

        var createdTasks = new List<TaskItem>();
        foreach (var (title, description, priority) in taskList)
        {
            if (string.IsNullOrWhiteSpace(title)) throw new ArgumentException("Task title is required");
            createdTasks.Add(await CreateTaskAsync(projectId, title, description ?? string.Empty, priority));
        }

        _logger.LogInformation("Bulk created {Count} tasks for project {ProjectId}", taskList.Count, projectId);
        return createdTasks;
    }

    public async Task<bool> BulkDeleteTasksAsync(int[] ids)
    {
        if (ids == null || ids.Length == 0) return true;
        if (ids.Length > 100) throw new ArgumentException("Cannot delete more than 100 tasks at once");

        var result = await _taskRepository.BulkDeleteAsync(ids);
        
        foreach (var id in ids)
        {
            await _auditLogRepository.LogAsync("Task", id, "Delete", null, null, "Task deleted");
        }

        _logger.LogInformation("Bulk deleted {Count} tasks", ids.Length);
        return result;
    }

    public async Task AddTaskDependencyAsync(int dependentTaskId, int dependsOnTaskId)
    {
        if (dependentTaskId <= 0) throw new ArgumentException("DependentTaskId must be greater than 0");
        if (dependsOnTaskId <= 0) throw new ArgumentException("DependsOnTaskId must be greater than 0");
        if (dependentTaskId == dependsOnTaskId) throw new ArgumentException("A task cannot depend on itself");

        var dependency = new TaskDependency
        {
            DependentTaskId = dependentTaskId,
            DependsOnTaskId = dependsOnTaskId,
            CreatedAt = DateTime.UtcNow
        };

        await _dependencyRepository.CreateAsync(dependency);
        
        await _auditLogRepository.LogAsync(
            "Task",
            dependentTaskId,
            "AddDependency",
            null,
            null,
            $"Added dependency on task {dependsOnTaskId}");

        _logger.LogInformation("Task dependency added: {DependentTaskId} depends on {DependsOnTaskId}", dependentTaskId, dependsOnTaskId);
    }

    public async Task RemoveTaskDependencyAsync(int dependencyId)
    {
        if (dependencyId <= 0) throw new ArgumentException("DependencyId must be greater than 0");

        var dependency = await _dependencyRepository.GetByIdAsync(dependencyId)
            ?? throw new InvalidOperationException($"Dependency {dependencyId} not found");

        await _dependencyRepository.DeleteAsync(dependencyId);
        
        await _auditLogRepository.LogAsync(
            "Task",
            dependency.DependentTaskId,
            "RemoveDependency",
            null,
            null,
            $"Removed dependency on task {dependency.DependsOnTaskId}");

        _logger.LogInformation("Task dependency removed: {DependencyId}", dependencyId);
    }

    public async Task LogTimeAsync(int taskId, int minutes)
    {
        if (taskId <= 0) throw new ArgumentException("TaskId must be greater than 0");
        if (minutes < 0) throw new ArgumentException("Minutes cannot be negative");

        var task = await _taskRepository.GetByIdAsync(taskId)
            ?? throw new InvalidOperationException($"Task {taskId} not found");

        task.TimeSpentMinutes = (task.TimeSpentMinutes ?? 0) + minutes;
        await _taskRepository.UpdateAsync(task);
        
        await _auditLogRepository.LogAsync(
            "Task",
            taskId,
            "LogTime",
            null,
            null,
            $"Logged {minutes} minutes");

        _logger.LogInformation("Time logged for task {TaskId}: {Minutes} minutes", taskId, minutes);
    }

    public int CalculateTimeTracking(int? estimatedMinutes, int? spentMinutes)
    {
        if (estimatedMinutes == null || estimatedMinutes <= 0) return 0;
        if (spentMinutes == null || spentMinutes < 0) return 0;

        // Return percentage (0-100)
        var percentage = (int)((spentMinutes.Value / (double)estimatedMinutes.Value) * 100);
        return Math.Min(percentage, 100); // Cap at 100%
    }
}

public class ProjectService : IProjectService
{
    private readonly IProjectRepository _projectRepository;
    private readonly IAuditLogRepository _auditLogRepository;
    private readonly ILogger<ProjectService> _logger;

    public ProjectService(
        IProjectRepository projectRepository,
        IAuditLogRepository auditLogRepository,
        ILogger<ProjectService> logger)
    {
        _projectRepository = projectRepository ?? throw new ArgumentNullException(nameof(projectRepository));
        _auditLogRepository = auditLogRepository ?? throw new ArgumentNullException(nameof(auditLogRepository));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    public async Task<Project> CreateProjectAsync(string name, string description)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Name is required", nameof(name));

        var project = new Project
        {
            Name = name,
            Description = description ?? string.Empty,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        };

        var createdProject = await _projectRepository.CreateAsync(project);
        
        await _auditLogRepository.LogAsync(
            "Project",
            createdProject.Id,
            "Create",
            null,
            null,
            $"Created project '{name}'");

        _logger.LogInformation("Project created: {ProjectId} - {Name}", createdProject.Id, name);
        return createdProject;
    }

    public async Task<Project?> GetProjectAsync(int id)
    {
        if (id <= 0) throw new ArgumentException("Id must be greater than 0", nameof(id));
        return await _projectRepository.GetByIdAsync(id);
    }

    public async Task<IEnumerable<Project>> GetAllProjectsAsync()
    {
        return await _projectRepository.GetAllAsync();
    }

    public async Task<PaginatedResult<Project>> GetAllProjectsPaginatedAsync(int pageNumber, int pageSize)
    {
        if (pageNumber < 1) throw new ArgumentException("PageNumber must be greater than 0", nameof(pageNumber));
        if (pageSize < 1 || pageSize > 100) throw new ArgumentException("PageSize must be between 1 and 100", nameof(pageSize));
        
        return await _projectRepository.GetAllPaginatedAsync(pageNumber, pageSize);
    }

    public async Task UpdateProjectAsync(int id, string name, string description)
    {
        if (id <= 0) throw new ArgumentException("Id must be greater than 0", nameof(id));
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Name is required", nameof(name));

        var project = await _projectRepository.GetByIdAsync(id)
            ?? throw new InvalidOperationException($"Project {id} not found");

        var oldName = project.Name;
        project.Name = name;
        project.Description = description ?? string.Empty;

        await _projectRepository.UpdateAsync(project);
        
        await _auditLogRepository.LogAsync(
            "Project",
            id,
            "Update",
            null,
            null,
            $"Updated from '{oldName}' to '{name}'");

        _logger.LogInformation("Project updated: {ProjectId} from {OldName} to {NewName}", id, oldName, name);
    }
}

