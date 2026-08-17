window.STATE =
{
  "slug": "calk-stroy",
  "title": "Инженерная платформа строительных калькуляторов «CalK_Stroy»",
  "mode": "full",
  "depth": "deep",
  "polish": null,
  "tier": "T2",
  "briefFile": "2026-08-17-brief.md",
  "memoryFile": "AGENTS.md",
  "skillDir": "C:/Users/Jogdin/.gemini/config/skills/autopilot",
  "startedAt": "2026-08-17T22:30:00+07:00",
  "updatedAt": "2026-08-17T22:35:20+07:00",
  "finishedAt": null,
  "stages": [
    { "id": "preflight", "status": "done", "startedAt": "2026-08-17T22:30:00+07:00", "finishedAt": "2026-08-17T22:31:40+07:00" },
    { "id": "manifest",  "status": "done", "startedAt": "2026-08-17T22:31:40+07:00", "finishedAt": "2026-08-17T22:33:00+07:00" },
    { "id": "briefing",  "status": "skipped", "startedAt": "2026-08-17T22:33:00+07:00", "finishedAt": "2026-08-17T22:33:05+07:00", "note": "полный автомат — самобрифинг" },
    { "id": "spec",      "status": "done", "startedAt": "2026-08-17T22:33:05+07:00", "finishedAt": "2026-08-17T22:33:45+07:00" },
    { "id": "plan",      "status": "done", "startedAt": "2026-08-17T22:33:45+07:00", "finishedAt": "2026-08-17T22:35:20+07:00" },
    { "id": "build",     "status": "active", "startedAt": "2026-08-17T22:35:20+07:00" },
    { "id": "review",    "status": "pending" },
    { "id": "final",     "status": "pending" }
  ],
  "requirements": {
    "total": 34, "done": 0, "inTicket": 34, "inSpec": 0,
    "placeholder": 0, "deferred": 0, "dropped": 0
  },
  "tickets": [
    {
      "id": "01",
      "title": "Ядро расчетов, оцифрованные базы СП и модульные тесты",
      "requirements": ["R01", "R02", "R04", "R05", "R06", "R09", "R13", "R17"],
      "blockedBy": [],
      "wave": 1,
      "zone": ["src/core/"],
      "status": "pending",
      "retries": 0, "repairs": 0, "handoffs": 0
    },
    {
      "id": "02",
      "title": "Каркас интерфейса, каталог калькуляторов, дизайн-система и PWA",
      "requirements": ["R07", "R08", "R28", "R29", "R30", "R33", "R34i"],
      "blockedBy": ["01"],
      "wave": 2,
      "zone": ["src/components/common/", "src/components/catalog/", "src/styles/"],
      "status": "pending",
      "retries": 0, "repairs": 0, "handoffs": 0
    },
    {
      "id": "03",
      "title": "Калькуляторы климатологии и теплотехники (СП 131, СП 50)",
      "requirements": ["R10", "R11", "R12", "R14", "R15", "R16", "R31"],
      "blockedBy": ["02"],
      "wave": 3,
      "zone": ["src/components/calculators/climate/", "src/components/calculators/thermal/"],
      "status": "pending",
      "retries": 0, "repairs": 0, "handoffs": 0
    },
    {
      "id": "04",
      "title": "Калькуляторы вентиляции и аэродинамики (СП 60.13330)",
      "requirements": ["R18", "R19", "R20", "R26", "R31"],
      "blockedBy": ["02"],
      "wave": 3,
      "zone": ["src/components/calculators/ventilation/"],
      "status": "pending",
      "retries": 0, "repairs": 0, "handoffs": 0
    },
    {
      "id": "05",
      "title": "Калькуляторы отопления, гидравлики и противодымной защиты (СП 60, СП 7)",
      "requirements": ["R21", "R22", "R23", "R24", "R25", "R27", "R31"],
      "blockedBy": ["02"],
      "wave": 3,
      "zone": ["src/components/calculators/heating/", "src/components/calculators/smoke/"],
      "status": "pending",
      "retries": 0, "repairs": 0, "handoffs": 0
    },
    {
      "id": "06",
      "title": "Генератор официальных отчетов, экспорт в PDF/Excel и интеграция",
      "requirements": ["R03", "R06", "R32"],
      "blockedBy": ["03", "04", "05"],
      "wave": 4,
      "zone": ["src/core/report/", "src/components/report/"],
      "status": "pending",
      "retries": 0, "repairs": 0, "handoffs": 0
    }
  ],
  "singlePass": null,
  "tests": null,
  "debt": { "placeholders": [], "assumptions": [
    "База СП 131 оцифрована для ключевых городов и регионов РФ с ручной корректировкой",
    "PWA развернут на клиенте с полной офлайн поддержкой"
  ], "emptyEnv": [] },
  "additions": [],
  "coverage": { "findings": 0, "status": "pass" },
  "concerns": [],
  "reviewers": { "manifestSpec": null, "craft": null },
  "blind": null
}
