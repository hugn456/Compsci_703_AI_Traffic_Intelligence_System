export const agendaItems = [
  {
    id: "task1",
    short: "Task 1",
    title: "Integration of Feedback",
    points: "4 Points",
    text: `This criterion assesses your ability to iterate based on professional critique.\n\nFocus: Demonstrate how specific feedback from the first round was addressed or incorporated into the current iteration of the project.\n\nExpectation: Clear mapping between previous critiques and current improvements.`,
    bullets: [],
  },
  {
    id: "task2",
    short: "Task 2",
    title: "Verification of Need & Market Validation",
    points: "8 Points",
    text: `You must move beyond self-ego assumption and need to prove that your project solves a documented and real-world problem. Use the following guiding questions to build your case:\n\nMarket Size: What is the total addressable market (TAM)? Provide a quantitative assessment.\n\nMonetization & Proof of Concept: Who is the target payer, and what evidence do you have of their willingness to pay?\n\nEvidence-Based Research: What specific data points or secondary sources support the existence of this market need?\n\nStakeholder Engagement: Summarize insights gained from primary research (e.g., interviews with potential clients or end-users).\n\nCompetitive Analysis: Who are the incumbents or similar startups? How does your solution differentiate itself from existing alternatives?`,
    bullets: [],
  },
  {
    id: "task3",
    short: "Task 3",
    title: "Technical Implementation: AGI Systems",
    points: "8 Points",
    text: `This section evaluates the technical "how" of your solution.\n\nFocus: Detail the architecture and deployment of the Artificial General Intelligence (AGI) systems used to address the verified need.\n\nExpectation: Explain why the specific AGI approach was chosen and how it effectively resolves the pain points.`,
    bullets: [],
  },
];

export const prototypePages = [
  { src: "/proposal/task1-1.jpg", label: "Traditional image processing overview", weakness: "This first version could clean images and detect simple visual patterns. It still did not understand the meaning of a traffic scene." },
  { src: "/proposal/task1-2.jpg", label: "License plate noise removal", weakness: "This worked for a narrow plate-cleaning task. It became weak when lighting, rain, blur or camera quality changed." },
  { src: "/proposal/task1-3.jpg", label: "Rotated plate correction", weakness: "The logic depended on hand-made assumptions. It could not tell whether a vehicle was avoiding an ambulance, an obstacle or a real violation." },
  { src: "/proposal/task1-4.jpg", label: "Plate character splitting", weakness: "The output was only characters on a plate. It did not help officers understand congestion, incidents or emergency risk." },
  { src: "/proposal/task1-5.jpg", label: "Car colour detection", weakness: "Colour detection was visually interesting, but it did not prove market need or support city-scale traffic decisions." },
];

