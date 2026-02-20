using Microsoft.AspNetCore.Mvc;
using TaskMonitor.API.Services;

namespace TaskMonitor.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthenticationService _authService;
    private readonly ILogger<AuthController> _logger;

    public AuthController(IAuthenticationService authService, ILogger<AuthController> logger)
    {
        _authService = authService ?? throw new ArgumentNullException(nameof(authService));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    [HttpPost("login")]
    public ActionResult<LoginResponseDto> Login([FromBody] LoginRequestDto request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
                return BadRequest(new { message = "Username and password are required" });

            // In a real application, you would validate the username and password against a user database
            // For demo purposes, we'll accept any non-empty credentials
            var token = _authService.GenerateToken(1, request.Username);
            
            _logger.LogInformation("User {Username} logged in successfully", request.Username);
            
            return Ok(new LoginResponseDto { Token = token });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during login");
            return StatusCode(500, new { message = "An error occurred during login" });
        }
    }

    [HttpPost("refresh")]
    public ActionResult<LoginResponseDto> RefreshToken([FromBody] RefreshTokenRequestDto request)
    {
        try
        {
            var result = _authService.ValidateToken(request.Token);
            if (result == null)
                return Unauthorized(new { message = "Invalid token" });

            var (userId, username) = result.Value;
            var newToken = _authService.GenerateToken(userId, username);
            
            _logger.LogInformation("Token refreshed for user {Username}", username);
            
            return Ok(new LoginResponseDto { Token = newToken });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during token refresh");
            return StatusCode(500, new { message = "An error occurred during token refresh" });
        }
    }
}

public class LoginRequestDto
{
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class RefreshTokenRequestDto
{
    public string Token { get; set; } = string.Empty;
}

public class LoginResponseDto
{
    public string Token { get; set; } = string.Empty;
}
