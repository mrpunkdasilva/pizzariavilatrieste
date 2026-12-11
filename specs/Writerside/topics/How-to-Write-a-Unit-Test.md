# How to Write a Unit Test

This guide provides a step-by-step approach to writing effective unit tests for PixPro.

## The AAA Pattern

Every unit test follows the **Arrange-Act-Assert** pattern:

```typescript
it('should return user when found', async () => {
  // Arrange - Setup test data and mocks
  const userId = '123';
  const mockUser = UserFactory.create({ _id: userId });
  jest.spyOn(userModel, 'findById').mockResolvedValue(mockUser);

  // Act - Execute the code under test
  const result = await userService.findById(userId);

  // Assert - Verify the expected outcome
  expect(result).toEqual(mockUser);
  expect(userModel.findById).toHaveBeenCalledWith(userId);
});
```

## Testing a Service Method

### Example: UserService.findById

```typescript
// user.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { UserService } from './user.service';
import { User, UserDocument } from './schemas/user.schema';
import { UserFactory } from '../../test/factories/user.factory';

describe('UserService', () => {
  let service: UserService;
  let userModel: Model<UserDocument>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getModelToken(User.name),
          useValue: {
            findById: jest.fn(),
            create: jest.fn(),
            find: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    userModel = module.get<Model<UserDocument>>(getModelToken(User.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return user when user exists', async () => {
      // Arrange
      const userId = '507f1f77bcf86cd799439011';
      const mockUser = UserFactory.create({ _id: userId });
      jest.spyOn(userModel, 'findById').mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      } as any);

      // Act
      const result = await service.findById(userId);

      // Assert
      expect(result).toEqual(mockUser);
      expect(userModel.findById).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      // Arrange
      const userId = '507f1f77bcf86cd799439011';
      jest.spyOn(userModel, 'findById').mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      } as any);

      // Act & Assert
      await expect(service.findById(userId)).rejects.toThrow(NotFoundException);
      await expect(service.findById(userId)).rejects.toThrow(
        `User with ID ${userId} not found`,
      );
    });
  });
});
```

## Testing a Controller

### Example: UserController

```typescript
// user.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UserFactory } from '../../test/factories/user.factory';

describe('UserController', () => {
  let controller: UserController;
  let service: UserService;

  const mockUserService = {
    findById: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
    service = module.get<UserService>(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return a user', async () => {
      // Arrange
      const userId = '123';
      const mockUser = UserFactory.create({ _id: userId });
      mockUserService.findById.mockResolvedValue(mockUser);

      // Act
      const result = await controller.findById(userId);

      // Assert
      expect(result).toEqual(mockUser);
      expect(service.findById).toHaveBeenCalledWith(userId);
    });
  });

  describe('create', () => {
    it('should create a new user', async () => {
      // Arrange
      const createUserDto: CreateUserDto = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'password123',
      };
      const mockUser = UserFactory.create(createUserDto);
      mockUserService.create.mockResolvedValue(mockUser);

      // Act
      const result = await controller.create(createUserDto);

      // Assert
      expect(result).toEqual(mockUser);
      expect(service.create).toHaveBeenCalledWith(createUserDto);
    });
  });
});
```

## Testing with DTOs

```typescript
// create-user.dto.spec.ts
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateUserDto } from './create-user.dto';

describe('CreateUserDto', () => {
  it('should validate a valid DTO', async () => {
    // Arrange
    const dto = plainToInstance(CreateUserDto, {
      email: 'test@example.com',
      name: 'Test User',
      password: 'password123',
    });

    // Act
    const errors = await validate(dto);

    // Assert
    expect(errors).toHaveLength(0);
  });

  it('should fail validation with invalid email', async () => {
    // Arrange
    const dto = plainToInstance(CreateUserDto, {
      email: 'invalid-email',
      name: 'Test User',
      password: 'password123',
    });

    // Act
    const errors = await validate(dto);

    // Assert
    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('email');
  });

  it('should fail validation with short password', async () => {
    // Arrange
    const dto = plainToInstance(CreateUserDto, {
      email: 'test@example.com',
      name: 'Test User',
      password: 'short',
    });

    // Act
    const errors = await validate(dto);

    // Assert
    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('password');
  });
});
```

## Testing Event Handlers

```typescript
// image-events.handler.spec.ts
import { ImageEventsHandler } from './image-events.handler';
import { EventBus } from '@nestjs/cqrs';
import { ImageUploadedEvent } from './events/image-uploaded.event';

describe('ImageEventsHandler', () => {
  let handler: ImageEventsHandler;
  let eventBus: EventBus;

  const mockEventBus = {
    publish: jest.fn(),
  };

  beforeEach(async () => {
    handler = new ImageEventsHandler(mockEventBus as any);
    eventBus = mockEventBus as any;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('handleImageUploaded', () => {
    it('should publish processing command when image is uploaded', async () => {
      // Arrange
      const event = new ImageUploadedEvent({
        imageId: '123',
        userId: 'user123',
        cloudinaryPublicId: 'abc123',
        mimeType: 'image/jpeg',
      });

      // Act
      await handler.handleImageUploaded(event);

      // Assert
      expect(eventBus.publish).toHaveBeenCalled();
      const publishedCommand = eventBus.publish.mock.calls[0][0];
      expect(publishedCommand.imageId).toBe('123');
      expect(publishedCommand.modelType).toBe('enhance');
    });
  });
});
```

## Common Mocking Patterns

### Mocking Repositories

```typescript
const mockRepository = {
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
};

// In test
jest.spyOn(mockRepository, 'find').mockResolvedValue([user1, user2]);
```

### Mocking External Services

```typescript
// Mock Cloudinary
const mockCloudinaryService = {
  upload: jest.fn(),
  destroy: jest.fn(),
  url: jest.fn(),
};

// In test
jest.spyOn(mockCloudinaryService, 'upload').mockResolvedValue({
  public_id: 'test123',
  secure_url: 'https://res.cloudinary.com/test/image/upload/test123',
});
```

### Mocking Kafka Producer

```typescript
// Mock Kafka producer
const mockKafkaProducer = {
  send: jest.fn().mockResolvedValue(undefined),
  connect: jest.fn(),
  disconnect: jest.fn(),
};

// In test
jest.spyOn(mockKafkaProducer, 'send').mockResolvedValue(undefined);

// Verify event was published
expect(mockKafkaProducer.send).toHaveBeenCalledWith({
  topic: 'pixpro.image.events',
  messages: [
    {
      key: expect.any(String),
      value: expect.stringContaining('ImageUploaded'),
    },
  ],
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

## Debugging Failing Tests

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