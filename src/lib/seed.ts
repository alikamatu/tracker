import {
  Settings,
  Season,
  Pillar,
  Goal,
  Habit,
  ScorecardTarget,
  Rule,
  Quote,
  Checkin,
  Note,
  ScorecardEntry,
} from "../models";

function makeSteps(titles: string[]) {
  return titles.map((title, idx) => ({
    id: `step-${idx + 1}-${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 24)}`,
    title,
    done: false,
    doneAt: null,
  }));
}

export const SEED_DATA = {
  season: {
    name: "The Foundation Season",
    startDate: "2026-07-01",
    endDate: "2026-12-31",
    mission:
      "Become an exceptionally reliable Cloud/DevOps engineer who can build AI-powered systems, ship production-quality software, manage money wisely, improve physically and spiritually, and be ready for a high-paying software career by 2027. Not about chasing money. About becoming difficult to ignore.",
    filter:
      "Does this make me a stronger engineer or move me closer to a better software career by 2027?",
  },
  laterItems: [
    "Trading as education, not income: macroeconomics, market structure, risk management, trading psychology.",
  ],
  reviewPrompts: [
    "What moved forward this week?",
    "What slipped, and why?",
    "One change for next week.",
    "One thing I explained simply.",
  ],
  pillars: [
    {
      slug: "health",
      name: "Health",
      icon: "pulse",
      weight: 10,
      summary: "Without energy, everything else slows down.",
      isPrivate: false,
    },
    {
      slug: "faith",
      name: "Faith",
      icon: "crescent",
      weight: 8,
      summary: "Stay grounded.",
      isPrivate: false,
    },
    {
      slug: "career",
      name: "Career",
      icon: "arcs",
      weight: 10,
      summary: "Cloud/DevOps with AI and automation. Main focus.",
      isPrivate: false,
    },
    {
      slug: "build",
      name: "Build",
      icon: "cube",
      weight: 9,
      summary: "No tutorials. Ship software.",
      isPrivate: false,
    },
    {
      slug: "communication",
      name: "Communication",
      icon: "speech",
      weight: 5,
      summary: "A visible body of work that shows your thinking.",
      isPrivate: false,
    },
    {
      slug: "finance",
      name: "Finance",
      icon: "coin",
      weight: 6,
      summary: "Every paycheck gets divided intentionally.",
      isPrivate: false,
    },
    {
      slug: "character",
      name: "Character",
      icon: "horizon",
      weight: 6,
      summary: "Become someone people trust.",
      isPrivate: false,
    },
  ],
  goalsByPillar: {
    health: [
      {
        title: "Morning routine becomes automatic",
        description: "Consistent wake, hydration, movement, and quiet start.",
        kind: "outcome" as const,
        steps: ["Wake on time consistently", "Hydrate and move", "Start before phone"],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
      {
        title: "Healthy eating most days",
        description: "Whole foods, steady energy, minimal processed meals.",
        kind: "outcome" as const,
        steps: ["Whole meals on weekdays", "Cut late-night junk", "Steady hydration"],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
      {
        title: "Noticeably better energy and concentration",
        description: "Sustained focus for deep engineering and study sessions.",
        kind: "outcome" as const,
        steps: ["3–5 exercise sessions weekly", "Consistent sleep window"],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
      {
        title: "Clean-streak goal",
        description: "Under control or eliminated by December.",
        kind: "outcome" as const,
        steps: ["30 days clean", "90 days clean", "Under control by December"],
        targetDate: "2026-12-31",
        isPrivate: true,
      },
    ],
    faith: [
      {
        title: "Daily Qur'an habit established",
        description: "Read and reflect daily without breaking the chain.",
        kind: "outcome" as const,
        steps: ["Set fixed daily reading time", "Read every day of the week"],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
      {
        title: "Memorize several surahs with understanding",
        description: "Learn meanings and memorize gradually with retention.",
        kind: "skill" as const,
        steps: ["Learn meanings, not just pronunciation", "Memorize gradually"],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
    ],
    career: [
      {
        title: "Linux (operate comfortably without a GUI)",
        description: "Master core Linux administration and shell fluency.",
        kind: "skill" as const,
        steps: [
          "File system",
          "Permissions",
          "Shell",
          "Bash scripting",
          "Processes",
          "Networking",
          "Services",
          "SSH",
          "Cron",
          "Logs",
          "Package managers",
        ],
        targetDate: "2026-08-15",
        isPrivate: false,
      },
      {
        title: "Networking",
        description: "Understand how traffic moves, resolves, and is secured.",
        kind: "skill" as const,
        steps: [
          "DNS",
          "HTTP",
          "HTTPS",
          "TCP/IP",
          "UDP",
          "Load balancing",
          "Reverse proxy",
          "Firewalls",
          "VPN",
          "SSL/TLS",
        ],
        targetDate: "2026-08-31",
        isPrivate: false,
      },
      {
        title: "Git",
        description: "Clean history and confident branching workflows.",
        kind: "skill" as const,
        steps: [
          "Branches",
          "Merge",
          "Rebase",
          "Cherry-pick",
          "Tags",
          "GitHub Flow",
          "Pull Requests",
        ],
        targetDate: "2026-08-31",
        isPrivate: false,
      },
      {
        title: "Docker",
        description: "Containerize applications with lean production images.",
        kind: "skill" as const,
        steps: [
          "Images",
          "Containers",
          "Compose",
          "Networking",
          "Volumes",
          "Multi-stage builds",
          "Optimization",
        ],
        targetDate: "2026-09-15",
        isPrivate: false,
      },
      {
        title: "CI/CD",
        description: "Automate testing, building, deploying, and rollbacks.",
        kind: "skill" as const,
        steps: [
          "GitHub Actions",
          "Testing",
          "Build pipelines",
          "Deployment pipelines",
          "Rollbacks",
          "Secrets management",
        ],
        targetDate: "2026-09-30",
        isPrivate: false,
      },
      {
        title: "AWS",
        description: "Core cloud infrastructure services in production.",
        kind: "skill" as const,
        steps: [
          "IAM",
          "EC2",
          "S3",
          "CloudFront",
          "Route53",
          "ECS",
          "Lambda",
          "API Gateway",
          "RDS",
          "DynamoDB",
          "VPC",
          "CloudWatch",
          "Secrets Manager",
        ],
        targetDate: "2026-10-31",
        isPrivate: false,
      },
      {
        title: "Infrastructure as Code",
        description: "Provision cloud infrastructure reproducibly.",
        kind: "skill" as const,
        steps: ["Terraform", "Basic CloudFormation concepts"],
        targetDate: "2026-11-15",
        isPrivate: false,
      },
      {
        title: "Kubernetes (understand, not master)",
        description: "Core workload and networking primitives.",
        kind: "skill" as const,
        steps: [
          "Pods",
          "Services",
          "Deployments",
          "ConfigMaps",
          "Secrets",
          "Ingress",
        ],
        targetDate: "2026-11-30",
        isPrivate: false,
      },
      {
        title: "AI Engineering",
        description: "Build reliable LLM, RAG, and agentic systems.",
        kind: "skill" as const,
        steps: [
          "Prompt engineering",
          "OpenAI APIs",
          "RAG",
          "Vector databases",
          "Embeddings",
          "AI Agents",
          "MCP concepts",
          "Tool calling",
          "LangGraph or similar",
          "Model evaluation",
        ],
        targetDate: "2026-12-15",
        isPrivate: false,
      },
      {
        title: "Automation",
        description: "Design event-driven workflows and integrations.",
        kind: "skill" as const,
        steps: [
          "n8n",
          "Webhooks",
          "API integrations",
          "Email automation",
          "CRM automation",
          "Workflow design",
        ],
        targetDate: "2026-12-15",
        isPrivate: false,
      },
      {
        title: "Professional readiness",
        description: "Ready to apply early 2027.",
        kind: "outcome" as const,
        steps: [
          "Resume refreshed",
          "LinkedIn optimized",
          "Portfolio complete",
          "Ready to apply early 2027",
        ],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
    ],
    build: [
      {
        title: "Project One: Enterprise-grade SaaS",
        description: "Full production architecture deployed on AWS.",
        kind: "project" as const,
        steps: [
          "Authentication",
          "RBAC",
          "Payments",
          "Email",
          "File uploads",
          "CI/CD",
          "Monitoring",
          "Documentation",
          "Docker",
          "AWS deployment",
          "README",
          "Architecture diagram",
          "Live deployment",
          "Demo video",
          "Tests",
          "Clean Git history",
        ],
        targetDate: "2026-10-31",
        isPrivate: false,
      },
      {
        title: "Project Two: AI + Automation platform",
        description: "Real business use case combining LLMs, agents, and n8n.",
        kind: "project" as const,
        steps: [
          "LLM integration",
          "AI agents",
          "Vector search",
          "n8n workflows",
          "Real business use case",
          "README",
          "Architecture diagram",
          "Live deployment",
          "Demo video",
          "Tests",
          "Clean Git history",
        ],
        targetDate: "2026-12-20",
        isPrivate: false,
      },
    ],
    communication: [
      {
        title: "Visible body of work by December",
        description: "Technical writing and clear project walkthroughs.",
        kind: "outcome" as const,
        steps: [
          "Publish weekly technical notes",
          "Record project architecture walkthroughs",
        ],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
      {
        title: "Portfolio website updated, GitHub profile strong",
        description: "Clear presentation of shipped systems and engineering depth.",
        kind: "outcome" as const,
        steps: ["Portfolio website updated", "GitHub profile strong"],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
    ],
    finance: [
      {
        title: "Fix laptop",
        description: "Reliable primary machine for engineering work.",
        kind: "outcome" as const,
        steps: ["Diagnose and repair laptop"],
        targetDate: "2026-08-31",
        isPrivate: false,
      },
      {
        title: "Pay off or substantially reduce debt",
        description: "Allocate every paycheck with discipline.",
        kind: "outcome" as const,
        steps: ["List balances", "Set monthly payoff allocation", "Track reduction"],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
      {
        title: "Save consistently",
        description: "Pay yourself automatically on every paycheck.",
        kind: "outcome" as const,
        steps: ["Automate savings split"],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
      {
        title: "Build an emergency fund",
        description: "Buffer for peace of mind and career decisions.",
        kind: "outcome" as const,
        steps: ["First month buffer", "Three months buffer"],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
      {
        title: "Avoid unnecessary purchases",
        description: "Wait before buying anything non-essential.",
        kind: "outcome" as const,
        steps: ["Apply 48-hour rule on non-essentials"],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
    ],
    character: [
      {
        title: "Become someone people trust",
        description: "Core standards practiced daily.",
        kind: "outcome" as const,
        steps: [
          "Finish what you start",
          "Tell the truth",
          "Be on time",
          "Keep promises",
          "Be dependable",
        ],
        targetDate: "2026-12-31",
        isPrivate: false,
      },
    ],
  },
  habits: [
    {
      pillarSlug: "health",
      title: "Morning routine",
      cadence: { type: "daily" as const },
      target: null,
      isPrivate: false,
    },
    {
      pillarSlug: "faith",
      title: "Qur'an",
      cadence: { type: "daily" as const },
      target: null,
      isPrivate: false,
    },
    {
      pillarSlug: "faith",
      title: "Prayer",
      cadence: { type: "daily" as const },
      target: null,
      isPrivate: false,
    },
    {
      pillarSlug: "health",
      title: "Exercise",
      cadence: { type: "weekly-count" as const, times: 4 },
      target: null,
      isPrivate: false,
    },
    {
      pillarSlug: "career",
      title: "Deep study",
      cadence: { type: "daily" as const },
      target: { unit: "h", min: 2, max: 3 },
      isPrivate: false,
    },
    {
      pillarSlug: "build",
      title: "Coding",
      cadence: { type: "daily" as const },
      target: { unit: "h", min: 2, max: 3 },
      isPrivate: false,
    },
    {
      pillarSlug: "finance",
      title: "Review finances",
      cadence: { type: "weekly-count" as const, times: 1 },
      target: null,
      isPrivate: false,
    },
    {
      pillarSlug: "communication",
      title: "Write one note",
      cadence: { type: "weekly-count" as const, times: 1 },
      target: null,
      isPrivate: false,
    },
    {
      pillarSlug: "health",
      title: "Clean-streak",
      cadence: { type: "daily" as const },
      target: null,
      isPrivate: true,
    },
  ],
  scorecardTargets: [
    {
      label: "Exercise",
      kind: "count" as const,
      unit: "sessions",
      min: 3,
      max: 5,
      isPrivate: false,
      linkedHabitTitle: "Exercise",
    },
    {
      label: "Qur'an",
      kind: "count" as const,
      unit: "days",
      min: 7,
      isPrivate: false,
      linkedHabitTitle: "Qur'an",
    },
    {
      label: "Deep study",
      kind: "hours" as const,
      unit: "h",
      min: 12,
      max: 15,
      isPrivate: false,
      linkedHabitTitle: "Deep study",
    },
    {
      label: "Coding",
      kind: "hours" as const,
      unit: "h",
      min: 10,
      max: 15,
      isPrivate: false,
      linkedHabitTitle: "Coding",
    },
    {
      label: "Technical writing",
      kind: "count" as const,
      unit: "posts",
      min: 1,
      isPrivate: false,
      linkedHabitTitle: "Write one note",
    },
    {
      label: "Project progress",
      kind: "boolean" as const,
      isPrivate: false,
    },
    {
      label: "Savings on plan",
      kind: "boolean" as const,
      isPrivate: false,
    },
    {
      label: "Clean streak",
      kind: "boolean" as const,
      isPrivate: true,
      linkedHabitTitle: "Clean-streak",
    },
    {
      label: "Consistent sleep schedule",
      kind: "boolean" as const,
      isPrivate: false,
    },
  ],
  rules: [
    "Health before hustle.",
    "Ship, don't just study.",
    "Build depth before chasing breadth.",
    "Finish before starting something new.",
    "Learn in public through writing and demos.",
    "Protect your finances.",
    "Stay grounded in your faith.",
    "Review your progress every Sunday.",
    "Compare yourself only to who you were last month.",
    "Never miss two days in a row on any habit that matters.",
  ],
  quotes: [
    "Become difficult to ignore.",
    "Energy first. Everything else follows.",
    "Ship it. Then improve it.",
    "One finished project beats five started ones.",
    "Be the person who does what they said they would do.",
    "Depth compounds. Breadth distracts.",
    "Small and daily beats large and rare.",
    "Learn it, build it, write it down.",
    "Today is one brick. Lay it well.",
    "Compare yourself to last month, nothing else.",
    "Does this move me toward the career I want?",
    "Be on time. Tell the truth. Finish things.",
    "You don't need more ideas. You need a deployed one.",
    "Rest is part of the work.",
    "The calm days are the ones that build you.",
    "Consistency is a quiet kind of strength.",
    "Every paycheck has a job. Give it one.",
    "A clean commit history is a clean mind.",
    "Explain it simply and you understand it.",
    "Your biggest risk is starting too many things. Finish one.",
  ],
};

export async function runSeed(options: { force?: boolean } = {}): Promise<{
  seeded: boolean;
  counts: Record<string, number>;
}> {
  const existingSeason = await Season.findOne({});
  if (existingSeason && !options.force) {
    return {
      seeded: false,
      counts: {
        seasons: await Season.countDocuments(),
        pillars: await Pillar.countDocuments(),
        goals: await Goal.countDocuments(),
        habits: await Habit.countDocuments(),
        scorecardTargets: await ScorecardTarget.countDocuments(),
        rules: await Rule.countDocuments(),
        quotes: await Quote.countDocuments(),
      },
    };
  }

  if (options.force) {
    await Promise.all([
      Settings.deleteMany({}),
      Season.deleteMany({}),
      Pillar.deleteMany({}),
      Goal.deleteMany({}),
      Habit.deleteMany({}),
      Checkin.deleteMany({}),
      Note.deleteMany({}),
      ScorecardTarget.deleteMany({}),
      ScorecardEntry.deleteMany({}),
      Rule.deleteMany({}),
      Quote.deleteMany({}),
    ]);
  }

  const season = await Season.create({
    ownerId: "me",
    name: SEED_DATA.season.name,
    startDate: SEED_DATA.season.startDate,
    endDate: SEED_DATA.season.endDate,
    mission: SEED_DATA.season.mission,
    filter: SEED_DATA.season.filter,
    active: true,
  });

  await Settings.create({
    ownerId: "me",
    appName: "Foundation",
    mission: SEED_DATA.season.mission,
    filterQuestion: SEED_DATA.season.filter,
    laterItems: SEED_DATA.laterItems,
    reviewPrompts: SEED_DATA.reviewPrompts,
    timezone: process.env.APP_TIMEZONE || "Africa/Accra",
    weekStartsOn: 1,
    reviewDay: 0,
    theme: {
      mode: "system",
      radiusScale: "round",
      textWeight: "ultralight",
      accent: null,
    },
    motivation: {
      mode: "daily-rotate",
      pinnedQuoteId: null,
      showOnToday: true,
    },
    privacy: {
      hidePrivateOnDashboard: true,
    },
  });

  const pillarMap = new Map<string, typeof Pillar.prototype>();
  for (let i = 0; i < SEED_DATA.pillars.length; i++) {
    const p = SEED_DATA.pillars[i];
    const doc = await Pillar.create({
      ownerId: "me",
      seasonId: season._id,
      slug: p.slug,
      name: p.name,
      summary: p.summary,
      icon: p.icon,
      order: i,
      weight: p.weight,
      isPrivate: p.isPrivate,
      archived: false,
    });
    pillarMap.set(p.slug, doc);
  }

  let goalsCount = 0;
  for (const [slug, goals] of Object.entries(SEED_DATA.goalsByPillar)) {
    const pillarDoc = pillarMap.get(slug);
    if (!pillarDoc) continue;
    for (let i = 0; i < goals.length; i++) {
      const g = goals[i];
      await Goal.create({
        ownerId: "me",
        pillarId: pillarDoc._id,
        title: g.title,
        description: g.description,
        kind: g.kind,
        steps: makeSteps(g.steps),
        targetDate: g.targetDate,
        status: "in-progress",
        manualProgress: null,
        isPrivate: g.isPrivate,
        order: i,
        archived: false,
      });
      goalsCount++;
    }
  }

  const habitByTitle = new Map<string, typeof Habit.prototype>();
  for (let i = 0; i < SEED_DATA.habits.length; i++) {
    const h = SEED_DATA.habits[i];
    const pillarDoc = pillarMap.get(h.pillarSlug);
    if (!pillarDoc) continue;
    const habitDoc = await Habit.create({
      ownerId: "me",
      pillarId: pillarDoc._id,
      title: h.title,
      cadence: h.cadence,
      target: h.target,
      isPrivate: h.isPrivate,
      order: i,
      archived: false,
    });
    habitByTitle.set(h.title, habitDoc);
  }

  for (let i = 0; i < SEED_DATA.scorecardTargets.length; i++) {
    const t = SEED_DATA.scorecardTargets[i];
    const linkedHabit = t.linkedHabitTitle
      ? habitByTitle.get(t.linkedHabitTitle)
      : undefined;
    await ScorecardTarget.create({
      ownerId: "me",
      seasonId: season._id,
      label: t.label,
      kind: t.kind,
      unit: t.unit,
      min: t.min,
      max: t.max,
      isPrivate: t.isPrivate,
      order: i,
      linkedHabitId: linkedHabit?._id,
    });
  }

  for (let i = 0; i < SEED_DATA.rules.length; i++) {
    await Rule.create({
      ownerId: "me",
      seasonId: season._id,
      text: SEED_DATA.rules[i],
      order: i,
    });
  }

  for (let i = 0; i < SEED_DATA.quotes.length; i++) {
    await Quote.create({
      ownerId: "me",
      text: SEED_DATA.quotes[i],
      source: "Foundation",
      tags: ["season"],
      active: true,
    });
  }

  return {
    seeded: true,
    counts: {
      seasons: 1,
      pillars: SEED_DATA.pillars.length,
      goals: goalsCount,
      habits: SEED_DATA.habits.length,
      scorecardTargets: SEED_DATA.scorecardTargets.length,
      rules: SEED_DATA.rules.length,
      quotes: SEED_DATA.quotes.length,
    },
  };
}

