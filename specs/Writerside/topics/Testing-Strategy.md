# Testing Strategy

PixPro uses a comprehensive testing strategy covering unit, integration, mutation, and end-to-end tests.

## Testing Pyramid

```
                    ┌─────────┐
                    │   E2E   │  ← Few tests, high confidence
                    │  (10%)  │
                   ┌┴─────────┴┐
                   │Integration│  ← Medium tests, API contracts
                   │   (20%)   │
                  ┌┴───────────┴┐
                  │  Mutation    │  ← Stryker mutation testing
                  │   (10%)      │
                 ┌┴─────────────┴┐
                 │    Unit        │  ← Many tests, fast feedback
                 │    (60%)       │
                 └───────────────┘
```

## Test Types

### Unit Tests

| Aspect | Details |
|--------|---------|
| **Framework** | Jest + Angular Testing Utilities |
| **Scope** | Services, components, pipes, guards |
| **Mocking** | Jest mocks, no external dependencies |
| **Speed** | < 100ms per test |
| **Coverage Target** | > 80% |

**What to Test**:
- Services with mocked dependencies
- Component rendering and interactions
- Pipes and utility functions
- Guards and interceptors
- Signal stores

**What NOT to Test**:
- Framework internals (Angular, NestJS)
- Third-party libraries
- Database queries (use integration tests)

### Component Tests

| Aspect | Details |
|--------|---------|
| **Framework** | Jest + Angular Testing Utilities |
| **Scope** | Angular components (rendering, interaction, state) |
| **Mocking** | Services, child components |
| **Speed** | < 200ms per test |
| **Coverage Target** | Main flows |

**What to Test**:
- Component rendering with different inputs
- User interactions (click, input, submit)
- State changes and signal updates
- Error states and loading states
- Accessibility (aria labels, roles)
- Output emissions

**Component Test Example**:

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginFormComponent } from './login-form.component';
import { AuthService } from '../../core/auth/auth.service';

describe('LoginFormComponent', () => {
  let component: LoginFormComponent;
  let fixture: ComponentFixture<LoginFormComponent>;
  let authService: jest.Mocked<AuthService>;

  beforeEach(async () => {
    authService = {
      login: jest.fn(),
      isLoading: signal(false),
    } as unknown as jest.Mocked<AuthService>;

    await TestBed.configureTestingModule({
      imports: [LoginFormComponent],
      providers: [
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render form elements', () => {
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('input[type="email"]')).toBeTruthy();
    expect(compiled.querySelector('input[type="password"]')).toBeTruthy();
    expect(compiled.querySelector('button[type="submit"]')).toBeTruthy();
  });

  it('should emit submit event when form is valid', () => {
    const emitSpy = jest.spyOn(component.submit, 'emit');
    component.onSubmit();
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should show loading state when isLoading is true', () => {
    authService.isLoading.set(true);
    fixture.detectChanges();
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('button[type="submit"]').disabled).toBe(true);
  });

  it('should display error message when provided', () => {
    component.error.set('Invalid credentials');
    fixture.detectChanges();
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('[role="alert"]')).toBeTruthy();
  });
});
```

### Mutation Tests

| Aspect | Details |
|--------|---------|
| **Framework** | Stryker Mutator |
| **Scope** | Services, controllers, pipes, utilities |
| **Goal** | Verify test suite quality by introducing bugs |
| **Speed** | Slower (runs tests against mutants) |
| **Threshold** | > 70% mutation score |

**What to Test**:
- Business logic in services
- Validation in controllers
- Pure functions in pipes and utilities
- Complex conditional logic

**Configuration**:

```json
// stryker.config.json
{
  "mutator": "typescript",
  "packageManager": "npm",
  "reporters": ["html", "clear-text", "progress"],
  "testRunner": "jest",
  "coverageAnalysis": "perTest",
  "thresholds": {
    "high": 80,
    "low": 70,
    "break": 60
  },
  "mutate": [
    "api/src/**/*.ts",
    "web/src/**/*.ts",
    "!**/*.spec.ts",
    "!**/*.test.ts",
    "!**/main.ts",
    "!**/module.ts"
  ]
}
```

**Running Mutation Tests**:

```bash
# Run mutation tests
npx stryker run

# Run with specific config
npx stryker run --configFile stryker.config.json

