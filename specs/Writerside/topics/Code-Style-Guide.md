# Code Style Guide

PixPro follows consistent coding standards across backend (NestJS/TypeScript) and frontend (Angular/TypeScript).

## General Principles

- **Readability over cleverness**: Code is read more than written
- **Consistency**: Follow existing patterns in the codebase
- **Type safety**: Leverage TypeScript's type system fully
- **Self-documenting**: Use meaningful names, minimize comments

## TypeScript Standards

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Classes | PascalCase | `UserService`, `ImageController` |
| Interfaces | PascalCase (no `I` prefix) | `User`, `ProcessingJob` |
| Types | PascalCase | `UserRole`, `ProcessingStatus` |
| Enums | PascalCase | `ImageType`, `JobStatus` |
| Functions/Methods | camelCase | `getUserById()`, `processImage()` |
| Variables | camelCase | `userRepository`, `isProcessing` |
| Constants | UPPER_SNAKE_CASE | `MAX_FILE_SIZE`, `DEFAULT_TIMEOUT` |
| Private fields | camelCase with `_` prefix | `_internalCache` |
| Angular Components | kebab-case + `.component.ts` | `login-form.component.ts` |
| Angular Services | kebab-case + `.service.ts` | `auth.service.ts` |
| Angular Guards | kebab-case + `.guard.ts` | `auth.guard.ts` |
| Angular Interceptors | kebab-case + `.interceptor.ts` | `jwt.interceptor.ts` |
| Angular Pipes | kebab-case + `.pipe.ts` | `file-size.pipe.ts` |
| Angular Directives | kebab-case + `.directive.ts` | `drag-drop.directive.ts` |

### Formatting

```typescript
// Indentation: 2 spaces
// Line length: 120 characters max
// Semicolons: Required
// Quotes: Single quotes for strings
// Trailing commas: Required in multiline

// Good
const user: User = {
  id: '123',
  email: 'user@example.com',
  name: 'John Doe',
};

// Bad
const user: User = {
  id: "123",
  email: "user@example.com",
  name: "John Doe"
};
```

## Zero `any` Policy

### Rules

- **NEVER** use `any` in production code
- **NEVER** use `as any` — create proper interfaces
- Use `unknown` + type guard when type is uncertain
- `as unknown as Tipo` only as last resort with explanatory comment

### ExtendedSession Pattern

```typescript
// types/index.ts
interface ExtendedSessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

interface ExtendedSession {
  user: ExtendedSessionUser;
}

// Usage
const user = session.user as ExtendedSessionUser;
user.id = token.id;
```

## Angular Standards

### Component Structure

```typescript
// login-form.component.ts
import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.scss',
})
export class LoginFormComponent {
  readonly loading = input<boolean>(false);
  readonly submit = output<LoginFormData>();

  onSubmit(): void {
    this.submit.emit({ email: '', password: '' });
  }
}
```

### Service Standards

```typescript
// auth.service.ts
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private readonly _isAuthenticated = signal<boolean>(false);
  readonly isAuthenticated = this._isAuthenticated.asObservable();

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password });
  }

  logout(): void {
    this._isAuthenticated.set(false);
  }
}
```

### Signal Store Standards

```typescript
// image.store.ts
import { signalStore, withState, withMethods, withHooks } from '@ngrx/signals';
import { inject } from '@angular/core';
import { ImageService } from './image.service';
import { Image } from './image.model';

export interface ImageState {
  images: Image[];
  selectedImage: Image | null;
  loading: boolean;
  error: string | null;
}

export const ImageStore = signalStore(
  { providedIn: 'root' },
  withState<ImageState>({
    images: [],
    selectedImage: null,
    loading: false,
    error: null,
  }),
  withMethods((store, imageService = inject(ImageService)) => ({
    async loadImages(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const images = await firstValueFrom(imageService.getImages());
        patchState(store, { images, loading: false });
      } catch (error) {
        patchState(store, { error: 'Failed to load images', loading: false });
      }
    },

    selectImage(image: Image): void {
      patchState(store, { selectedImage: image });
    },
  })),
  withHooks({
    onInit(store) {
      store.loadImages();
    },
  })
);
```

## Backend (NestJS) Standards

### Module Structure

```typescript
// user.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { User, UserSchema } from './schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
```

### Controller Standards

```typescript
// user.controller.ts
import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from './interfaces/user.interface';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  async findById(@Param('id') id: string): Promise<User> {
    return this.userService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new user' })
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.userService.create(createUserDto);
  }
}
```

### Service Standards

```typescript
// user.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const createdUser = new this.userModel(createUserDto);
    return createdUser.save();
  }
}
```

### DTO Standards

```typescript
// create-user.dto.ts
import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'securePassword123' })
  @IsString()
  @MinLength(8)
  @MaxLength(50)
  password: string;
}
```

### Error Handling

```typescript
// Use built-in NestJS exceptions
throw new NotFoundException('Resource not found');
throw new BadRequestException('Invalid input');
throw new UnauthorizedException('Authentication required');
throw new ForbiddenException('Access denied');
throw new ConflictException('Resource already exists');

// Custom exceptions for domain errors
export class ImageProcessingException extends Error {
  constructor(
    message: string,
    public readonly jobId: string,
    public readonly imageId: string,
  ) {
    super(message);
    this.name = 'ImageProcessingException';
  }
}
```

## Import Order

```typescript
// 1. Angular/NestJS core imports
import { Component, Injectable } from '@angular/core';

// 2. Third-party imports
import { Observable } from 'rxjs';
import { Model } from 'mongoose';

// 3. Internal imports (alphabetical)
import { UserService } from '../user.service';
import { Image } from '../models/image.model';

// 4. Relative imports
import { CreateImageDto } from './dto/create-image.dto';
```

## Linting and Formatting

### ESLint Configuration

```json
{
  "extends": [
    "@nx/eslint-plugin",
    "plugin:@typescript-eslint/recommended",
    "prettier"
  ],
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "@typescript-eslint/no-unused-vars": "error",
    "prefer-const": "error",
    "no-var": "error"
  }
}
```

### Prettier Configuration

```json
{
  "printWidth": 120,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "bracketSpacing": true,
  "arrowParens": "always"
}
```

## Pre-commit Hooks

```bash
# .husky/pre-commit
npx lint-staged

# lint-staged.config.js
module.exports = {
  '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
  '*.{json,md}': ['prettier --write'],
  '*.{css,scss}': ['prettier --write'],
};
```

## Code Review Checklist

Before submitting code:

- [ ] Code follows naming conventions
- [ ] No `any` types (use proper types or `unknown`)
- [ ] No console.log statements (use logger)
- [ ] Error handling implemented
- [ ] Unit tests written
- [ ] No hardcoded values (use config/constants)
- [ ] Imports organized correctly
- [ ] No commented-out code
- [ ] Documentation updated (if needed)

---

