# 05 — Content Seed

Everything here is **data**, not code. `scripts/seed.ts` loads the JSON below into MongoDB once. All of it is editable later in Settings.

## Season
```json
{
  "name": "The Foundation Season",
  "startDate": "2026-07-01",
  "endDate": "2026-12-31",
  "mission": "Become an exceptionally reliable Cloud/DevOps engineer who can build AI-powered systems, ship production-quality software, manage money wisely, improve physically and spiritually, and be ready for a high-paying software career by 2027. Not about chasing money. About becoming difficult to ignore.",
  "filter": "Does this make me a stronger engineer or move me closer to a better software career by 2027?"
}
```

## Pillars (order, weight)
```json
[
  { "slug": "health", "name": "Health", "icon": "pulse", "weight": 10, "summary": "Without energy, everything else slows down." },
  { "slug": "faith", "name": "Faith", "icon": "crescent", "weight": 8, "summary": "Stay grounded." },
  { "slug": "career", "name": "Career", "icon": "arcs", "weight": 10, "summary": "Cloud/DevOps with AI and automation. Main focus." },
  { "slug": "build", "name": "Build", "icon": "cube", "weight": 9, "summary": "No tutorials. Ship software." },
  { "slug": "communication", "name": "Communication", "icon": "speech", "weight": 5, "summary": "A visible body of work that shows your thinking." },
  { "slug": "finance", "name": "Finance", "icon": "coin", "weight": 6, "summary": "Every paycheck gets divided intentionally." },
  { "slug": "character", "name": "Character", "icon": "horizon", "weight": 6, "summary": "Become someone people trust." }
]
```

## Goals and steps
Each bullet is a goal; the nested items are its steps.

**Health**
- Morning routine becomes automatic
- Healthy eating most days
- Noticeably better energy and concentration
- Clean-streak goal *(mark private; label is editable)*: under control or eliminated by December

**Faith**
- Daily Qur'an habit established
- Memorize several surahs with understanding
  - Learn meanings, not just pronunciation
  - Memorize gradually

**Career: Cloud/DevOps**
- Linux (target: operate comfortably without a GUI)
  - File system · Permissions · Shell · Bash scripting · Processes · Networking · Services · SSH · Cron · Logs · Package managers
- Networking
  - DNS · HTTP · HTTPS · TCP/IP · UDP · Load balancing · Reverse proxy · Firewalls · VPN · SSL/TLS
- Git
  - Branches · Merge · Rebase · Cherry-pick · Tags · GitHub Flow · Pull Requests
- Docker
  - Images · Containers · Compose · Networking · Volumes · Multi-stage builds · Optimization
- CI/CD
  - GitHub Actions · Testing · Build pipelines · Deployment pipelines · Rollbacks · Secrets management
- AWS
  - IAM · EC2 · S3 · CloudFront · Route53 · ECS · Lambda · API Gateway · RDS · DynamoDB · VPC · CloudWatch · Secrets Manager
- Infrastructure as Code
  - Terraform · Basic CloudFormation concepts
- Kubernetes (understand, not master)
  - Pods · Services · Deployments · ConfigMaps · Secrets · Ingress
- AI Engineering
  - Prompt engineering · OpenAI APIs · RAG · Vector databases · Embeddings · AI Agents · MCP concepts · Tool calling · LangGraph or similar · Model evaluation
- Automation
  - n8n · Webhooks · API integrations · Email automation · CRM automation · Workflow design

**Build**
- Project One: Enterprise-grade SaaS
  - Authentication · RBAC · Payments · Email · File uploads · CI/CD · Monitoring · Documentation · Docker · AWS deployment
- Project Two: AI + Automation platform
  - LLM integration · AI agents · Vector search · n8n workflows · Real business use case
- Per project: README · Architecture diagram · Live deployment · Demo video · Tests · Clean Git history

**Communication**
- Visible body of work by December
- Portfolio website updated, GitHub profile strong

**Finance**
- Fix laptop
- Pay off or substantially reduce debt
- Save consistently
- Build an emergency fund
- Avoid unnecessary purchases

**Character**
- Finish what you start · Tell the truth · Be on time · Keep promises · Be dependable

**Professional (under Career)**
- Resume refreshed · LinkedIn optimized · Portfolio complete · Ready to apply early 2027

## Delay list (a quiet "Later" section in Season, not tracked as goals)
Trading as education, not income: macroeconomics, market structure, risk management, trading psychology.

## Weekly scorecard targets
```json
[
  { "label": "Exercise", "kind": "count", "unit": "sessions", "min": 3, "max": 5 },
  { "label": "Qur'an", "kind": "count", "unit": "days", "min": 7 },
  { "label": "Deep study", "kind": "hours", "min": 12, "max": 15 },
  { "label": "Coding", "kind": "hours", "min": 10, "max": 15 },
  { "label": "Technical writing", "kind": "count", "unit": "posts", "min": 1 },
  { "label": "Project progress", "kind": "boolean" },
  { "label": "Savings on plan", "kind": "boolean" },
  { "label": "Clean streak", "kind": "boolean", "private": true },
  { "label": "Consistent sleep schedule", "kind": "boolean" }
]
```

## Daily habits (seed)
Morning routine (daily) · Qur'an (daily) · Prayer (daily) · Exercise (3–5 per week) · Deep study (hours) · Coding (hours) · Review finances (weekly) · Write one note (weekly) · Clean-streak (daily, private).

## Rules (shown in rotation on Week and Season)
1. Health before hustle.
2. Ship, don't just study.
3. Build depth before chasing breadth.
4. Finish before starting something new.
5. Learn in public through writing and demos.
6. Protect your finances.
7. Stay grounded in your faith.
8. Review your progress every Sunday.
9. Compare yourself only to who you were last month.
10. Never miss two days in a row on any habit that matters.

## Weekly review prompts
- What moved forward this week?
- What slipped, and why?
- One change for next week.
- One thing I explained simply.

## Motivation library (seed quotes, short and original, editable)
- Become difficult to ignore.
- Energy first. Everything else follows.
- Ship it. Then improve it.
- One finished project beats five started ones.
- Be the person who does what they said they would do.
- Depth compounds. Breadth distracts.
- Small and daily beats large and rare.
- Learn it, build it, write it down.
- Today is one brick. Lay it well.
- Compare yourself to last month, nothing else.
- Does this move me toward the career I want?
- Be on time. Tell the truth. Finish things.
- You don't need more ideas. You need a deployed one.
- Rest is part of the work.
- The calm days are the ones that build you.
- Consistency is a quiet kind of strength.
- Every paycheck has a job. Give it one.
- A clean commit history is a clean mind.
- Explain it simply and you understand it.
- Your biggest risk is starting too many things. Finish one.

(Add more in Settings. A Faith-tagged set of the user's own choosing can be added there; do not invent religious quotations in the seed.)

## Empty-state and system copy
- Today empty: "Nothing scheduled. Add a habit in Settings."
- Note placeholder: "A line about today"
- Goal done: "Done"
- Week review saved: "Review saved"
- Login: "Enter your passphrase"
