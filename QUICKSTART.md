# TaskMonitor API - Quick Start Guide

## Prerequisites

- .NET 8.0 SDK or later
- Visual Studio 2022 / VS Code / Rider
- Git
- SQLite (included with .NET)

## Getting Started

### 1. Clone Repository
```bash
cd /root/.openclaw/workspace/TaskMonitor
```

### 2. Build Solution
```bash
dotnet build
```

### 3. Apply Database Migrations
```bash
cd src/TaskMonitor.Infrastructure
dotnet ef database update --startup-project ../TaskMonitor.API
cd ../..
```

Or the migrations will run automatically on first startup in `Program.cs`.

### 4. Configure JWT Secret
Edit `src/TaskMonitor.API/appsettings.json`:
```json
{
  "JwtSettings": {
    "SecretKey": "your-strong-random-secret-key-min-32-chars",
    ...
  }
}
```

Generate a secure key:
```bash
openssl rand -base64 32
```

### 5. Run Application
```bash
cd src/TaskMonitor.API
dotnet run
```

The API will start at `https://localhost:7001` or `http://localhost:5001`

### 6. Access Swagger UI
Open: `https://localhost:7001/swagger/ui/index.html`

## API Usage

### 1. Get JWT Token
```bash
curl -X POST "https://localhost:7001/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "anypassword"
  }'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Create Project
```bash
curl -X POST "https://localhost:7001/api/projects" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Project",
    "description": "Project description"
  }'
```

### 3. Create Task
```bash
curl -X POST "https://localhost:7001/api/tasks" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": 1,
    "title": "My Task",
    "description": "Task description",
    "priority": 1
  }'
```

### 4. List Tasks (Paginated)
```bash
curl -X GET "https://localhost:7001/api/tasks?pageNumber=1&pageSize=10" \
  -H "Authorization: Bearer {token}"
```

### 5. Update Task Status
```bash
curl -X PUT "https://localhost:7001/api/tasks/1/status" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "status": 1
  }'
```

### 6. Log Time
```bash
curl -X POST "https://localhost:7001/api/tasks/1/time-log" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "minutes": 30
  }'
```

### 7. Add Task Dependency
```bash
curl -X POST "https://localhost:7001/api/tasks/2/dependencies" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "dependsOnTaskId": 1
  }'
```

### 8. Bulk Create Tasks
```bash
curl -X POST "https://localhost:7001/api/tasks/bulk" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": 1,
    "tasks": [
      {
        "title": "Task 1",
        "description": "Description 1",
        "priority": 0
      },
      {
        "title": "Task 2",
        "description": "Description 2",
        "priority": 1
      }
    ]
  }'
```

### 9. Get Audit Logs
```bash
curl -X GET "https://localhost:7001/api/auditlogs" \
  -H "Authorization: Bearer {token}"
```

## Running Tests

### Run All Tests
```bash
dotnet test
```

### Run Specific Test Class
```bash
dotnet test --filter "ClassName=TasksControllerPaginationTests"
```

### Run with Verbose Output
```bash
dotnet test -l "console;verbosity=detailed"
```

## Common Tasks

### Create Database Backup
```bash
cp src/TaskMonitor.API/taskmonitor.db src/TaskMonitor.API/taskmonitor.db.backup
```

### Reset Database
```bash
rm src/TaskMonitor.API/taskmonitor.db
dotnet run --project src/TaskMonitor.API
```

### View Entity Framework Migrations
```bash
dotnet ef migrations list --startup-project src/TaskMonitor.API
```

### Create New Migration
```bash
dotnet ef migrations add MigrationName --startup-project src/TaskMonitor.API --project src/TaskMonitor.Infrastructure
```

## Project Structure

```
TaskMonitor/
├── src/
│   ├── TaskMonitor.API/
│   │   ├── Controllers/
│   │   ├── Services/
│   │   ├── Validators/
│   │   ├── Middleware/
│   │   ├── Program.cs
│   │   └── appsettings.json
│   ├── TaskMonitor.Application/
│   │   ├── Services/
│   │   └── Interfaces/
│   ├── TaskMonitor.Domain/
│   │   └── Entities/
│   ├── TaskMonitor.Infrastructure/
│   │   ├── Data/
│   │   ├── Repositories/
│   │   └── Migrations/
│   └── TaskMonitor.Tests/
│       ├── Controllers/
│       └── Helpers/
├── CHANGELOG.md
├── MIGRATION_GUIDE.md
└── FILES_CHANGED.md
```

## Important Files

- **Program.cs**: Dependency injection, middleware registration, JWT configuration
- **TaskMonitorDbContext.cs**: EF Core model configuration
- **TaskService.cs**: Business logic for tasks
- **ErrorHandlingMiddleware.cs**: Global error handling
- **appsettings.json**: Configuration (JWT secret, connection string)
- **CHANGELOG.md**: Complete feature list and migration guide

## Debugging

### Enable Debug Logging
Edit `appsettings.json`:
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Debug",
      "Microsoft.EntityFrameworkCore": "Debug"
    }
  }
}
```

### Visual Studio Debugging
1. Set breakpoints
2. Press F5 to debug
3. Use Debug → Windows → Watch to inspect variables

### VS Code Debugging
Install C# DevKit extension, then use F5 to debug.

## Common Issues

### "JWT SecretKey not configured"
- Edit `appsettings.json`
- Add `JwtSettings` section with `SecretKey`

### "Database is locked"
- Close all Visual Studio instances
- Delete `taskmonitor.db` file
- Run application to recreate

### "Port already in use"
- Change port in `launchSettings.json`
- Or kill process: `lsof -ti:5001 | xargs kill -9`

### Tests fail with authentication error
- Ensure `TestWebApplicationFactory.cs` is properly configured
- Tests use a hardcoded test token
- Check `[Authorize]` attributes on controllers

## Performance Tips

1. **Pagination**: Always use pagination for large datasets
   - Default page size: 10
   - Max page size: 100

2. **Caching**: AsNoTracking() used on all read queries
   - Reduces EF Core overhead
   - Use for read-only queries

3. **Rate Limiting**: 100 requests per minute
   - Per user/IP
   - Prevents abuse

4. **Database Indexes**: Added on frequently queried columns
   - EntityType, EntityId
   - Timestamp

## Useful Links

- [.NET 8 Documentation](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8)
- [Entity Framework Core](https://learn.microsoft.com/en-us/ef/core/)
- [ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/)
- [FluentValidation](https://docs.fluentvalidation.net/)

## Getting Help

1. Check CHANGELOG.md for feature documentation
2. Review test files for usage examples
3. Check error messages (include trace ID)
4. Review relevant controller/service files
5. Run in debug mode to inspect values

## Next Steps

1. Review CHANGELOG.md for all features
2. Run tests to verify setup
3. Test API endpoints using Swagger UI
4. Review MIGRATION_GUIDE.md for production deployment
5. Implement frontend client with JWT token handling

---

**Happy coding! 🚀**
