# PR Code Review Guidelines

Code reviews are essential for maintaining code quality, sharing knowledge, and catching bugs early.

## Pull Request Requirements

### Before Creating a PR

- [ ] Branch is up to date with `develop`
- [ ] All tests pass locally
- [ ] Linting and formatting checks pass
- [ ] No merge conflicts
- [ ] Commits follow [conventional commit](Git-Branching-Strategy.md) format
- [ ] Self-review completed

### Merge Request Template

```markdown
## Type of Change
- [ ] New feature
- [ ] Bug fix
- [ ] Documentation
- [ ] Refactor

## Description
Brief description of what was changed

## How to Test
Steps to test this change

## DoD Checklist

### Development
- [ ] Code follows project standards
- [ ] No debug statements or commented code
- [ ] Branch is up to date with develop

### Testing
- [ ] Unit tests passing
- [ ] Integration tests passing (if applicable)
- [ ] Edge cases covered

### Code Review
- [ ] MR has description
- [ ] At least one approval
- [ ] CI/CD pipeline green

### Documentation
- [ ] API docs updated (if needed)
- [ ] Wiki updated (if needed)
- [ ] README updated (if needed)

### Acceptance
- [ ] All AC met
- [ ] PO validated (when applicable)
- [ ] No open bugs
- [ ] Issue closed and moved to Ready to Demo

## Related Issue
Closes #123, Relates to #456
```

## Review Process

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  PR Created │───►│  Auto       │───►│  Peer       │───►│  Approved   │
│             │    │  Checks     │    │  Review     │    │  & Merged   │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                            │
                                            ▼
                                      ┌─────────────┐
                                      │  Changes    │
                                      │  Requested  │
                                      └─────────────┘
```

## Review Checklist

### General

- [ ] Code is readable and well-organized
- [ ] Naming conventions followed
- [ ] No code duplication (DRY principle)
- [ ] Functions are small and focused
- [ ] No commented-out code
- [ ] No debugging statements (console.log)

### Functionality

- [ ] Code does what it's supposed to do
- [ ] Edge cases handled
- [ ] Error handling implemented
- [ ] No obvious bugs
- [ ] Performance considerations addressed

### Security

- [ ] No hardcoded secrets or credentials
- [ ] Input validation implemented
- [ ] Authorization checks in place
- [ ] SQL/NoSQL injection prevention
- [ ] XSS prevention (frontend)

### Testing

- [ ] Unit tests added for new code
- [ ] Tests cover edge cases
- [ ] Tests are meaningful (not just for coverage)
- [ ] Integration tests updated (if applicable)

### Documentation

- [ ] Complex logic has comments
- [ ] API documentation updated
- [ ] README updated (if applicable)
- [ ] ADR created for architectural changes

## Review Comments Format

### Severity Levels

| Level | Label | Meaning |
|-------|-------|---------|
| **P1** | `[BLOCKER]` | Must fix before merge |
| **P2** | `[SUGGESTION]` | Should fix, discuss if disagree |
| **P3** | `[NIT]` | Minor, optional |
| **P4** | `[QUESTION]` | Need clarification |

### Comment Examples

```markdown
**[BLOCKER]** Security: This endpoint is missing authentication.
Please add `@UseGuards(JwtAuthGuard)` decorator.

**[SUGGESTION]** Performance: Consider using `Promise.all()` for
parallel database calls instead of sequential awaits.

**[NIT]** Style: This line exceeds 120 characters, consider
breaking it into multiple lines.

**[QUESTION]** Why are we using `any` here? Can we define a
proper type for this response?
```

## Approval Requirements

| Branch | Approvals Required | Special Requirements |
|--------|-------------------|---------------------|
| `develop` | 1 | CI checks pass |
| `main` | 2 | CI checks pass + QA sign-off |
| `release/*` | 2 | CI checks pass + QA sign-off |

## Response Time Expectations

| Action | Expected Response |
|--------|-------------------|
| Initial review | Within 4 hours |
| Follow-up review | Within 2 hours |
| PR author addressing feedback | Within 24 hours |

## Merge Strategy

```bash
# Squash merge for feature branches
# Keeps develop history clean

# Merge commit for release/hotfix branches
# Preserves release history
```

## Handling Disagreements

1. **Discuss in PR comments** - Technical discussion with context
2. **Schedule quick call** - For complex disagreements (> 3 back-and-forths)
3. **Escalate to Tech Lead** - If still unresolved after discussion
4. **Document decision** - Add to ADR if architectural

## Post-Merge Responsibilities

- [ ] Delete feature branch
- [ ] Update related issues/tickets
- [ ] Monitor staging deployment
- [ ] Be available for hotfix if issues arise

## Review Metrics

Track these metrics monthly:

| Metric | Target |
|--------|--------|
| Average time to first review | < 4 hours |
| Average time to merge | < 24 hours |
| Review comments per PR | 3-8 |
| Rework rate | < 20% |

## Common Issues to Watch For

### Backend

```typescript
// BAD: Missing error handling
const user = await this.userModel.findById(id);
return user.email; // What if user is null?

// GOOD: Proper error handling
const user = await this.userModel.findById(id);
if (!user) {
  throw new NotFoundException(`User ${id} not found`);
}
return user.email;
```

```typescript
// BAD: N+1 query problem
for (const image of images) {
  const user = await this.userModel.findById(image.userId);
  image.userName = user.name;
}

// GOOD: Batch query
const userIds = images.map(i => i.userId);
const users = await this.userModel.find({ _id: { $in: userIds } });
const userMap = new Map(users.map(u => [u._id.toString(), u]));
images.forEach(image => {
  image.userName = userMap.get(image.userId)?.name;
});
```

### Frontend

```typescript
// BAD: Memory leak - no unsubscribe
ngOnInit() {
  this.imageService.getImages().subscribe(images => {
    this.images = images;
  });
}

// GOOD: Proper cleanup
private destroy$ = new Subject<void>();

ngOnInit() {
  this.imageService.getImages()
    .pipe(takeUntil(this.destroy$))
    .subscribe(images => {
      this.images = images;
    });
}

ngOnDestroy() {
  this.destroy$.next();
  this.destroy$.complete();
}
```

```html
<!-- BAD: Using div for button -->
<div (click)="submit()">Submit</div>

<!-- GOOD: Using button -->
<button type="button" (click)="submit()">Submit</button>
```

```html
<!-- BAD: Missing label -->
<input type="email" />

<!-- GOOD: With label -->
<label for="email">Email</label>
<input id="email" type="email" />
```

---