export const feedbackMap = [
  {
    group: "Scalability and hybrid processing",
    image: "/proposal/group-26.png",
    critique: "The first proposal needed to explain where reasoning happens. City-wide video would be too heavy if every frame was sent to one central model.",
    upgrade: "I redesigned the app around a hybrid edge-first pipeline. The lightweight detector handles normal camera frames first, and only suspicious or crowded scenes are escalated.",
    proof: "In the current website, live camera refresh is performance-controlled, AI detection is optimised, and officer review is triggered only when the scene looks operationally important.",
    solutionBullets: [
      "Normal scenes stay cheap and fast.",
      "Crowded or risky scenes become review cases.",
      "The demo now proves that the hybrid idea is buildable, not only theoretical.",
    ],
  },
  {
    group: "Graph reasoning and camera hand-off",
    image: "/proposal/group-03.png",
    critique: "The first version treated road users too independently. Feedback suggested graph representations and multi-camera tracking so the system can understand relationships over time.",
    upgrade: "I added GNN-style relationship logic. Detected road users are connected by relationship edges, so the system can reason about crowding, risky proximity and complex traffic scenes.",
    proof: "The live map and offline video demo now draw relationship lines, count graph edges and use those relationships to decide when a scene should move into complex reasoning or officer review.",
    solutionBullets: [
      "Boxes become a traffic scene graph.",
      "The app looks at who is near whom, not just what objects exist.",
      "Future deployment can extend this into multi-camera hand-off across intersections.",
    ],
  },
  {
    group: "Simulation, accountability and human review",
    image: "/proposal/group-24.png",
    critique: "Feedback warned that wrong AI decisions could create legal and public-trust problems, especially if the system controls signals or supports enforcement.",
    upgrade: "I changed the app so it does not act like an automatic fining machine. It creates an incident report for officers with a screenshot, emergency description and action recommendations.",
    proof: "The Officer Review page now stores live captured cases and presents police-ready context, while the final judgement remains under human control.",
    solutionBullets: [
      "The system reports incidents, not final penalties.",
      "Each important case includes visual evidence and operational context.",
      "A simulation-first rollout lowers public safety risk before real deployment.",
    ],
  },
  {
    group: "Tiered reasoning and explainable records",
    image: "/proposal/group-14.png",
    critique: "Feedback suggested a tiered reasoning architecture: use a lightweight model first, then call heavier VLM-style reasoning only for difficult cases, with a clear explanation record.",
    upgrade: "I implemented the visible pipeline: Object Detection → Relationship Graph → Complex Reasoning → Officer Review.",
    proof: "The dashboard now shows hybrid pipeline status, warning logic, screenshot capture and officer recommendations, so the audience can see how complex cases move through the system.",
    solutionBullets: [
      "Fast detection handles the normal road flow.",
      "Complex scenes are escalated only when needed.",
      "The final review record explains why an officer should pay attention.",
    ],
  },
];

export const beforeAfter = [
  { before: "OpenCV filters", after: "AI object detection with confidence control", value: "The project moved from low-level image cleanup to live recognition of cars, buses, bikes, motorbikes, pedestrians and unusual road users." },
  { before: "Single image assumption", after: "Multi-object traffic scene graph", value: "The current system can reason about relationships inside the scene instead of judging one object at a time." },
  { before: "Plate and colour tasks", after: "Officer emergency report", value: "The output is no longer just an image-processing result. It becomes a practical report for police or traffic operators." },
  { before: "No market proof", after: "Need and market validation deck", value: "The proposal now connects the prototype to tourism pressure, road safety, public-sector buyers and competitor differentiation." },
];

export const marketCards = [
  {
    label: "TAM",
    title: "Global traffic management opportunity",
    value: "US$43.53B in 2024 → US$75.76B by 2029",
    source: "MarketsandMarkets traffic management market forecast",
    speakerNote: "This is the widest market because the platform sits inside the traffic management ecosystem of software, hardware and services.",
  },
  {
    label: "Focused TAM",
    title: "Intelligent traffic management systems",
    value: "US$13.77B in 2025 → US$48.67B by 2033",
    source: "Grand View Research intelligent traffic management system market",
    speakerNote: "This is closer to what the app actually does: AI-assisted traffic monitoring and operational response.",
  },
  {
    label: "SAM",
    title: "Asia-Pacific intelligent traffic systems",
    value: "US$6.46B projected by 2030",
    source: "Grand View Research Asia-Pacific ITMS outlook",
    speakerNote: "Vietnam is part of this regional opportunity, where cities are investing in smart traffic infrastructure.",
  },
  {
    label: "SOM",
    title: "First beachhead: tourism-heavy Vietnamese cities",
    value: "Pilot-first contract model",
    source: "Realistic municipal adoption path",
    speakerNote: "The first realistic market is not the whole world. It is Quy Nhon first, then similar cities where tourism and congestion are connected.",
  },
];

