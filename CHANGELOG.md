# TaskMonitor API - CHANGELOG

## [v1.0.0] - 2024-02-19

### 🔒 Security Fixes

- **JWT Authentication Added**: All API endpoints (except `/api/auth/login`) now require JWT bearer token authentication
  - New `/api/auth/login` endpoint for obtaining tokens
  - `/api/auth/refresh` endpoint for token refresh
  - Token validation with configurable expiration time
  - See [Authentication & JWT](#authentication--jwt) section below

- **Input Validation (FluentValidation)**: All endpoints now validate incoming request data
  - `CreateTaskDto`: Validates ProjectId, Title (required, max 300 chars), Priority (0-3)
  - `UpdateTaskStatusDto`: Validates Status (0-3)
  - `CreateProjectDto`: Validates Name (required, max 200 chars), Description (max 1000 chars)
  - `UpdateProjectDto`: Validates Name and Description
  - Returns `400 Bad Request` with detailed validation error messages

- **Error Handling Middleware**: Global error handling with user-friendly error messages
  - Handles `ValidationException` with field-level error details
  - Handles `ArgumentException`, `KeyNotFoundException`, `InvalidOperationException`
  - Returns `400 Bad Request`, `404 Not Found`, or `500 Internal Server Error` as appropriate
  - Includes trace ID for error tracking

- **Rate Limiting**: Implemented per-user/IP rate limiting
  - 100 requests per minute per user/IP
  - Returns `429 Too Many Requests` when limit exceeded
  - Configured in `Program.cs`

### 🐛 Critical Bug Fixes

- **Optimistic Locking**: Added `RowVersion` field to `Project` and `TaskItem` entities
  - Prevents concurrent update race conditions
  - Throws `DbUpdateConcurrencyException` on conflict (caught by error handler)
  - User-friendly message: "The resource was modified by another user. Please refresh and try again."

- **Null Checks in Services**: Added comprehensive null checking
  - All repository, service, and controller dependencies validated in constructors
  - All input parameters validated before use
  - Prevents `NullReferenceException` at runtime

- **Time Tracking Calculation**: Fixed edge cases
  - `CalculateTimeTracking()` method returns percentage (0-100)
  - Handles null estimated/spent minutes safely
  - Caps percentage at 100%
  - Math: `(spentMinutes / estimatedMinutes) * 100`

- **Database Error Handling**: All repository methods wrapped in try-catch
  - Logs exceptions with context
  - Re-throws for error middleware to handle
  - Prevents silent failures

### ✨ New Features

#### 1. **Pagination**
All list endpoints now support pagination with query parameters:
- `pageNumber` (default: 1): 1-based page number
- `pageSize` (default: 10): Items per page (1-100 max)
- Response headers include:
  - `X-Total-Count`: Total items across all pages
  - `X-Page-Number`: Current page number
  - `X-Page-Size`: Items per page
  - `X-Total-Pages`: Total number of pages

**Endpoints**:
- `GET /api/tasks?pageNumber=1&pageSize=10`
- `GET /api/tasks/status/{status}?pageNumber=1&pageSize=10`
- `GET /api/tasks/project/{projectId}?pageNumber=1&pageSize=10`
- `GET /api/projects?pageNumber=1&pageSize=10`

#### 2. **Bulk Operations**
- **Bulk Create**: `POST /api/tasks/bulk` with array of tasks
  - Max 100 tasks per request
  - Returns created tasks
  
- **Bulk Delete**: `DELETE /api/tasks/bulk` with array of task IDs
  - Max 100 tasks per request
  - Logs audit entries for each deletion

**Example - Bulk Create**:
```json
POST /api/tasks/bulk
{
  "projectId": 1,
  "tasks": [
    { "title": "Task 1", "description": "Desc 1", "priority": 0 },
    { "title": "Task 2", "description": "Desc 2", "priority": 1 }
  ]
}
```

#### 3. **Task Dependencies**
Tasks can depend on other tasks. A task cannot be completed until all its dependencies are completed.

- **Add Dependency**: `POST /api/tasks/{id}/dependencies`
  - Body: `{ "dependsOnTaskId": 2 }`
  - Task cannot depend on itself
  
- **Remove Dependency**: `DELETE /api/tasks/dependencies/{dependencyId}`

- **Validation**: Attempting to complete a task with incomplete dependencies returns:
  ```json
  400 Bad Request: "Cannot complete task. There are incomplete dependencies."
  ```

#### 4. **Activity Log / Audit Trail**
Complete audit log of all entity changes:

- **Tracked Actions**: Create, Update, Delete, AddDependency, RemoveDependency, LogTime
- **Logged Information**: EntityType, EntityId, Action, UserId, Username, Changes (JSON), Timestamp

**Audit Endpoints**:
- `GET /api/auditlogs`: Get all audit logs (paginated: skip & take)
- `GET /api/auditlogs/entity/{entityType}/{entityId}`: Get logs for specific entity

**Example Response**:
```json
{
  "id": 1,
  "entityType": "Task",
  "entityId": 5,
  "action": "Create",
  "userId": null,
  "username": null,
  "changes": "Created task 'My Task'",
  "timestamp": "2024-02-19T10:30:00Z"
}
```

#### 5. **Time Tracking**
- **Log Time**: `POST /api/tasks/{id}/time-log` with minutes
  - Body: `{ "minutes": 30 }`
  - Adds to existing `TimeSpentMinutes`
  
- **Get Tracking**: `GET /api/tasks/{id}/time-tracking`
  - Returns: `{ estimatedMinutes, spentMinutes, percentageComplete }`
  - Percentage = (spentMinutes / estimatedMinutes) * 100, capped at 100%

#### 6. **Better Error Messages**
- **Field-level validation errors** from FluentValidation
- **Concurrency conflict messages** for optimistic locking
- **Dependency violation messages** for task dependencies
- **Entity not found messages** instead of silent failures
- **Trace IDs** for error correlation and debugging

#### 7. **Improved Swagger Documentation**
- Added descriptions and request/response examples
- JWT Bearer authentication documented
- All new endpoints documented with parameters and example responses

### 📊 Database Schema Changes

1. **Added Columns**:
   - `Projects.RowVersion` (byte[]) - For optimistic locking
   - `Tasks.RowVersion` (byte[]) - For optimistic locking

2. **New Tables**:
   - `AuditLogs` - Tracks all changes to entities
   - `TaskDependencies` - Tracks task-to-task dependencies

3. **New Relationships**:
   - Task → TaskDependency (one-to-many, cascade delete)
   - TaskDependency ← Task (reverse relationship for dependencies)

4. **New Indexes**:
   - `AuditLogs (EntityType, EntityId)` - For quick entity lookup
   - `AuditLogs (Timestamp)` - For chronological queries
   - `TaskDependencies (DependentTaskId, DependsOnTaskId)` - Unique constraint

### 📝 API Endpoints Summary

#### Authentication
- `POST /api/auth/login` - Get JWT token
- `POST /api/auth/refresh` - Refresh expired token

#### Tasks
- `GET /api/tasks` - List with pagination
- `GET /api/tasks/{id}` - Get single task
- `POST /api/tasks` - Create task (validated)
- `PUT /api/tasks/{id}/status` - Update status (with dependency checks)
- `PUT /api/tasks/{id}/complete` - Mark complete
- `POST /api/tasks/bulk` - Bulk create
- `DELETE /api/tasks/bulk` - Bulk delete
- `GET /api/tasks/status/{status}` - Filter by status with pagination
- `GET /api/tasks/project/{projectId}` - Filter by project with pagination
- `POST /api/tasks/{id}/dependencies` - Add dependency
- `DELETE /api/tasks/dependencies/{dependencyId}` - Remove dependency
- `POST /api/tasks/{id}/time-log` - Log time spent
- `GET /api/tasks/{id}/time-tracking` - Get time tracking info

#### Projects
- `GET /api/projects` - List with pagination
- `GET /api/projects/{id}` - Get single project
- `POST /api/projects` - Create project (validated)
- `PUT /api/projects/{id}` - Update project (validated)
- `DELETE /api/projects/{id}` - Delete project

#### Audit Logs
- `GET /api/auditlogs` - Get all audit logs
- `GET /api/auditlogs/entity/{entityType}/{entityId}` - Get entity-specific logs

### 🔧 Configuration

**appsettings.json** - JWT Settings:
```json
{
  "JwtSettings": {
    "SecretKey": "your-super-secret-key-change-this-in-production-at-least-32-characters-long",
    "Issuer": "TaskMonitorAPI",
    "Audience": "TaskMonitorClient",
    "ExpirationMinutes": 60
  }
}
```

**Important**: Change the `SecretKey` in production to a strong, random value (minimum 32 characters).

### 🧪 Testing

- **Unit tests** for services with proper dependency injection
- **Integration tests** with in-memory SQLite database
- **JWT authentication** mocked in test factory
- **Validation tests** for input validation
- **Pagination tests** for list endpoints
- **Bulk operation tests**
- **Task dependency tests**
- **Time tracking tests**
- **Audit log tests**

Run tests with: `dotnet test`

### 🚀 Migration Guide

#### Upgrading from v0.x to v1.0.0

1. **Database Migration**
   ```bash
   dotnet ef database update
   ```
   This will:
   - Add `RowVersion` column to `Projects` and `Tasks` tables
   - Create `AuditLogs` table
   - Create `TaskDependencies` table
   - Add necessary indexes

2. **Client Code Updates**
   - All endpoints now require `Authorization: Bearer <token>` header
   - Get token from `/api/auth/login` endpoint
   - Handle `400 Bad Request` responses with validation error details
   - Handle `429 Too Many Requests` responses for rate limiting
   - Implement pagination using `pageNumber` and `pageSize` query parameters
   - Update list endpoint calls to handle pagination headers

3. **Configuration Updates**
   - Add `JwtSettings` section to `appsettings.json`
   - Update `SecretKey` to a strong random value for production

4. **Breaking Changes**
   - ✅ **All endpoints now require JWT authentication** (except `/api/auth/login`)
   - ✅ **List endpoints now use pagination** (default page size 10)
   - ✅ **Input validation is enforced** (stricter validation than before)
   - ✅ **Concurrency protection enabled** (optimistic locking)

### 📦 Dependencies Added

- `FluentValidation` (11.8.0) - Input validation
- `FluentValidation.AspNetCore` (11.3.0) - ASP.NET Core integration
- `System.IdentityModel.Tokens.Jwt` (7.0.0) - JWT token handling
- `Microsoft.AspNetCore.Authentication.JwtBearer` (8.0.0) - JWT middleware

### 📚 Architecture

- **Clean Architecture**: Maintained separation of concerns
  - Domain layer: Entities, enums
  - Application layer: Services, interfaces, repositories
  - Infrastructure layer: Data context, repository implementations
  - API layer: Controllers, DTOs, validation, middleware

- **Dependency Injection**: All dependencies injected via constructors
- **SOLID Principles**: Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion
- **Error Handling**: Centralized via middleware, specific exception handling in services
- **Logging**: Integrated at service and repository level

### 🎯 Future Enhancements

- [ ] Redis caching for frequently accessed data
- [ ] User authentication with proper credentials
- [ ] Role-based access control (RBAC)
- [ ] Task comments/discussions
- [ ] File attachments
- [ ] Task templates
- [ ] Recurring tasks
- [ ] Advanced filtering and search
- [ ] WebSocket support for real-time updates
- [ ] API versioning

---

**Release Date**: 2024-02-19
**Compatibility**: .NET 8.0+
**Status**: Production Ready