# Run in CI (fails if threshold not met)
npx stryker run --ci
```

**Mutation Score Interpretation**:

| Score | Meaning |
|-------|---------|
| 90-100% | Excellent test suite |
| 80-89% | Good test suite |
| 70-79% | Acceptable, needs improvement |
| 60-69% | Poor, tests are missing |
| < 60% | Critical, tests are ineffective |

### Integration Tests

| Aspect | Details |
|--------|---------|
| **Framework** | Jest + Supertest |
| **Scope** | API endpoints, database interactions |
| **Database** | Test MongoDB instance |
| **Speed** | < 5s per test |
| **Coverage Target** | Critical paths |

**What to Test**:
- API endpoint request/response
- Database CRUD operations
- Authentication flows
- Event publishing/consuming
- WebSocket connections

### End-to-End Tests

| Aspect | Details |
|--------|---------|
| **Framework** | Playwright |
| **Scope** | Full user workflows |
| **Environment** | Staging-like setup |
| **Speed** | < 30s per test |
| **Coverage Target** | Critical user journeys |

**What to Test**:
- User registration → login → upload → process → download
- Project creation → folder management → image assignment
- Real-time notifications
- Error scenarios and edge cases

## Test File Structure

```
apps/api/src/modules/users/
├── user.controller.ts
├── user.service.ts
├── user.module.ts
├── schemas/
│   └── user.schema.ts
├── dto/
│   └── create-user.dto.ts
└── __tests__/
    ├── user.controller.spec.ts      # Unit tests
    ├── user.service.spec.ts         # Unit tests
    └── user.integration.spec.ts      # Integration tests

apps/web/src/features/auth/
├── components/
│   └── login-form/
│       ├── login-form.component.ts
│       ├── login-form.component.html
│       └── login-form.component.spec.ts
├── services/
│   └── auth.service.spec.ts
└── guards/
    └── auth.guard.spec.ts
```

## Running Tests

### Unit Tests

```bash
# Run all unit tests
npm test

# Run specific project tests
cd api && npm run test
cd web && npm run test

# Run with coverage
cd api && npm run test -- --coverage
cd web && npm run test -- --coverage

# Run in watch mode
cd api && npm run test -- --watch
```

### Mutation Tests

```bash
# Run Stryker mutation tests
npx stryker run

# Run with specific config
npx stryker run --configFile stryker.config.json

# Run in CI mode (fails if threshold not met)
npx stryker run --ci

# Generate HTML report
npx stryker run --reporters html
```

### Integration Tests

```bash
# Start test infrastructure
docker-compose -f docker-compose.test.yml up -d

# Run integration tests
npx nx run api:test:integration

# Run with database cleanup
npx nx run api:test:integration --cleanup
```

### E2E Tests

```bash
# Run all E2E tests
npx nx run e2e:e2e

# Run with UI (debug mode)
npx nx run e2e:e2e --ui

# Run specific test file
npx nx run e2e:e2e --spec=tests/auth.spec.ts
```

## Coverage Requirements

### Code Coverage

| Metric | Minimum | Target |
|--------|---------|--------|
| Statements | 70% | 80% |
| Branches | 60% | 75% |
| Functions | 70% | 80% |
| Lines | 70% | 80% |

### Mutation Score

| Metric | Minimum | Target |
|--------|---------|--------|
| Mutation Score | 60% | 75% |
| Killed Mutants | 70% | 85% |
| Survived Mutants | < 30% | < 15% |

### Coverage by Layer

| Layer | Code Coverage | Mutation Score |
|-------|--------------|----------------|
| Services | 100% | 80% |
| Guards/Interceptors | 100% | 75% |
| Pipes | 100% | 80% |
| Controllers | 100% | 75% |
| Components | Main flows | 60% |
| Pages | Main flows | 50% |

## Test Naming Convention

```typescript
// Pattern: should <expected behavior> when <condition>

describe('UserService', () => {
  describe('findById', () => {
    it('should return user when user exists', async () => {
      // ...
    });

    it('should throw NotFoundException when user does not exist', async () => {
      // ...
    });

    it('should throw DatabaseException when database fails', async () => {
      // ...
    });
  });
});
```

## AAA Pattern

Every unit test follows the **Arrange-Act-Assert** pattern:

```typescript
it('should return user data when valid ID is provided', async () => {
  // Arrange
  const userId = 'user-123';
  const mockUser: User = { id: userId, name: 'Test User' };
  jest.spyOn(userService, 'findById').mockReturnValue(of(mockUser));

  // Act
  const result = await getUser(userId);

  // Assert
  expect(result).toEqual(mockUser);
  expect(userService.findById).toHaveBeenCalledWith(userId);
});
```

## Angular Component Testing

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginFormComponent } from './login-form.component';

describe('LoginFormComponent', () => {
  let component: LoginFormComponent;
  let fixture: ComponentFixture<LoginFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render form elements', () => {
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('input[type="email"]')).toBeTruthy();
    expect(compiled.querySelector('input[type="password"]')).toBeTruthy();
    expect(compiled.querySelector('button[type="submit"]')).toBeTruthy();
  });

  it('should emit submit event when form is valid', () => {
    const emitSpy = jest.spyOn(component.submit, 'emit');
    component.onSubmit();
    expect(emitSpy).toHaveBeenCalled();
  });
});
```