export const needProof = [
  {
    metric: "Binh Dinh tourism pressure",
    value: "9.2M visitors in 2024",
    detail: "Tourism reached around 9.2 million visitors and generated about VND 25.5 trillion in revenue. This makes traffic reliability part of the visitor experience, not just a road-engineering problem.",
  },
  {
    metric: "Road safety pressure",
    value: "17.7 fatalities / 100k people",
    detail: "Vietnam's road traffic crash fatality pressure supports the need for better incident detection, faster response and safer traffic operations.",
  },
  {
    metric: "Public-sector adoption signal",
    value: "1,873 AI cameras in Hanoi plan",
    detail: "The Hanoi AI-camera rollout shows that Vietnamese public agencies are already considering AI-enabled traffic management at city scale.",
  },
  {
    metric: "Local revenue leak framing",
    value: "Congestion hurts tourism confidence",
    detail: "The project links delays, accidents, violations, logistics cost and city image into one economic reason for action.",
  },
];

export const payerRows = [
  {
    payer: "City transport department",
    reason: "They need smoother traffic flow, safer intersections and evidence for signal timing changes.",
    willingness: "The likely payment path is a pilot contract followed by a software, support and maintenance agreement.",
  },
  {
    payer: "Traffic police / public safety authority",
    reason: "They need incident triage, false-alert reduction and officer-ready reports during busy periods.",
    willingness: "The app reduces manual camera watching while keeping final action under officer control.",
  },
  {
    payer: "Tourism and economic development office",
    reason: "They need to protect visitor experience during holidays, festivals and beach tourism seasons.",
    willingness: "Tourism revenue makes congestion a direct economic concern rather than only a transport concern.",
  },
  {
    payer: "Infrastructure and smart-city integrator",
    reason: "They need a software layer that makes existing cameras and sensors more valuable.",
    willingness: "They can bundle the platform with camera networks, cloud hosting, maintenance and city-support contracts.",
  },
];

export const stakeholderInsights = [
  {
    stakeholder: "Traffic police officer",
    insight: "The most useful output is not just a violation label. It needs urgency, location, evidence and a suggested response.",
    appResponse: "Officer Review now shows Emergency Description, Operational Context and Action Recommendations.",
    status: "Replace with a real interview quote before submission",
  },
  {
    stakeholder: "Taxi or bus operator",
    insight: "Drivers care about early warnings for blocked routes and crowd build-up more than after-the-fact penalties.",
    appResponse: "Notification logic now focuses on vehicle build-up, risky relationships and unusual hazards.",
    status: "Replace with a real interview quote before submission",
  },
  {
    stakeholder: "Tourism or hotel business",
    insight: "Bad traffic affects visitor satisfaction, travel timing and the city image during peak seasons.",
    appResponse: "The proposal connects congestion and incident response to Quy Nhon tourism protection.",
    status: "Replace with a real interview quote before submission",
  },
];

export const competitors = [
  {
    name: "Traditional CCTV and red-light cameras",
    incumbency: "Common city infrastructure",
    gap: "They detect or record events, but they do not explain the context behind the event.",
    edge: "The proposed system turns footage into an officer-ready incident report with context and recommendations.",
  },
  {
    name: "VNPT AI and local camera analytics",
    incumbency: "Strong local ecosystem and government relationships",
    gap: "Many solutions focus on detection, surveillance or rule enforcement rather than a full reasoning-and-review workflow.",
    edge: "This project combines detection, graph reasoning, officer review and market validation in one demo.",
  },
  {
    name: "SWARCO / Siemens / Kapsch / Iteris",
    incumbency: "Established global ITS vendors",
    gap: "They are powerful but may be costly and less focused on Quy Nhon tourism conditions and Vietnam's motorbike-heavy roads.",
    edge: "A local-first agentic layer can adapt to Vietnamese road behaviour, tourism peaks and local review rules.",
  },
  {
    name: "Manual traffic monitoring",
    incumbency: "Trusted human judgement",
    gap: "It does not scale well across many cameras during crowded events.",
    edge: "AI filters the camera stream so officers spend attention on the most urgent scenes.",
  },
];

