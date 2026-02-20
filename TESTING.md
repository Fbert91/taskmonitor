# TaskMonitor Testing Guide

## Overview

This project has three levels of testing:

| Level | Tool | Location | What it tests |
|-------|------|----------|---------------|
| **API/Unit** | xUnit + FluentAssertions | `src/TaskMonitor.Tests/` | Controllers, services, repositories |
| **Component** | Jest + React Testing Library + MSW | `client/__tests__/` | React components, API service layer |
| **E2E** | Playwright | `client/e2e/` | Full user flows in browser |

---

## 1. .NET API Tests (`dotnet test`)

### Setup
```bash
cd TaskMonitor
dotnet restore
```

### Run
```bash
dotnet test
```

### What's covered
- **Controllers/** — Integration tests using `WebApplicationFactory` with SQLite in-memory
  - `ProjectsControllerTests` — CRUD for projects (6 tests)
  - `TasksControllerTests` — CRUD + status workflow + filtering (12 tests)
- **Services/** — Unit tests with real SQLite in-memory DB
  - `TaskServiceTests` — Status transitions, completion, filtering, edge cases (7 tests)
  - `ProjectServiceTests` — CRUD, error handling (5 tests)
- **Fixtures.cs** — Reusable test data factories

### Key test scenarios
- Full status workflow: Todo → InProgress → Done
- CompletedAt timestamp set on Done
- Invalid ID handling (404 / exceptions)
- All priority levels (Low, Medium, High, Critical)
- Project-scoped task filtering

---

## 2. React Component Tests (`npm test`)

### Setup
```bash
cd client
npm install
# Additional test dependencies:
npm install -D jest @testing-library/react @testing-library/jest-dom @testing-library/user-event @swc/jest @swc/core msw
```

### Run
```bash
npm test
# or
npx jest
```

### What's covered
- **components/**
  - `StatusBadge` — Renders correct labels and colors for all statuses
  - `TaskCard` — Title, description, priority, interactions (complete, start)
  - `TaskBoard` — Column rendering, task placement
  - `ProjectList` — Rendering, filtering (case-insensitive, partial match)
  - `TaskForm` — Form fields, validation, submit with correct data, form reset
- **pages/**
  - `Integration` — Create task → board, move through columns, priority filtering
- **services/**
  - `api` — All API calls mocked with MSW (projects CRUD, tasks CRUD, status, filtering)

### MSW Mock Server
Mock Service Worker (`__tests__/__mocks__/handlers.ts`) provides realistic API responses for all endpoints.

---

## 3. E2E Tests (`npx playwright test`)

### Setup
```bash
cd client
npm install -D @playwright/test
npx playwright install chromium
```

### Run
```bash
# Start API and client first, or let Playwright config handle it:
npx playwright test

# With UI mode:
npx playwright test --ui

# Specific test:
npx playwright test critical-flows.spec.ts
```

### Prerequisites
- API running at `http://localhost:5000`
- Client running at `http://localhost:5173`
- (Playwright config auto-starts both if not running)

### What's covered
- Create project
- View project details
- Create task with priority
- Move task through board (drag or button)
- Complete a task
- Board column verification
- Visual regression snapshot
- Navigation and page load

---

## Test Architecture

```
TaskMonitor/
├── src/
│   ├── TaskMonitor.Tests/
│   │   ├── Controllers/
│   │   │   ├── ProjectsControllerTests.cs    # API integration tests
│   │   │   └── TasksControllerTests.cs       # API integration tests
│   │   ├── Services/
│   │   │   ├── TaskServiceTests.cs           # Service unit tests
│   │   │   └── ProjectServiceTests.cs        # Service unit tests
│   │   ├── Fixtures.cs                       # Test data factories
│   │   ├── TestWebApplicationFactory.cs      # Test server setup
│   │   └── TaskMonitor.Tests.csproj
│   └── TaskMonitor.API/
├── client/
│   ├── __tests__/
│   │   ├── __mocks__/
│   │   │   ├── handlers.ts                   # MSW API handlers
│   │   │   ├── server.ts                     # MSW server setup
│   │   │   ├── styleMock.js
│   │   │   └── fileMock.js
│   │   ├── components/
│   │   │   ├── StatusBadge.test.tsx
│   │   │   ├── TaskCard.test.tsx
│   │   │   ├── TaskBoard.test.tsx
│   │   │   ├── ProjectList.test.tsx
│   │   │   └── TaskForm.test.tsx
│   │   ├── pages/
│   │   │   └── Integration.test.tsx
│   │   ├── services/
│   │   │   └── api.test.ts
│   │   └── setup.ts
│   ├── e2e/
│   │   └── critical-flows.spec.ts
│   ├── jest.config.js
│   └── playwright.config.ts
└── TaskMonitor.sln
```

## Quick Commands

```bash
# Run all .NET tests
dotnet test

# Run with coverage
dotnet test --collect:"XPlat Code Coverage"

# Run React tests
cd client && npx jest

# Run React tests in watch mode
cd client && npx jest --watch

# Run E2E tests
cd client && npx playwright test

# Run E2E with headed browser
cd client && npx playwright test --headed
```
