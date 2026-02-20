using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskMonitor.Application.Interfaces;
using TaskMonitor.Domain.Entities;

namespace TaskMonitor.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _projectService;
    private readonly IProjectRepository _projectRepository;
    private readonly ILogger<ProjectsController> _logger;

    public ProjectsController(
        IProjectService projectService,
        IProjectRepository projectRepository,
        ILogger<ProjectsController> logger)
    {
        _projectService = projectService ?? throw new ArgumentNullException(nameof(projectService));
        _projectRepository = projectRepository ?? throw new ArgumentNullException(nameof(projectRepository));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    [HttpGet]
    [Authorize]
    public async Task<ActionResult<IEnumerable<Project>>> GetAllProjects(
        [FromQuery] int pageNumber = 1, 
        [FromQuery] int pageSize = 10)
    {
        if (pageNumber < 1 || pageSize < 1 || pageSize > 100)
            return BadRequest(new { message = "Invalid pagination parameters" });

        try
        {
            var projects = await _projectRepository.GetAllPaginatedAsync(pageNumber, pageSize);
            
            Response.Headers.Add("X-Total-Count", projects.TotalCount.ToString());
            Response.Headers.Add("X-Page-Number", projects.PageNumber.ToString());
            Response.Headers.Add("X-Page-Size", projects.PageSize.ToString());
            Response.Headers.Add("X-Total-Pages", projects.TotalPages.ToString());
            
            return Ok(projects.Items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting all projects");
            return StatusCode(500, new { message = "An error occurred while retrieving projects" });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Project>> GetProject(int id)
    {
        if (id <= 0)
            return BadRequest(new { message = "Invalid project ID" });

        try
        {
            var project = await _projectService.GetProjectAsync(id);
            if (project == null) return NotFound(new { message = "Project not found" });
            return Ok(project);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting project");
            return StatusCode(500, new { message = "An error occurred while retrieving the project" });
        }
    }

    [HttpPost]
    public async Task<ActionResult<Project>> CreateProject([FromBody] CreateProjectDto dto)
    {
        try
        {
            var project = await _projectService.CreateProjectAsync(dto.Name, dto.Description);
            return CreatedAtAction(nameof(GetProject), new { id = project.Id }, project);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating project");
            return StatusCode(500, new { message = "An error occurred while creating the project" });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProject(int id, [FromBody] UpdateProjectDto dto)
    {
        if (id <= 0)
            return BadRequest(new { message = "Invalid project ID" });

        try
        {
            await _projectService.UpdateProjectAsync(id, dto.Name, dto.Description);
            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating project");
            return StatusCode(500, new { message = "An error occurred while updating the project" });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProject(int id)
    {
        if (id <= 0)
            return BadRequest(new { message = "Invalid project ID" });

        try
        {
            var deleted = await _projectRepository.DeleteAsync(id);
            if (!deleted) return NotFound(new { message = "Project not found" });
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting project");
            return StatusCode(500, new { message = "An error occurred while deleting the project" });
        }
    }
}

public class CreateProjectDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class UpdateProjectDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