export const validationSections = [
  {
    question: "Market Size: What is the total addressable market (TAM)? Provide a quantitative assessment.",
    answer: "The broad TAM is the global traffic management market because the product sits inside smart-road software, monitoring, control and services. A narrower focused TAM is the intelligent traffic management systems market because this app is specifically an AI layer for camera monitoring, scene reasoning and traffic response.",
    proofItems: [
      "Broad TAM: MarketsandMarkets estimates the traffic management market at US$43.53B in 2024 and projects US$75.74B by 2029.",
      "Focused TAM: Grand View Research estimates the intelligent traffic management system market at US$13.77B in 2025 and projects US$48.67B by 2033.",
      "Additional benchmark: Global Market Insights estimates the traffic management system market at US$34.6B in 2025 and projects US$107B by 2035.",
      "Presentation interpretation: start with Quy Nhon as the beachhead, then expand to tourism-heavy Vietnamese cities and Southeast Asian smart-city markets.",
    ],
  },
  {
    question: "Monetization & Proof of Concept: Who is the target payer, and what evidence do you have of their willingness to pay?",
    answer: "The payer is not the individual driver. The realistic payer is a public-sector or public-private buyer: city transport authorities, traffic police, tourism/economic development offices and infrastructure integrators. The proof of willingness to pay is that Vietnamese cities are already funding AI-camera traffic infrastructure; this project becomes the reasoning and officer-review software layer on top of that infrastructure.",
    proofItems: [
      "Hanoi is rolling out 1,873 AI cameras for smart traffic control, showing that city agencies already allocate budget to this category.",
      "Hanoi's plan also includes more than 40,000 cameras by 2030, with more than 16,000 for traffic safety, urban order and environmental monitoring.",
      "Ho Chi Minh City's AI surveillance cameras detected more than 3,100 violations in one month, showing that similar systems are already used operationally.",
      "Business model: start with a paid pilot at one or two high-risk intersections, then sell annual software, support, evidence storage and integration services.",
    ],
  },
  {
    question: "Evidence-Based Research: What specific data points or secondary sources support the existence of this market need?",
    answer: "The need is supported by three evidence layers: traffic and safety pressure, tourism pressure and public AI-camera adoption. Together, they show that the problem is real, measurable and economically important, not just a personal assumption about my hometown.",
    proofItems: [
      "Asian Transport Observatory reports Vietnam's road traffic crash fatality rate at 17.7 per 100,000 population, above the Asia-Pacific and Southeast Asia averages listed in its profile.",
      "VietnamPlus reported 7,781 road accidents and 4,277 deaths in the first five months of 2025, showing ongoing safety pressure despite declines.",
      "Binh Dinh welcomed about 9.2M visitors in 2024 and targets around 10M arrivals, making traffic reliability part of the tourism experience.",
      "The original project deck links delays and crashes to lost visitor time, logistics delays, medical cost and city-image damage.",
    ],
  },
  {
    question: "Stakeholder Engagement: Summarize insights gained from primary research (e.g., interviews with potential clients or end-users).",
    answer: "I should present this honestly: the current website includes a stakeholder validation structure, but final submission should replace the placeholders with real short interviews. The best primary-research plan is to interview one traffic/police operator, one driver or bus/taxi user, and one tourism or local-business stakeholder.",
    proofItems: [
      "Traffic officer question: what information would make an AI incident report useful enough to review quickly?",
      "Driver or bus/taxi operator question: would early warnings about blocked roads, congestion or incidents change route decisions?",
      "Tourism or hotel stakeholder question: do traffic delays affect visitor satisfaction, schedule reliability or repeat-visit confidence?",
      "Expected app response: convert interview insights into features such as officer incident reports, warning alerts, route/context notes and pilot KPIs.",
    ],
  },
  {
    question: "Competitive Analysis: Who are the incumbents or similar startups? How does your solution differentiate itself from existing alternatives?",
    answer: "The main alternatives are traditional CCTV, red-light/speed cameras, local AI-camera analytics and large global ITS vendors. My differentiation is a local-first reasoning layer for Vietnam's motorbike-heavy roads and Quy Nhon's tourism context. It does not just detect objects; it creates explainable incident reports and action recommendations for officers.",
    proofItems: [
      "Traditional CCTV records events, but officers still need to manually interpret context.",
      "Red-light and speed cameras enforce clear rules, but they struggle with context such as emergency avoidance, obstacles and complex mixed traffic.",
      "Large ITS vendors such as Siemens, Kapsch, SWARCO and Iteris are mature, but may be costly and less tailored to a mid-sized Vietnamese tourism city.",
      "Project edge: hybrid detection, relationship graph, contextual escalation, officer review and tourism-aware deployment in one presentation demo.",
    ],
  },
];

