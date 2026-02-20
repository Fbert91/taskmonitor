using System.Security.Claims;
using System.Text;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using TaskMonitor.Infrastructure.Data;

namespace TaskMonitor.Tests;

public class TestWebApplicationFactory : WebApplicationFactory<Program>
{
    public const string TestToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwibmFtZSI6InRlc3QtdXNlciIsImlhdCI6MTUxNjIzOTAyMn0.e8N9KPqhXVvOwOGZi1UzF-nh_guwUAqBKYPxgdZ_V7s";
    
    // Keep the connection open for the lifetime of the factory
    private SqliteConnection? _connection;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            // Remove existing DbContext registration
            var descriptor = services.SingleOrDefault(
                d => d.ServiceType == typeof(DbContextOptions<TaskMonitorDbContext>));
            if (descriptor != null)
                services.Remove(descriptor);

            // Create and keep open the connection to maintain in-memory database
            _connection = new SqliteConnection("DataSource=:memory:");
            _connection.Open();

            // Use SQLite in-memory for tests with persistent connection
            services.AddDbContext<TaskMonitorDbContext>(options =>
            {
                options.UseSqlite(_connection);
                options.EnableSensitiveDataLogging(true);
            });

            // Override JWT settings for testing with a fixed secret key
            services.PostConfigure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, options =>
            {
                var testKey = "your-super-secret-key-change-this-in-production-at-least-32-characters-long";
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = false,
                    ValidateIssuer = false,
                    ValidateAudience = false,
                    ValidateLifetime = false,
                    ClockSkew = TimeSpan.Zero
                };
            });

            // Build and migrate
            var sp = services.BuildServiceProvider();
            using var scope = sp.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<TaskMonitorDbContext>();
            db.Database.EnsureCreated();
        });

        builder.UseEnvironment("Testing");
        
        // Configure the app to disable HTTPS redirection in test environment
        builder.Configure(app =>
        {
            // Don't use HTTPS redirection in testing
            var env = app.ApplicationServices.GetRequiredService<IWebHostEnvironment>();
            if (env.EnvironmentName != "Testing")
            {
                app.UseHttpsRedirection();
            }
        });
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        
        if (disposing)
        {
            _connection?.Dispose();
        }
    }
}
