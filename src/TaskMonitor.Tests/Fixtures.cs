using TaskMonitor.Domain.Entities;
using TaskStatus = TaskMonitor.Domain.Entities.TaskStatus;

namespace TaskMonitor.Tests;

public static class TestFixtures
{
    public static Project CreateProject(int id = 1, string name = "Test Project", string description = "Test Description")
    {
        return new Project
        {
            Id = id,
            Name = name,
            Description = description,
            CreatedAt = DateTime.UtcNow,
            IsActive = true,
            Tasks = new List<TaskItem>()
        };
    }

    public static TaskItem CreateTask(
        int id = 1,
        int projectId = 1,
        string title = "Test Task",
        string description = "Test task description",
        TaskStatus status = TaskStatus.Todo,
        TaskPriority priority = TaskPriority.Medium)
    {
        return new TaskItem
        {
            Id = id,
            ProjectId = projectId,
            Title = title,
            Description = description,
            Status = status,
            Priority = priority,
            CreatedAt = DateTime.UtcNow,
            Subtasks = new List<TaskSubtask>()
        };
    }

    public static List<Project> CreateProjectList(int count = 3)
    {
        return Enumerable.Range(1, count)
            .Select(i => CreateProject(i, $"Project {i}", $"Description {i}"))
            .ToList();
    }

    public static List<TaskItem> CreateTaskList(int projectId = 1, int count = 5)
    {
        var statuses = new[] { TaskStatus.Todo, TaskStatus.InProgress, TaskStatus.Done, TaskStatus.Todo, TaskStatus.InProgress };
        var priorities = new[] { TaskPriority.Low, TaskPriority.Medium, TaskPriority.High, TaskPriority.Critical, TaskPriority.Medium };

        return Enumerable.Range(1, count)
            .Select(i => CreateTask(i, projectId, $"Task {i}", $"Description {i}",
                statuses[(i - 1) % statuses.Length], priorities[(i - 1) % priorities.Length]))
            .ToList();
    }
}
