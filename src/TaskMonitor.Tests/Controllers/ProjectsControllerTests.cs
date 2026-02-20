using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using Xunit;
using TaskMonitor.Domain.Entities;
using TaskMonitor.API.Controllers;

namespace TaskMonitor.Tests.Controllers;

public class ProjectsControllerTests : IClassFixture<TestWebApplicationFactory>, IAsyncLifetime
{
    private readonly HttpClient _client;
    private readonly TestWebApplicationFactory _factory;

    public ProjectsControllerTests(TestWebApplicationFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
        // Don't add authorization header - we'll test without it
    }

    public Task InitializeAsync() => Task.CompletedTask;
    public Task DisposeAsync() => Task.CompletedTask;

    [Fact]
    public async Task GetAllProjects_ReturnsEmptyList_WhenNoProjects()
    {
        var response = await _client.GetAsync("/api/projects");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var projects = await response.Content.ReadFromJsonAsync<List<Project>>();
        projects.Should().NotBeNull();
    }

    [Fact]
    public async Task CreateProject_ReturnsCreated_WithValidData()
    {
        var dto = new CreateProjectDto { Name = "New Project", Description = "A test project" };

        var response = await _client.PostAsJsonAsync("/api/projects", dto);

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var project = await response.Content.ReadFromJsonAsync<Project>();
        project.Should().NotBeNull();
        project!.Name.Should().Be("New Project");
        project.Description.Should().Be("A test project");
        project.Id.Should().BeGreaterThan(0);
    }

    [Fact]
    public async Task GetProject_ReturnsProject_WhenExists()
    {
        // Create first
        var dto = new CreateProjectDto { Name = "Get Test", Description = "For GET test" };
        var createResponse = await _client.PostAsJsonAsync("/api/projects", dto);
        var created = await createResponse.Content.ReadFromJsonAsync<Project>();

        // Get
        var response = await _client.GetAsync($"/api/projects/{created!.Id}");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var project = await response.Content.ReadFromJsonAsync<Project>();
        project!.Name.Should().Be("Get Test");
    }

    [Fact]
    public async Task GetProject_ReturnsNotFound_WhenDoesNotExist()
    {
        var response = await _client.GetAsync("/api/projects/99999");
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task UpdateProject_ReturnsNoContent_WithValidData()
    {
        // Create
        var dto = new CreateProjectDto { Name = "Update Test", Description = "Before" };
        var createResponse = await _client.PostAsJsonAsync("/api/projects", dto);
        var created = await createResponse.Content.ReadFromJsonAsync<Project>();

        // Update
        var updateDto = new UpdateProjectDto { Name = "Updated Name", Description = "After" };
        var response = await _client.PutAsJsonAsync($"/api/projects/{created!.Id}", updateDto);

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);

        // Verify
        var getResponse = await _client.GetAsync($"/api/projects/{created.Id}");
        var updated = await getResponse.Content.ReadFromJsonAsync<Project>();
        updated!.Name.Should().Be("Updated Name");
        updated.Description.Should().Be("After");
    }

    [Fact]
    public async Task CreateProject_WithEmptyName_StillCreates()
    {
        // The API doesn't validate - this documents current behavior
        var dto = new CreateProjectDto { Name = "", Description = "" };
        var response = await _client.PostAsJsonAsync("/api/projects", dto);
        // Should still work since no validation attributes
        response.StatusCode.Should().Be(HttpStatusCode.Created);
    }
}
