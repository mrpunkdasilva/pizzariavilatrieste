# Daily Standups

Daily standups are short, focused meetings to synchronize the team and identify blockers early.

## Meeting Format

| Aspect | Details |
|--------|---------|
| **Duration** | 15 minutes maximum |
| **Frequency** | Every working day |
| **Time** | 9:30 AM (local time) |
| **Location** | Slack huddle / Google Meet |
| **Facilitator** | Rotates weekly among team members |

## Three Questions

Each team member answers:

1. **What did I accomplish yesterday?**
   - Completed tasks, merged PRs, resolved issues

2. **What will I work on today?**
   - Planned tasks, expected deliverables

3. **What blockers am I facing?**
   - Technical issues, dependencies, need help

## Standup Etiquette

### Do's

- Be concise and focused
- Come prepared (review your tasks beforehand)
- Flag blockers immediately
- Offer help when someone is stuck
- Update task status before the meeting

### Don'ts

- Don't go into technical details (schedule separate discussions)
- Don't interrupt others
- Don't be late
- Don't treat it as a status report for managers
- Don't discuss solutions during standup

## Blocked Tasks Protocol

When a blocker is identified:

```
1. Blocked team member describes the issue (1 minute)
2. Team lead acknowledges and assigns helper
3. Schedule follow-up meeting immediately after standup
4. Update task status to "Blocked" with comment
5. Track blocker resolution in daily log
```

## Remote Participation Guidelines

- Camera on (when possible)
- Mute when not speaking
- Use screen share for demos
- Post updates in Slack if unable to attend

## Standup Template (Slack)

Post in `#dev-standup` before the meeting:

```markdown
**Standup - [Date]**

**Yesterday:**
- Completed task #123: User login endpoint
- Fixed bug #456: Image upload timeout

**Today:**
- Start task #124: JWT refresh token
- Review PR #789

**Blockers:**
- Need access to Cloudinary dashboard @tech-lead
```

## Weekly Rotation

| Week | Facilitator |
|------|-------------|
| Week 1 | Backend Dev 1 |
| Week 2 | Frontend Dev 1 |
| Week 3 | Backend Dev 2 |
| Week 4 | Frontend Dev 2 |
| Week 5 | Backend Dev 3 |
| Week 6 | DevOps/QA |

## Metrics Tracked

| Metric | Target | Measured |
|--------|--------|----------|
| Standup duration | < 15 min | Weekly average |
| Attendance | 100% | Daily |
| Blockers resolved | < 24 hours | Per blocker |
| Task updates | 100% | Daily |

## Escalation Path

```
Standup Blocker → Tech Lead (immediate)
                   ↓
              Unresolved > 4 hours → Engineering Manager
                   ↓
              Unresolved > 24 hours → Product Owner (priority adjustment)
```