## Angular Service Testing

```typescript
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService],
    });
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should login successfully', () => {
    const mockResponse = { token: 'abc123' };
    jest.spyOn(service['http'], 'post').mockReturnValue(of(mockResponse));

    service.login('test@example.com', 'password').subscribe((response) => {
      expect(response.token).toBe('abc123');
    });
  });
});
```

## Playwright E2E Testing

### Configuration

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:4200',
    reuseExistingServer: !process.env.CI,
  },
});
```

### E2E Test Examples

#### Authentication Flow

```typescript
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should login successfully with valid credentials', async ({ page }) => {
    // Arrange
    await page.goto('/login');

    // Act
    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();

    // Assert
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText('Welcome back')).toBeVisible();
  });

  test('should show error on invalid credentials', async ({ page }) => {
    // Arrange
    await page.goto('/login');

    // Act
    await page.getByLabel('Email').fill('wrong@example.com');
    await page.getByLabel('Password').fill('wrongpassword');
    await page.getByRole('button', { name: /sign in/i }).click();

    // Assert
    await expect(page.getByText('Invalid credentials')).toBeVisible();
  });

  test('should logout successfully', async ({ page }) => {
    // Arrange
    await page.goto('/login');
    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    // Act
    await page.getByRole('button', { name: /logout/i }).click();

    // Assert
    await expect(page).toHaveURL(/\/login/);
  });
});
```

#### Image Upload Flow

```typescript
// e2e/images.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Image Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should upload image successfully', async ({ page }) => {
    // Arrange
    await page.goto('/images');

    // Act
    const fileInput = page.getByLabel('Upload images');
    await fileInput.setInputFiles('test/fixtures/sample-image.jpg');
    await page.getByRole('button', { name: /upload/i }).click();

    // Assert
    await expect(page.getByText('Upload complete')).toBeVisible();
    await expect(page.getByAltText('sample-image')).toBeVisible();
  });

  test('should display image gallery', async ({ page }) => {
    // Arrange
    await page.goto('/images');

    // Assert
    await expect(page.getByRole('heading', { name: /my images/i })).toBeVisible();
    await expect(page.getByRole('list')).toBeVisible();
  });

  test('should delete image', async ({ page }) => {
    // Arrange
    await page.goto('/images');
    const imageCard = page.getByTestId('image-card').first();
    await imageCard.hover();

    // Act
    await page.getByRole('button', { name: /delete/i }).first().click();
    await page.getByRole('button', { name: /confirm/i }).click();

    // Assert
    await expect(page.getByText('Image deleted')).toBeVisible();
  });
});
```

#### Processing Flow

```typescript
// e2e/processing.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Image Processing', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should process image with AI model', async ({ page }) => {
    // Arrange
    await page.goto('/images');
    await page.getByTestId('image-card').first().click();

    // Act
    await page.getByRole('button', { name: /process/i }).click();
    await page.getByRole('radio', { name: /enhance/i }).check();
    await page.getByRole('button', { name: /start processing/i }).click();

    // Assert
    await expect(page.getByText('Processing started')).toBeVisible();
    await expect(page.getByRole('progressbar')).toBeVisible();
  });

  test('should show processing progress in real-time', async ({ page }) => {
    // Arrange
    await page.goto('/processing');

    // Assert
    await expect(page.getByText('Processing queue')).toBeVisible();
    await expect(page.getByRole('list')).toBeVisible();
  });

  test('should display processed result', async ({ page }) => {
    // Arrange
    await page.goto('/processing');
    const completedJob = page.getByTestId('job-card').filter({ hasText: 'Completed' }).first();
    await completedJob.click();

    // Assert
    await expect(page.getByRole('heading', { name: /result/i })).toBeVisible();
    await expect(page.getByRole('img', { name: /processed/i })).toBeVisible();
  });
});
```

#### Project Management Flow

```typescript
// e2e/projects.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Project Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should create new project', async ({ page }) => {
    // Arrange
    await page.goto('/projects');

    // Act
    await page.getByRole('button', { name: /new project/i }).click();
    await page.getByLabel('Project name').fill('Test Project');
    await page.getByLabel('Description').fill('E2E test project');
    await page.getByRole('button', { name: /create/i }).click();

    // Assert
    await expect(page.getByText('Project created')).toBeVisible();
    await expect(page.getByText('Test Project')).toBeVisible();
  });

  test('should organize images into folders', async ({ page }) => {
    // Arrange
    await page.goto('/projects');
    await page.getByText('Test Project').click();

    // Act
    await page.getByRole('button', { name: /new folder/i }).click();
    await page.getByLabel('Folder name').fill('Q1 Campaign');
    await page.getByRole('button', { name: /create/i }).click();

    // Assert
    await expect(page.getByText('Folder created')).toBeVisible();
    await expect(page.getByText('Q1 Campaign')).toBeVisible();
  });
});
```

### Playwright Best Practices

- [ ] Use semantic locators (`getByRole`, `getByLabel`, `getByText`)
- [ ] Avoid CSS selectors and XPath when possible
- [ ] Use `test.describe` to group related tests
- [ ] Use `beforeEach` for common setup
- [ ] Use `data-testid` only when semantic locators aren't enough
- [ ] Add assertions for both success and error states
- [ ] Use `expect(locator).toBeVisible()` instead of `waitForSelector`
- [ ] Run tests in CI with `--forbidOnly` to prevent accidental `.only`

### Running Playwright Tests

```bash
# Run all E2E tests
npx playwright test

