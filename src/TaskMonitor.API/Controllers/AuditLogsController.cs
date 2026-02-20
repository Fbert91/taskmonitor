using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskMonitor.Application.Interfaces;
using TaskMonitor.Domain.Entities;

namespace TaskMonitor.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AuditLogsController : ControllerBase
{
    private readonly IAuditLogRepository _auditLogRepository;
    private readonly ILogger<AuditLogsController> _logger;

    public AuditLogsController(IAuditLogRepository auditLogRepository, ILogger<AuditLogsController> logger)
    {
        _auditLogRepository = auditLogRepository ?? throw new ArgumentNullException(nameof(auditLogRepository));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<AuditLog>>> GetAllAuditLogs(
        [FromQuery] int skip = 0,
        [FromQuery] int take = 100)
    {
        if (skip < 0 || take < 1 || take > 100)
            return BadRequest(new { message = "Invalid pagination parameters" });

        try
        {
            var logs = await _auditLogRepository.GetAllAsync(skip, take);
            return Ok(logs);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting audit logs");
            return StatusCode(500, new { message = "An error occurred while retrieving audit logs" });
        }
    }

    [HttpGet("entity/{entityType}/{entityId}")]
    public async Task<ActionResult<IEnumerable<AuditLog>>> GetEntityAuditLogs(string entityType, int entityId)
    {
        if (string.IsNullOrWhiteSpace(entityType) || entityId <= 0)
            return BadRequest(new { message = "Invalid entity type or ID" });

        try
        {
            var logs = await _auditLogRepository.GetByEntityAsync(entityType, entityId);
            return Ok(logs);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting entity audit logs");
            return StatusCode(500, new { message = "An error occurred while retrieving audit logs" });
        }
    }
}