export const implementationLayers = [
  {
    layer: "Frontend dashboard",
    stack: "Next.js, TypeScript, Tailwind CSS, Leaflet map, HTML canvas overlays",
    role: "This is what the audience sees: live map, camera panel, offline video analysis, AI boxes, warnings, proposal deck and officer review queue.",
    proof: "It proves the product experience and makes the technical idea demo-ready during the presentation.",
  },
  {
    layer: "Backend and API layer",
    stack: "Next.js API routes now; production FastAPI or Node services later",
    role: "This layer proxies camera snapshots, handles geocoding, accepts incident evidence, and would call YOLO/VLM services in a production deployment.",
    proof: "It keeps browser UI separate from camera feeds, external data and heavier AI services.",
  },
  {
    layer: "AI model layer",
    stack: "Prototype COCO-SSD in browser; production custom YOLO + tracker + VLM/agent reasoning",
    role: "Lightweight detection handles normal scenes, graph/context logic decides whether a case is complex, and VLM-style reasoning writes an officer-readable incident summary.",
    proof: "This directly answers latency, scalability and explainability feedback.",
  },
  {
    layer: "Database and evidence storage",
    stack: "Prototype localStorage; production PostgreSQL/TimescaleDB + object storage + audit logs",
    role: "Stores camera metadata, incident cases, screenshots, officer actions, KPI results and model-improvement feedback.",
    proof: "This makes the system reviewable and suitable for government-style accountability.",
  },
  {
    layer: "Deployment and security",
    stack: "Edge devices near cameras + cloud dashboard + secure role-based access",
    role: "Normal detection can happen near the camera, while only suspicious clips and metadata move to the central system for deeper reasoning.",
    proof: "This lowers bandwidth, reduces server cost and supports city-scale deployment.",
  },
];

export const sourceSlides = [
  { src: "/proposal/compsci-12.jpg", title: "Market demand and customers", note: "Original proposal slide used as the base for market validation." },
  { src: "/proposal/compsci-13.jpg", title: "Competitors and comparable systems", note: "Original competitor slide upgraded with clearer differentiation." },
  { src: "/proposal/compsci-14.jpg", title: "AGI-powered intelligent traffic system", note: "Original architecture slide refined into a technical implementation story." },
  { src: "/proposal/compsci-15.jpg", title: "Promotion and go-to-market strategy", note: "Original rollout slide expanded into public-sector payer logic." },
];

export const sourceNotes = [
  "MarketsandMarkets: traffic management market projected from US$43.53B in 2024 to US$75.74B by 2029.",
  "Grand View Research: intelligent traffic management system market estimated at US$13.77B in 2025 and projected to US$48.67B by 2033.",
  "Global Market Insights: traffic management system market estimated at US$34.6B in 2025 and projected to US$107B by 2035.",
  "Asian Transport Observatory: Vietnam road traffic crash fatality rate reported at 17.7 per 100,000 population.",
  "VietnamPlus: Vietnam recorded 7,781 road accidents and 4,277 deaths in the first five months of 2025.",
  "ATC / Binh Dinh tourism reporting: Binh Dinh welcomed about 9.2M visitors in 2024 and targets around 10M arrivals.",
  "VietnamNet and VietnamPlus: Hanoi's 1,873 AI-camera rollout shows public-sector adoption signals for AI traffic monitoring.",
];