# Run with UI mode
npx playwright test --ui

# Run specific test file
npx playwright test e2e/auth.spec.ts

# Run in headed mode (see browser)
npx playwright test --headed

# Generate HTML report
npx playwright show-report

# Run in CI mode
npx playwright test --forbidOnly
```

## Common Mocking Patterns

### Mocking Angular Services

```typescript
const mockAuthService = {
  isAuthenticated: jest.fn(() => of(true)),
  login: jest.fn(),
  logout: jest.fn(),
};

TestBed.configureTestingModule({
  providers: [
    { provide: AuthService, useValue: mockAuthService },
  ],
});
```

### Mocking Router

```typescript
const mockRouter = {
  navigate: jest.fn(),
  events: of(new NavigationEnd(1, '/test', '/test')),
};

TestBed.configureTestingModule({
  providers: [
    { provide: Router, useValue: mockRouter },
  ],
});
```

### Mocking Kafka Producer

```typescript
const mockKafkaProducer = {
  send: jest.fn().mockResolvedValue(undefined),
  connect: jest.fn(),
  disconnect: jest.fn(),
};

jest.spyOn(mockKafkaProducer, 'send').mockResolvedValue(undefined);

// Verify event was published
expect(mockKafkaProducer.send).toHaveBeenCalledWith({
  topic: 'pixpro.image.events',
  messages: [{
    key: expect.any(String),
    value: expect.stringContaining('ImageUploaded'),
  }],
});
```

## Test Best Practices

### Do's

- [ ] Test one thing per test case
- [ ] Use descriptive test names
- [ ] Keep tests independent and isolated
- [ ] Use factories for test data
- [ ] Mock external dependencies
- [ ] Test edge cases and error scenarios
- [ ] Keep tests fast (< 100ms)

### Don'ts

- [ ] Don't test implementation details
- [ ] Don't use real databases in unit tests
- [ ] Don't make tests depend on each other
- [ ] Don't test multiple behaviors in one test
- [ ] Don't ignore failing tests
- [ ] Don't write tests that always pass

## Debugging Tests

```bash
# Run specific test file
npx jest user.service.spec.ts

# Run with verbose output
npx jest user.service.spec.ts --verbose

# Run tests matching pattern
npx jest --testNamePattern="should return user"

# Debug with Node inspector
node --inspect-brk node_modules/.bin/jest --runInBand
```

## Performance Testing

| Tool | Purpose | Frequency |
|------|---------|-----------|
| **k6** | API load testing | Weekly |
| **Lighthouse** | Frontend performance | Per release |
| **Artillery** | WebSocket load testing | Per release |

## Test Maintenance

- Review and update tests during refactoring
- Remove obsolete tests when features are deleted
- Keep tests independent and isolated
- Avoid test interdependencies
- Update snapshots intentionally (`--updateSnapshot`)

---

