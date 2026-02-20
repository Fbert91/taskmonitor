using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskMonitor.Application.Interfaces;
using TaskMonitor.Domain.Entities;
using TaskStatus = TaskMonitor.Domain.Entities.TaskStatus;

namespace TaskMonitor.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;
    private readonly ITaskRepository _taskRepository;
    private readonly ITaskDependencyRepository _dependencyRepository;
    private readonly ILogger<TasksController> _logger;

    public TasksController(
        ITaskService taskService,
        ITaskRepository taskRepository,
        ITaskDependencyRepository dependencyRepository,
        ILogger<TasksController> logger)
    {
        _taskService = taskService ?? throw new ArgumentNullException(nameof(taskService));
        _taskRepository = taskRepository ?? throw new ArgumentNullException(nameof(taskRepository));
        _dependencyRepository = dependencyRepository ?? throw new ArgumentNullException(nameof(dependencyRepository));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    [HttpGet("status/{status}")]
    [Authorize]
    public async Task<ActionResult<IEnumerable<TaskItem>>> GetTasksByStatus(int status, 
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10)
    {
        if (status < 0 || status > 3)
            return BadRequest(new { message = "Invalid task status" });
        if (pageNumber < 1 || pageSize < 1 || pageSize > 100)
            return BadRequest(new { message = "Invalid pagination parameters" });

        try
        {
            var taskStatus = (TaskStatus)status;
            var tasks = await _taskRepository.GetByStatusPaginatedAsync(taskStatus, pageNumber, pageSize);
            
            Response.Headers.Add("X-Total-Count", tasks.TotalCount.ToString());
            Response.Headers.Add("X-Page-Number", tasks.PageNumber.ToString());
            Response.Headers.Add("X-Page-Size", tasks.PageSize.ToString());
            Response.Headers.Add("X-Total-Pages", tasks.TotalPages.ToString());
            
            return Ok(tasks.Items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting tasks by status");
            return StatusCode(500, new { message = "An error occurred while retrieving tasks" });
        }
    }

    [HttpGet("project/{projectId}")]
    public async Task<ActionResult<IEnumerable<TaskItem>>> GetProjectTasks(int projectId,
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10)
    {
        if (projectId <= 0)
            return BadRequest(new { message = "Invalid project ID" });
        if (pageNumber < 1 || pageSize < 1 || pageSize > 100)
            return BadRequest(new { message = "Invalid pagination parameters" });

        try
        {
            var tasks = await _taskRepository.GetByProjectIdPaginatedAsync(projectId, pageNumber, pageSize);
            
            Response.Headers.Add("X-Total-Count", tasks.TotalCount.ToString());
            Response.Headers.Add("X-Page-Number", tasks.PageNumber.ToString());
            Response.Headers.Add("X-Page-Size", tasks.PageSize.ToString());
            Response.Headers.Add("X-Total-Pages", tasks.TotalPages.ToString());
            
            return Ok(tasks.Items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting project tasks");
            return StatusCode(500, new { message = "An error occurred while retrieving tasks" });
        }
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TaskItem>>> GetAllTasks(
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10)
    {
        if (pageNumber < 1 || pageSize < 1 || pageSize > 100)
            return BadRequest(new { message = "Invalid pagination parameters" });

        try
        {
            var tasks = await _taskRepository.GetAllPaginatedAsync(pageNumber, pageSize);
            
            Response.Headers.Add("X-Total-Count", tasks.TotalCount.ToString());
            Response.Headers.Add("X-Page-Number", tasks.PageNumber.ToString());
            Response.Headers.Add("X-Page-Size", tasks.PageSize.ToString());
            Response.Headers.Add("X-Total-Pages", tasks.TotalPages.ToString());
            
            return Ok(tasks.Items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting all tasks");
            return StatusCode(500, new { message = "An error occurred while retrieving tasks" });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TaskItem>> GetTask(int id)
    {
        if (id <= 0)
            return BadRequest(new { message = "Invalid task ID" });

        try
        {
            var task = await _taskRepository.GetByIdAsync(id);
            if (task == null) return NotFound(new { message = "Task not found" });
            return Ok(task);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting task");
            return StatusCode(500, new { message = "An error occurred while retrieving the task" });
        }
    }

    [HttpPost]
    public async Task<ActionResult<TaskItem>> CreateTask([FromBody] CreateTaskDto dto)
    {
        try
        {
            var task = await _taskService.CreateTaskAsync(dto.ProjectId, dto.Title, dto.Description, (TaskPriority)dto.Priority);
            return CreatedAtAction(nameof(GetTask), new { id = task.Id }, task);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating task");
            return StatusCode(500, new { message = "An error occurred while creating the task" });
        }
    }

    [HttpPost("bulk")]
    public async Task<ActionResult<IEnumerable<TaskItem>>> CreateBulkTasks([FromBody] CreateBulkTasksDto dto)
    {
        try
        {
            if (dto?.Tasks == null || !dto.Tasks.Any())
                return BadRequest(new { message = "Tasks collection cannot be empty" });

            var tasks = await _taskService.CreateBulkTasksAsync(
                dto.ProjectId,
                dto.Tasks.Select(t => (t.Title, t.Description, (TaskPriority)t.Priority)));
            
            return CreatedAtAction(nameof(GetAllTasks), tasks);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating bulk tasks");
            return StatusCode(500, new { message = "An error occurred while creating tasks" });
        }
    }

    [HttpDelete("bulk")]
    public async Task<IActionResult> BulkDeleteTasks([FromBody] int[] ids)
    {
        try
        {
            if (ids == null || ids.Length == 0)
                return BadRequest(new { message = "Task IDs array cannot be empty" });

            await _taskService.BulkDeleteTasksAsync(ids);
            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error bulk deleting tasks");
            return StatusCode(500, new { message = "An error occurred while deleting tasks" });
        }
    }

    [HttpPut("{id}/status")]
    public async Task<ActionResult<TaskItem>> UpdateTaskStatus(int id, [FromBody] UpdateTaskStatusDto dto)
    {
        if (id <= 0)
            return BadRequest(new { message = "Invalid task ID" });

        try
        {
            var task = await _taskService.UpdateTaskStatusAsync(id, (TaskStatus)dto.Status);
            return Ok(task);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating task status");
            return StatusCode(500, new { message = "An error occurred while updating the task" });
        }
    }

    [HttpPut("{id}/complete")]
    public async Task<IActionResult> CompleteTask(int id)
    {
        if (id <= 0)
            return BadRequest(new { message = "Invalid task ID" });

        try
        {
            await _taskService.CompleteTaskAsync(id);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error completing task");
            return StatusCode(500, new { message = "An error occurred while completing the task" });
        }
    }

    [HttpPost("{id}/dependencies")]
    public async Task<IActionResult> AddTaskDependency(int id, [FromBody] AddTaskDependencyDto dto)
    {
        if (id <= 0)
            return BadRequest(new { message = "Invalid task ID" });

        try
        {
            await _taskService.AddTaskDependencyAsync(id, dto.DependsOnTaskId);
            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error adding task dependency");
            return StatusCode(500, new { message = "An error occurred while adding the dependency" });
        }
    }

    [HttpDelete("dependencies/{dependencyId}")]
    public async Task<IActionResult> RemoveTaskDependency(int dependencyId)
    {
        if (dependencyId <= 0)
            return BadRequest(new { message = "Invalid dependency ID" });

        try
        {
            await _taskService.RemoveTaskDependencyAsync(dependencyId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error removing task dependency");
            return StatusCode(500, new { message = "An error occurred while removing the dependency" });
        }
    }

    [HttpPost("{id}/time-log")]
    public async Task<IActionResult> LogTime(int id, [FromBody] LogTimeDto dto)
    {
        if (id <= 0)
            return BadRequest(new { message = "Invalid task ID" });

        try
        {
            await _taskService.LogTimeAsync(id, dto.Minutes);
            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error logging time");
            return StatusCode(500, new { message = "An error occurred while logging time" });
        }
    }

    [HttpGet("{id}/time-tracking")]
    public async Task<ActionResult<TimeTrackingDto>> GetTimeTracking(int id)
    {
        if (id <= 0)
            return BadRequest(new { message = "Invalid task ID" });

        try
        {
            var task = await _taskRepository.GetByIdAsync(id);
            if (task == null) return NotFound(new { message = "Task not found" });

            var percentage = _taskService.CalculateTimeTracking(task.TimeEstimateMinutes, task.TimeSpentMinutes);
            
            return Ok(new TimeTrackingDto
            {
                EstimatedMinutes = task.TimeEstimateMinutes,
                SpentMinutes = task.TimeSpentMinutes,
                PercentageComplete = percentage
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting time tracking");
            return StatusCode(500, new { message = "An error occurred while retrieving time tracking" });
        }
    }
}

// DTOs
public class CreateTaskDto
{
    public int ProjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int Priority { get; set; } = 1;
}

public class UpdateTaskStatusDto
{
    public int Status { get; set; }
}

public class CreateBulkTasksDto
{
    public int ProjectId { get; set; }
    public List<BulkTaskItemDto> Tasks { get; set; } = new();
}

public class BulkTaskItemDto
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int Priority { get; set; } = 1;
}

public class AddTaskDependencyDto
{
    public int DependsOnTaskId { get; set; }
}

public class LogTimeDto
{
    public int Minutes { get; set; }
}

public class TimeTrackingDto
{
    public int? EstimatedMinutes { get; set; }
    public int? SpentMinutes { get; set; }
    public int PercentageComplete { get; set; }
}

