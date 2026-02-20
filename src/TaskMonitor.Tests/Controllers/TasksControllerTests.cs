using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using Xunit;
using TaskMonitor.Domain.Entities;
using TaskMonitor.API.Controllers;
using TaskStatus = TaskMonitor.Domain.Entities.TaskStatus;

namespace TaskMonitor.Tests.Controllers;

public class TasksControllerTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly HttpClient _client;

    public TasksControllerTests(TestWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
        // Don't add authorization header - we'll test without it
    }

    private async Task<Project> CreateTestProject(string name = "Task Test Project")
    {
        var dto = new CreateProjectDto { Name = name, Description = "For task tests" };
        var response = await _client.PostAsJsonAsync("/api/projects", dto);
        return (await response.Content.ReadFromJsonAsync<Project>())!;
    }

    private async Task<TaskItem> CreateTestTask(int projectId, string title = "Test Task", int priority = 1)
    {
        var dto = new CreateTaskDto
        {
            ProjectId = projectId,
            Title = title,
            Description = "Test description",
            Priority = priority
        };
        var response = await _client.PostAsJsonAsync("/api/tasks", dto);
        return (await response.Content.ReadFromJsonAsync<TaskItem>())!;
    }

    // --- GET /api/tasks ---

    [Fact]
    public async Task GetAllTasks_ReturnsOk()
    {
        var response = await _client.GetAsync("/api/tasks");
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    // --- POST /api/tasks ---

    [Fact]
    public async Task CreateTask_ReturnsCreated_WithValidData()
    {
        var project = await CreateTestProject();
        var dto = new CreateTaskDto
        {
            ProjectId = project.Id,
            Title = "New Task",
            Description = "Task description",
            Priority = 2 // High
        };

        var response = await _client.PostAsJsonAsync("/api/tasks", dto);

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var task = await response.Content.ReadFromJsonAsync<TaskItem>();
        task.Should().NotBeNull();
        task!.Title.Should().Be("New Task");
        task.Status.Should().Be(TaskStatus.Todo);
        task.Priority.Should().Be(TaskPriority.High);
        task.ProjectId.Should().Be(project.Id);
    }

    [Fact]
    public async Task CreateTask_DefaultPriority_IsMedium()
    {
        var project = await CreateTestProject();
        var dto = new CreateTaskDto
        {
            ProjectId = project.Id,
            Title = "Default Priority Task",
            Description = "Should default to medium",
            Priority = 1
        };

        var response = await _client.PostAsJsonAsync("/api/tasks", dto);
        var task = await response.Content.ReadFromJsonAsync<TaskItem>();
        task!.Priority.Should().Be(TaskPriority.Medium);
    }

    // --- GET /api/tasks/{id} ---

    [Fact]
    public async Task GetTask_ReturnsTask_WhenExists()
    {
        var project = await CreateTestProject();
        var created = await CreateTestTask(project.Id);

        var response = await _client.GetAsync($"/api/tasks/{created.Id}");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var task = await response.Content.ReadFromJsonAsync<TaskItem>();
        task!.Id.Should().Be(created.Id);
        task.Title.Should().Be("Test Task");
    }

    [Fact]
    public async Task GetTask_ReturnsNotFound_WhenDoesNotExist()
    {
        var response = await _client.GetAsync("/api/tasks/99999");
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    // --- PUT /api/tasks/{id}/status ---

    [Fact]
    public async Task UpdateTaskStatus_TodoToInProgress_ReturnsOk()
    {
        var project = await CreateTestProject();
        var task = await CreateTestTask(project.Id);

        var dto = new UpdateTaskStatusDto { Status = (int)TaskStatus.InProgress };
        var response = await _client.PutAsJsonAsync($"/api/tasks/{task.Id}/status", dto);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var updated = await response.Content.ReadFromJsonAsync<TaskItem>();
        updated!.Status.Should().Be(TaskStatus.InProgress);
    }

    [Fact]
    public async Task UpdateTaskStatus_InProgressToDone_SetsCompletedAt()
    {
        var project = await CreateTestProject();
        var task = await CreateTestTask(project.Id);

        // Move to InProgress first
        await _client.PutAsJsonAsync($"/api/tasks/{task.Id}/status",
            new UpdateTaskStatusDto { Status = (int)TaskStatus.InProgress });

        // Move to Done
        var response = await _client.PutAsJsonAsync($"/api/tasks/{task.Id}/status",
            new UpdateTaskStatusDto { Status = (int)TaskStatus.Done });

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var updated = await response.Content.ReadFromJsonAsync<TaskItem>();
        updated!.Status.Should().Be(TaskStatus.Done);
        updated.CompletedAt.Should().NotBeNull();
    }

    [Fact]
    public async Task UpdateTaskStatus_TodoToDone_DirectTransition()
    {
        var project = await CreateTestProject();
        var task = await CreateTestTask(project.Id);

        var dto = new UpdateTaskStatusDto { Status = (int)TaskStatus.Done };
        var response = await _client.PutAsJsonAsync($"/api/tasks/{task.Id}/status", dto);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var updated = await response.Content.ReadFromJsonAsync<TaskItem>();
        updated!.Status.Should().Be(TaskStatus.Done);
        updated.CompletedAt.Should().NotBeNull();
    }

    // --- PUT /api/tasks/{id}/complete ---

    [Fact]
    public async Task CompleteTask_ReturnsNoContent()
    {
        var project = await CreateTestProject();
        var task = await CreateTestTask(project.Id);

        var response = await _client.PutAsync($"/api/tasks/{task.Id}/complete", null);

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);

        // Verify task is done
        var getResponse = await _client.GetAsync($"/api/tasks/{task.Id}");
        var completed = await getResponse.Content.ReadFromJsonAsync<TaskItem>();
        completed!.Status.Should().Be(TaskStatus.Done);
    }

    // --- GET /api/tasks/project/{projectId} ---

    [Fact]
    public async Task GetProjectTasks_ReturnsOnlyProjectTasks()
    {
        var project1 = await CreateTestProject("Project A");
        var project2 = await CreateTestProject("Project B");

        await CreateTestTask(project1.Id, "Task A1");
        await CreateTestTask(project1.Id, "Task A2");
        await CreateTestTask(project2.Id, "Task B1");

        var response = await _client.GetAsync($"/api/tasks/project/{project1.Id}");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var tasks = await response.Content.ReadFromJsonAsync<List<TaskItem>>();
        tasks.Should().HaveCountGreaterOrEqualTo(2);
        tasks!.Should().OnlyContain(t => t.ProjectId == project1.Id);
    }

    // --- GET /api/tasks/status/{status} ---

    [Fact]
    public async Task GetTasksByStatus_ReturnsFilteredTasks()
    {
        var project = await CreateTestProject();
        var task = await CreateTestTask(project.Id, "Status Filter Task");

        // Move to InProgress
        await _client.PutAsJsonAsync($"/api/tasks/{task.Id}/status",
            new UpdateTaskStatusDto { Status = (int)TaskStatus.InProgress });

        var response = await _client.GetAsync($"/api/tasks/status/{(int)TaskStatus.InProgress}");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var tasks = await response.Content.ReadFromJsonAsync<List<TaskItem>>();
        tasks.Should().NotBeEmpty();
        tasks!.Should().OnlyContain(t => t.Status == TaskStatus.InProgress);
    }

    // --- Edge Cases ---

    [Fact]
    public async Task CreateTask_WithAllPriorityLevels()
    {
        var project = await CreateTestProject();

        foreach (var priority in new[] { 0, 1, 2, 3 }) // Low, Medium, High, Critical
        {
            var dto = new CreateTaskDto
            {
                ProjectId = project.Id,
                Title = $"Priority {priority} Task",
                Description = "Testing priority levels",
                Priority = priority
            };
            var response = await _client.PostAsJsonAsync("/api/tasks", dto);
            response.StatusCode.Should().Be(HttpStatusCode.Created);

            var task = await response.Content.ReadFromJsonAsync<TaskItem>();
            task!.Priority.Should().Be((TaskPriority)priority);
        }
    }
}
