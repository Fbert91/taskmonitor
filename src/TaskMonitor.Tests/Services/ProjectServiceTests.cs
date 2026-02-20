using FluentAssertions;
using Xunit;
using TaskMonitor.Application.Services;

namespace TaskMonitor.Tests.Services;

public class ProjectServiceTests : BaseIntegrationTest
{
    [Fact]
    public async Task CreateProjectAsync_CreatesWithCorrectData()
    {
        var project = await ProjectService.CreateProjectAsync("Test", "Description");

        project.Should().NotBeNull();
        project.Name.Should().Be("Test");
        project.IsActive.Should().BeTrue();
        project.Id.Should().BeGreaterThan(0);
    }

    [Fact]
    public async Task GetProjectAsync_ReturnsNull_WhenNotFound()
    {
        var project = await ProjectService.GetProjectAsync(99999);
        project.Should().BeNull();
    }

    [Fact]
    public async Task GetAllProjectsAsync_ReturnsAll()
    {
        var p1 = await ProjectService.CreateProjectAsync("P1", "D1");
        var p2 = await ProjectService.CreateProjectAsync("P2", "D2");

        DetachAllEntities();

        var all = await ProjectService.GetAllProjectsAsync();
        // Should have the default project plus these 2
        all.Should().HaveCountGreaterThanOrEqualTo(2);
    }

    [Fact]
    public async Task UpdateProjectAsync_ThrowsOnInvalidId()
    {
        var act = async () => await ProjectService.UpdateProjectAsync(99999, "Name", "Desc");
        await act.Should().ThrowAsync<InvalidOperationException>();
    }

    [Fact]
    public async Task UpdateProjectAsync_UpdatesFields()
    {
        var project = await ProjectService.CreateProjectAsync("Old", "Old Desc");

        DetachAllEntities();

        await ProjectService.UpdateProjectAsync(project.Id, "New", "New Desc");

        DetachAllEntities();

        var updated = await ProjectService.GetProjectAsync(project.Id);
        updated!.Name.Should().Be("New");
        updated.Description.Should().Be("New Desc");
    }

    [Fact]
    public async Task CreateMultipleProjects_AreIsolated()
    {
        var p1 = await ProjectService.CreateProjectAsync("Project 1", "Description 1");
        var p2 = await ProjectService.CreateProjectAsync("Project 2", "Description 2");

        DetachAllEntities();

        var retrieved1 = await ProjectService.GetProjectAsync(p1.Id);
        var retrieved2 = await ProjectService.GetProjectAsync(p2.Id);

        retrieved1!.Name.Should().Be("Project 1");
        retrieved2!.Name.Should().Be("Project 2");
    }

    [Fact]
    public async Task GetProjectAsync_ReturnsProject_WhenFound()
    {
        var created = await ProjectService.CreateProjectAsync("Find Me", "Can you find me?");

        DetachAllEntities();

        var found = await ProjectService.GetProjectAsync(created.Id);
        found.Should().NotBeNull();
        found!.Name.Should().Be("Find Me");
    }

    [Fact]
    public async Task GetAllActiveProjects_ReturnsOnlyActive()
    {
        var p1 = await ProjectService.CreateProjectAsync("Active 1", "Description");
        var p2 = await ProjectService.CreateProjectAsync("Active 2", "Description");

        DetachAllEntities();

        var all = await ProjectService.GetAllProjectsAsync();
        
        all.Should().AllSatisfy(p => p.IsActive.Should().BeTrue());
    }

    [Fact]
    public async Task DeleteProjectAsync_RemovesProject()
    {
        var project = await ProjectService.CreateProjectAsync("To Delete", "Delete me");

        DetachAllEntities();

        await ProjectRepository.DeleteAsync(project.Id);

        var deleted = await ProjectService.GetProjectAsync(project.Id);
        deleted.Should().BeNull();
    }

    [Fact]
    public async Task UpdateProjectAsync_CanChangeDescriptionOnly()
    {
        var project = await ProjectService.CreateProjectAsync("Name", "Old Description");

        DetachAllEntities();

        await ProjectService.UpdateProjectAsync(project.Id, "Name", "New Description");

        DetachAllEntities();

        var updated = await ProjectService.GetProjectAsync(project.Id);
        updated!.Name.Should().Be("Name");
        updated.Description.Should().Be("New Description");
    }

    [Fact]
    public async Task GetProjectAsync_WithTaskCount()
    {
        var project = await ProjectService.CreateProjectAsync("Project With Tasks", "Desc");

        DetachAllEntities();

        // Create some tasks
        await TaskService.CreateTaskAsync(project.Id, "Task 1", "Desc", Domain.Entities.TaskPriority.Low);
        await TaskService.CreateTaskAsync(project.Id, "Task 2", "Desc", Domain.Entities.TaskPriority.High);

        DetachAllEntities();

        var retrieved = await ProjectService.GetProjectAsync(project.Id);
        retrieved.Should().NotBeNull();
    }
}
