using FluentAssertions;
using Xunit;
using TaskMonitor.Application.Services;
using TaskMonitor.Domain.Entities;
using TaskStatus = TaskMonitor.Domain.Entities.TaskStatus;

namespace TaskMonitor.Tests.Services;

public class TaskServiceTests : BaseIntegrationTest
{
    [Fact]
    public async Task CreateTaskAsync_CreatesWithCorrectDefaults()
    {
        var task = await TaskService.CreateTaskAsync(1, "New Task", "Desc", TaskPriority.High);

        task.Should().NotBeNull();
        task.Status.Should().Be(TaskStatus.Todo);
        task.Priority.Should().Be(TaskPriority.High);
        task.ProjectId.Should().Be(1);
        task.CompletedAt.Should().BeNull();
    }

    [Fact]
    public async Task UpdateTaskStatusAsync_SetsCompletedAt_WhenDone()
    {
        var task = await TaskService.CreateTaskAsync(1, "Complete Me", "Desc", TaskPriority.Medium);

        // Detach to avoid tracking issues
        DetachAllEntities();

        var updated = await TaskService.UpdateTaskStatusAsync(task.Id, TaskStatus.Done);

        updated.Status.Should().Be(TaskStatus.Done);
        updated.CompletedAt.Should().NotBeNull();
        updated.CompletedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(5));
    }

    [Fact]
    public async Task UpdateTaskStatusAsync_ThrowsOnInvalidId()
    {
        var act = async () => await TaskService.UpdateTaskStatusAsync(99999, TaskStatus.Done);
        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("*99999*not found*");
    }

    [Fact]
    public async Task CompleteTaskAsync_ReturnsTrue_AndSetsStatus()
    {
        var task = await TaskService.CreateTaskAsync(1, "To Complete", "Desc", TaskPriority.Low);
        
        DetachAllEntities();

        var result = await TaskService.CompleteTaskAsync(task.Id);

        result.Should().BeTrue();

        var completed = await TaskRepository.GetByIdAsync(task.Id);
        completed!.Status.Should().Be(TaskStatus.Done);
    }

    [Fact]
    public async Task GetTasksByStatusAsync_FiltersCorrectly()
    {
        await TaskService.CreateTaskAsync(1, "Todo 1", "Desc", TaskPriority.Low);
        await TaskService.CreateTaskAsync(1, "Todo 2", "Desc", TaskPriority.High);
        var inProgress = await TaskService.CreateTaskAsync(1, "InProgress 1", "Desc", TaskPriority.Medium);
        
        DetachAllEntities();
        
        await TaskService.UpdateTaskStatusAsync(inProgress.Id, TaskStatus.InProgress);

        var todoTasks = await TaskService.GetTasksByStatusAsync(TaskStatus.Todo);
        var inProgressTasks = await TaskService.GetTasksByStatusAsync(TaskStatus.InProgress);

        todoTasks.Should().HaveCount(2);
        inProgressTasks.Should().HaveCount(1);
    }

    [Fact]
    public async Task GetProjectTasksAsync_ReturnsOnlyProjectTasks()
    {
        var project2 = TestFixtures.CreateProject(2, "Project 2", "Other");
        Context.Projects.Add(project2);
        await Context.SaveChangesAsync();

        DetachAllEntities();

        await TaskService.CreateTaskAsync(1, "P1 Task", "Desc", TaskPriority.Low);
        await TaskService.CreateTaskAsync(2, "P2 Task", "Desc", TaskPriority.High);

        var p1Tasks = await TaskService.GetProjectTasksAsync(1);
        var p2Tasks = await TaskService.GetProjectTasksAsync(2);

        p1Tasks.Should().HaveCount(1);
        p1Tasks.First().Title.Should().Be("P1 Task");
        p2Tasks.Should().HaveCount(1);
        p2Tasks.First().Title.Should().Be("P2 Task");
    }

    [Fact]
    public async Task UpdateTaskStatus_DoesNotResetCompletedAt_WhenAlreadyDone()
    {
        var task = await TaskService.CreateTaskAsync(1, "Double Done", "Desc", TaskPriority.Medium);
        
        DetachAllEntities();
        
        var first = await TaskService.UpdateTaskStatusAsync(task.Id, TaskStatus.Done);
        var firstCompleted = first.CompletedAt;

        DetachAllEntities();

        await Task.Delay(10); // tiny delay
        var second = await TaskService.UpdateTaskStatusAsync(task.Id, TaskStatus.Done);

        second.CompletedAt.Should().Be(firstCompleted); // Should not change
    }

    [Fact]
    public async Task DeleteTaskAsync_RemovesTask()
    {
        var task = await TaskService.CreateTaskAsync(1, "To Delete", "Desc", TaskPriority.Low);
        var taskId = task.Id;
        
        // Detach to simulate a fresh context
        DetachAllEntities();
        
        var deleted = await TaskRepository.DeleteAsync(taskId);
        
        deleted.Should().BeTrue();
        
        var fetched = await TaskRepository.GetByIdAsync(taskId);
        fetched.Should().BeNull();
    }

    [Fact]
    public async Task GetTaskAsync_ReturnsTaskWithProjectId()
    {
        var task = await TaskService.CreateTaskAsync(1, "Fetch Me", "Desc", TaskPriority.Medium);
        
        DetachAllEntities();

        var fetched = await TaskRepository.GetByIdAsync(task.Id);

        fetched.Should().NotBeNull();
        fetched!.Id.Should().Be(task.Id);
        fetched.ProjectId.Should().Be(1);
    }

    [Fact]
    public async Task CreateTaskAsync_WithHighPriority_SetsCorrectly()
    {
        var task = await TaskService.CreateTaskAsync(1, "Urgent", "Urgent task", TaskPriority.Critical);

        task.Priority.Should().Be(TaskPriority.Critical);
    }

    [Fact]
    public async Task UpdateTaskAsync_ChangesTitle()
    {
        var task = await TaskService.CreateTaskAsync(1, "Original", "Desc", TaskPriority.Medium);
        
        DetachAllEntities();

        task.Title = "Updated";
        await TaskRepository.UpdateAsync(task);

        var updated = await TaskRepository.GetByIdAsync(task.Id);
        updated!.Title.Should().Be("Updated");
    }

    [Fact]
    public async Task GetTasksByProjectAsync_FiltersCorrectly()
    {
        var project2 = TestFixtures.CreateProject(2, "Project 2", "Other");
        Context.Projects.Add(project2);
        await Context.SaveChangesAsync();

        DetachAllEntities();

        var task1 = await TaskService.CreateTaskAsync(1, "P1-T1", "Desc", TaskPriority.Low);
        var task2 = await TaskService.CreateTaskAsync(2, "P2-T1", "Desc", TaskPriority.High);

        var p1Tasks = await TaskRepository.GetByProjectIdAsync(1);
        var p2Tasks = await TaskRepository.GetByProjectIdAsync(2);

        p1Tasks.Should().HaveCount(1);
        p2Tasks.Should().HaveCount(1);
    }

    [Fact]
    public async Task GetAllTasksAsync_ReturnsAllTasks()
    {
        await TaskService.CreateTaskAsync(1, "Task 1", "Desc", TaskPriority.Low);
        await TaskService.CreateTaskAsync(1, "Task 2", "Desc", TaskPriority.High);
        await TaskService.CreateTaskAsync(1, "Task 3", "Desc", TaskPriority.Medium);

        var allTasks = await TaskRepository.GetAllAsync();

        allTasks.Should().HaveCount(3);
    }

    [Fact]
    public async Task GetTasksByStatusAsync_ReturnsDoneTasksOnly()
    {
        var t1 = await TaskService.CreateTaskAsync(1, "Task 1", "Desc", TaskPriority.Low);
        var t2 = await TaskService.CreateTaskAsync(1, "Task 2", "Desc", TaskPriority.High);

        DetachAllEntities();

        await TaskService.UpdateTaskStatusAsync(t1.Id, TaskStatus.Done);
        await TaskService.UpdateTaskStatusAsync(t2.Id, TaskStatus.InProgress);

        var doneTasks = await TaskService.GetTasksByStatusAsync(TaskStatus.Done);

        doneTasks.Should().HaveCount(1);
        doneTasks.First().Title.Should().Be("Task 1");
    }

    [Fact]
    public async Task UpdateTaskStatusAsync_CanChangeFromDoneToInProgress()
    {
        var task = await TaskService.CreateTaskAsync(1, "Reopen Me", "Desc", TaskPriority.Medium);

        DetachAllEntities();

        var done = await TaskService.UpdateTaskStatusAsync(task.Id, TaskStatus.Done);
        done.Status.Should().Be(TaskStatus.Done);

        DetachAllEntities();

        var reopened = await TaskService.UpdateTaskStatusAsync(task.Id, TaskStatus.InProgress);
        reopened.Status.Should().Be(TaskStatus.InProgress);
    }

    [Fact]
    public async Task GetTasksByStatusAsync_WithMultipleStatuses()
    {
        var t1 = await TaskService.CreateTaskAsync(1, "Todo Task", "Desc", TaskPriority.Low);
        var t2 = await TaskService.CreateTaskAsync(1, "InProgress Task", "Desc", TaskPriority.High);
        var t3 = await TaskService.CreateTaskAsync(1, "Done Task", "Desc", TaskPriority.Medium);

        DetachAllEntities();

        await TaskService.UpdateTaskStatusAsync(t2.Id, TaskStatus.InProgress);
        await TaskService.UpdateTaskStatusAsync(t3.Id, TaskStatus.Done);

        var todo = await TaskService.GetTasksByStatusAsync(TaskStatus.Todo);
        var inProgress = await TaskService.GetTasksByStatusAsync(TaskStatus.InProgress);
        var done = await TaskService.GetTasksByStatusAsync(TaskStatus.Done);

        todo.Should().HaveCount(1);
        inProgress.Should().HaveCount(1);
        done.Should().HaveCount(1);
    }
}
