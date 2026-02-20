namespace TaskMonitor.Domain.Entities;

public class AuditLog
{
    public int Id { get; set; }
    public string EntityType { get; set; } = string.Empty;
    public int EntityId { get; set; }
    public string Action { get; set; } = string.Empty; // Create, Update, Delete
    public string? UserId { get; set; }
    public string? Username { get; set; }
    public string? Changes { get; set; } // JSON of what changed
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

public class PaginatedResult<T>
{
    public List<T> Items { get; set; } = new();
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalCount { get; set; }
    public int TotalPages => (TotalCount + PageSize - 1) / PageSize;
    public bool HasPreviousPage => PageNumber > 1;
    public bool HasNextPage => PageNumber < TotalPages;
}

public class TaskDependency
{
    public int Id { get; set; }
    public int DependentTaskId { get; set; } // Task that depends on another
    public int DependsOnTaskId { get; set; } // Task that must be completed first
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public virtual TaskItem DependentTask { get; set; } = null!;
    public virtual TaskItem DependsOnTask { get; set; } = null!;
}
