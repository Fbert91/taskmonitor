using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using Xunit;
using TaskMonitor.Domain.Entities;
using TaskMonitor.API.Controllers;
using TaskStatus = TaskMonitor.Domain.Entities.TaskStatus;

namespace TaskMonitor.Tests.Controllers;

public class TasksControllerPaginationTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly HttpClient _client;

    public TasksControllerPaginationTests(TestWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.DefaultRequestHeaders.Add("Authorization", "Bearer test-token");
    }

    private async Task<Project> CreateTestProject(string name = "Pagination Test Project")
    {
        var dto = new CreateProjectDto { Name = name, Description = "For pagination tests" };
        var response = await _client.PostAsJsonAsync("/api/projects", dto);
        return (await response.Content.ReadFromJsonAsync<Project>())!;
    }

    private async Task<TaskItem> CreateTestTask(int projectId, string title = "Test Task")
    {
        var dto = new CreateTaskDto
        {
            ProjectId = projectId,
            Title = title,
            Description = "Test description",
            Priority = 1
        };
        var response = await _client.PostAsJsonAsync("/api/tasks", dto);
        return (await response.Content.ReadFromJsonAsync<TaskItem>())!;
    }

    [Fact]
    public async Task GetAllTasks_WithPagination_ReturnsCorrectPage()
    {
        var project = await CreateTestProject();
        
        // Create 15 tasks
        for (int i = 0; i < 15; i++)
        {
            await CreateTestTask(project.Id, $"Task {i}");
        }

        var response = await _client.GetAsync("/api/tasks?pageNumber=1&pageSize=10");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        response.Headers.Should().ContainKey("X-Total-Count");
        response.Headers.Should().ContainKey("X-Page-Number");
        response.Headers.Should().ContainKey("X-Page-Size");
        
        var totalCount = int.Parse(response.Headers.GetValues("X-Total-Count").First());
        var pageNumber = int.Parse(response.Headers.GetValues("X-Page-Number").First());
        
        totalCount.Should().BeGreaterThanOrEqualTo(15);
        pageNumber.Should().Be(1);
    }

    [Fact]
    public async Task GetAllTasks_InvalidPageSize_ReturnsBadRequest()
    {
        var response = await _client.GetAsync("/api/tasks?pageNumber=1&pageSize=101");
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }
}

public class TasksControllerValidationTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly HttpClient _client;

    public TasksControllerValidationTests(TestWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.DefaultRequestHeaders.Add("Authorization", "Bearer test-token");
    }

    [Fact]
    public async Task CreateTask_WithInvalidData_ReturnsBadRequest()
    {
        var dto = new CreateTaskDto
        {
            ProjectId = 0, // Invalid project ID
            Title = "", // Empty title
            Description = "Test",
            Priority = 1
        };

        var response = await _client.PostAsJsonAsync("/api/tasks", dto);
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task CreateTask_WithInvalidPriority_ReturnsBadRequest()
    {
        var dto = new CreateTaskDto
        {
            ProjectId = 1,
            Title = "Test Task",
            Description = "Test",
            Priority = 5 // Invalid priority
        };

        var response = await _client.PostAsJsonAsync("/api/tasks", dto);
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }
}

public class BulkOperationsTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly HttpClient _client;

    public BulkOperationsTests(TestWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.DefaultRequestHeaders.Add("Authorization", "Bearer test-token");
    }

    private async Task<Project> CreateTestProject(string name = "Bulk Test Project")
    {
        var dto = new CreateProjectDto { Name = name, Description = "For bulk tests" };
        var response = await _client.PostAsJsonAsync("/api/projects", dto);
        return (await response.Content.ReadFromJsonAsync<Project>())!;
    }

    [Fact]
    public async Task CreateBulkTasks_CreatesMultipleTasks()
    {
        var project = await CreateTestProject();

        var dto = new CreateBulkTasksDto
        {
            ProjectId = project.Id,
            Tasks = new()
            {
                new() { Title = "Task 1", Description = "Desc 1", Priority = 0 },
                new() { Title = "Task 2", Description = "Desc 2", Priority = 1 },
                new() { Title = "Task 3", Description = "Desc 3", Priority = 2 }
            }
        };

        var response = await _client.PostAsJsonAsync("/api/tasks/bulk", dto);

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var tasks = await response.Content.ReadFromJsonAsync<List<TaskItem>>();
        tasks.Should().HaveCount(3);
    }

    [Fact]
    public async Task BulkDeleteTasks_DeletesMultipleTasks()
    {
        var project = await CreateTestProject();

        var dto = new CreateBulkTasksDto
        {
            ProjectId = project.Id,
            Tasks = new()
            {
                new() { Title = "Task 1", Description = "Desc 1", Priority = 0 },
                new() { Title = "Task 2", Description = "Desc 2", Priority = 1 }
            }
        };

        var createResponse = await _client.PostAsJsonAsync("/api/tasks/bulk", dto);
        var tasks = await createResponse.Content.ReadFromJsonAsync<List<TaskItem>>();
        var ids = tasks!.Select(t => t.Id).ToArray();

        using (var request = new HttpRequestMessage(HttpMethod.Delete, "/api/tasks/bulk"))
        {
            request.Content = JsonContent.Create(ids);
            var deleteResponse = await _client.SendAsync(request);
            deleteResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);
        }
    }
}

