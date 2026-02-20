namespace TaskMonitor.Domain.Entities;

using System.ComponentModel.DataAnnotations;

public class Project
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
    [Timestamp]
    public byte[]? RowVersion { get; set; } // For optimistic locking

    public virtual ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
}

public class TaskItem
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TaskStatus Status { get; set; } = TaskStatus.Todo;
    public TaskPriority Priority { get; set; } = TaskPriority.Medium;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedAt { get; set; }
    public int? TimeEstimateMinutes { get; set; }
    public int? TimeSpentMinutes { get; set; }
    [Timestamp]
    public byte[]? RowVersion { get; set; } // For optimistic locking

    public virtual Project Project { get; set; } = null!;
    public virtual ICollection<TaskSubtask> Subtasks { get; set; } = new List<TaskSubtask>();
    public virtual ICollection<TaskDependency> DependentTasks { get; set; } = new List<TaskDependency>();
    public virtual ICollection<TaskDependency> DependsOnTasks { get; set; } = new List<TaskDependency>();
}

public class TaskSubtask
{
    public int Id { get; set; }
    public int TaskItemId { get; set; }
    public string Title { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public virtual TaskItem TaskItem { get; set; } = null!;
}

public enum TaskStatus
{
    Todo = 0,
    InProgress = 1,
    Done = 2,
    Archived = 3
}

public enum TaskPriority
{
    Low = 0,
    Medium = 1,
    High = 2,
    Critical = 3
}

