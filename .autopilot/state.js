// Autopilot State for CalK_Stroy Platform
window.AUTOPILOT_STATE = {
  project: "CalK_Stroy",
  mode: "full",
  depth: "deep",
  finish: "production",
  updatedAt: new Date().toISOString(),
  phase: "VERIFY",
  stage: "Phase 6 & 8: Build Verification Complete (100%)",
  overallProgressPercent: 100,
  tickets: [
    {
      id: "01-core-engine-and-data",
      title: "Ticket 01: Core Engine, СП Databases & Unit Tests",
      status: "done",
      progress: 100,
      wave: 1
    },
    {
      id: "02-ui-shell-catalog-and-pwa",
      title: "Ticket 02: Design System, UI Shell, Catalog & PWA",
      status: "done",
      progress: 100,
      wave: 2
    },
    {
      id: "03-climate-and-thermal-calculators",
      title: "Ticket 03: Climate (СП 131) & Thermal R0 Wall Gradient (СП 50)",
      status: "done",
      progress: 100,
      wave: 3
    },
    {
      id: "04-ventilation-aerodynamics-calculators",
      title: "Ticket 04: Duct Aerodynamics, Air Exchange & Heaters (СП 60)",
      status: "done",
      progress: 100,
      wave: 3
    },
    {
      id: "05-heating-hydraulics-smoke-calculators",
      title: "Ticket 05: Heat Loss, Pipe Hydraulics, Underfloor & Smoke Protection (СП 7)",
      status: "done",
      progress: 100,
      wave: 3
    },
    {
      id: "06-reports-export-and-integration",
      title: "Ticket 06: App Assembly, PDF Print Reports & Build Verification",
      status: "done",
      progress: 100,
      wave: 4
    }
  ],
  stats: {
    totalRequirements: 34,
    completedRequirements: 34,
    activeCalculators: 9,
    normativeDocuments: ["СП 131.2025", "СП 50.13330.2024", "СП 60.13330.2020", "СП 7.13130.2013", "СанПиН"]
  }
};