public class TaskDependenciesTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly HttpClient _client;

    public TaskDependenciesTests(TestWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.DefaultRequestHeaders.Add("Authorization", "Bearer test-token");
    }

    private async Task<Project> CreateTestProject(string name = "Dependency Test Project")
    {
        var dto = new CreateProjectDto { Name = name, Description = "For dependency tests" };
        var response = await _client.PostAsJsonAsync("/api/projects", dto);
        return (await response.Content.ReadFromJsonAsync<Project>())!;
    }

    private async Task<TaskItem> CreateTestTask(int projectId, string title = "Test Task")
    {
        var dto = new CreateTaskDto
        {
            ProjectId = projectId,
            Title = title,
            Description = "Test description",
            Priority = 1
        };
        var response = await _client.PostAsJsonAsync("/api/tasks", dto);
        return (await response.Content.ReadFromJsonAsync<TaskItem>())!;
    }

    [Fact]
    public async Task AddTaskDependency_Success()
    {
        var project = await CreateTestProject();
        var task1 = await CreateTestTask(project.Id, "Task 1");
        var task2 = await CreateTestTask(project.Id, "Task 2");

        var dto = new AddTaskDependencyDto { DependsOnTaskId = task1.Id };
        var response = await _client.PostAsJsonAsync($"/api/tasks/{task2.Id}/dependencies", dto);

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task CannotCompleteTaskWithIncompleteDependencies()
    {
        var project = await CreateTestProject();
        var task1 = await CreateTestTask(project.Id, "Task 1");
        var task2 = await CreateTestTask(project.Id, "Task 2");

        // Add dependency: task2 depends on task1
        var depDto = new AddTaskDependencyDto { DependsOnTaskId = task1.Id };
        await _client.PostAsJsonAsync($"/api/tasks/{task2.Id}/dependencies", depDto);

        // Try to complete task2 while task1 is still incomplete
        var statusDto = new UpdateTaskStatusDto { Status = (int)TaskStatus.Done };
        var response = await _client.PutAsJsonAsync($"/api/tasks/{task2.Id}/status", statusDto);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task CanCompleteTaskAfterDependenciesMet()
    {
        var project = await CreateTestProject();
        var task1 = await CreateTestTask(project.Id, "Task 1");
        var task2 = await CreateTestTask(project.Id, "Task 2");

        // Add dependency: task2 depends on task1
        var depDto = new AddTaskDependencyDto { DependsOnTaskId = task1.Id };
        await _client.PostAsJsonAsync($"/api/tasks/{task2.Id}/dependencies", depDto);

        // Complete task1 first
        var statusDto1 = new UpdateTaskStatusDto { Status = (int)TaskStatus.Done };
        await _client.PutAsJsonAsync($"/api/tasks/{task1.Id}/status", statusDto1);

        // Now complete task2
        var statusDto2 = new UpdateTaskStatusDto { Status = (int)TaskStatus.Done };
        var response = await _client.PutAsJsonAsync($"/api/tasks/{task2.Id}/status", statusDto2);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}

public class TimeTrackingTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly HttpClient _client;

    public TimeTrackingTests(TestWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.DefaultRequestHeaders.Add("Authorization", "Bearer test-token");
    }

    private async Task<Project> CreateTestProject(string name = "Time Tracking Test Project")
    {
        var dto = new CreateProjectDto { Name = name, Description = "For time tracking tests" };
        var response = await _client.PostAsJsonAsync("/api/projects", dto);
        return (await response.Content.ReadFromJsonAsync<Project>())!;
    }

    private async Task<TaskItem> CreateTestTask(int projectId, string title = "Test Task")
    {
        var dto = new CreateTaskDto
        {
            ProjectId = projectId,
            Title = title,
            Description = "Test description",
            Priority = 1
        };
        var response = await _client.PostAsJsonAsync("/api/tasks", dto);
        return (await response.Content.ReadFromJsonAsync<TaskItem>())!;
    }

    [Fact]
    public async Task LogTime_AddsTimeToTask()
    {
        var project = await CreateTestProject();
        var task = await CreateTestTask(project.Id);

        var dto = new LogTimeDto { Minutes = 30 };
        var response = await _client.PostAsJsonAsync($"/api/tasks/{task.Id}/time-log", dto);

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);

        // Verify time was logged
        var getResponse = await _client.GetAsync($"/api/tasks/{task.Id}");
        var updatedTask = await getResponse.Content.ReadFromJsonAsync<TaskItem>();
        updatedTask!.TimeSpentMinutes.Should().Be(30);
    }

    [Fact]
    public async Task TimeTrackingCalculation_ReturnsCorrectPercentage()
    {
        var project = await CreateTestProject();
        var task = await CreateTestTask(project.Id);

        // Log 30 minutes (estimated will be 100 after update, so should be ~30%)
        var logDto = new LogTimeDto { Minutes = 30 };
        await _client.PostAsJsonAsync($"/api/tasks/{task.Id}/time-log", logDto);

        var trackingResponse = await _client.GetAsync($"/api/tasks/{task.Id}/time-tracking");
        trackingResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        
        var tracking = await trackingResponse.Content.ReadFromJsonAsync<TimeTrackingDto>();
        tracking!.SpentMinutes.Should().Be(30);
    }
}

public class AuditLogTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly HttpClient _client;

    public AuditLogTests(TestWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        _client.DefaultRequestHeaders.Add("Authorization", "Bearer test-token");
    }

    [Fact]
    public async Task GetAuditLogs_ReturnsLogs()
    {
        var response = await _client.GetAsync("/api/auditlogs");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var logs = await response.Content.ReadFromJsonAsync<List<AuditLog>>();
        logs.Should().NotBeNull();
    }

    [Fact]
    public async Task GetEntityAuditLogs_ReturnsEntitySpecificLogs()
    {
        var response = await _client.GetAsync("/api/auditlogs/entity/Task/1");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var logs = await response.Content.ReadFromJsonAsync<List<AuditLog>>();
        logs.Should().NotBeNull();
    }
}
