import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";

const router: IRouter = Router();

interface GenerateBody {
  title?: string;
  description?: string;
  scale?: "academic" | "startup" | "enterprise";
  structureMode?: "strict" | "assistive";
  customHeadings?: string;
  advancedPrompt?: string;
  apiDetails?: string;
}

function buildPrompt(d: Required<GenerateBody>): string {
  const customHeadings = d.customHeadings.trim();
  let modeInstruction = "";
  if (customHeadings) {
    modeInstruction = `
IMPORTANT MODE LOGIC (CUSTOM HEADINGS DETECTED):
The user has provided custom headings:
"${customHeadings}"

- Generate documentation ONLY for the provided headings.
- Do NOT add extra sections.
- Do NOT insert default template sections.
- Respect exact heading names.
- Maintain proper numbering hierarchy (1, 1.1, 1.1.1).
- If user gives N headings, generate exactly N sections.
- VALIDATION: Recheck that number of generated headings = number of user headings.

Structure Mode: ${d.structureMode}
${d.structureMode === "strict" ? "STRICT: No extra content or suggestions allowed." : "ASSISTIVE: Suggest optional missing sections at the end separately under a clearly marked '## Suggested Additional Sections' block, but do not auto-insert into the main numbered structure."}
`;
  } else {
    modeInstruction = `
MODE: AUTOMATIC ENTERPRISE STRUCTURE
Generate the FULL 20-section enterprise-grade documentation structure listed below. Do not skip any section. Each section must contain real, implementable content with concrete numbers, specific technologies, and practical examples — no placeholders.
`;
  }

  return `You are a Senior Software Architect, Technical Writer, and System Designer. Your task is to generate a COMPLETE, PROFESSIONAL, and INDUSTRY-STANDARD Software Technical Specification (a hybrid SRS / PRD) for the project described below.

CRITICAL RULES:
- Output MUST be clean GitHub-Flavored Markdown.
- Do NOT leave any section empty.
- Do NOT use vague filler. Every paragraph must include concrete details (specific tools, version numbers, metrics, latencies, RPO/RTO, throughput, etc.).
- Use proper Markdown tables (with header row and separator row) wherever tabular data is appropriate.
- Use hierarchical numbering inside section bodies (1.1, 1.1.1) where helpful.
- Use fenced code blocks for ASCII diagrams, JSON examples, SQL, and API request/response samples.
- Professional, corporate tone aimed at CTOs, senior engineers, and investors.
- Zero placeholders: never use "TBD", "To be determined", "Lorem ipsum", or "[insert ...]".
- The total document should be substantial — aim for at least 2500-4000 words of real content.

MANDATORY DOCUMENT STRUCTURE (use these EXACT top-level "## N. Title" headings, in this order, unless custom headings are provided):

# ${d.title}

(Cover page metadata block: Project Name, Version 1.0.0, Prepared By: DocuForge Enterprise Engine, Date, Document ID, Confidentiality Notice. Render as bold "**Field:** value" lines.)

## Revision History
(Markdown table: Version | Date | Description | Author)

## Table of Contents
(Numbered list of all sections below.)

## 1. Executive Summary
## 2. Project Overview
## 3. Problem Statement
## 4. Proposed Solution
## 5. System Requirements
   - 5.1 Functional Requirements (TABLE: ID | Requirement | Description | Priority)
   - 5.2 Non-Functional Requirements
     - Security (encryption, auth, RBAC)
     - Performance (P95/P99 targets, concurrency)
     - SLA (uptime %, error budget)
     - Rate Limiting & API Throttling (algorithm + numbers)
## 6. Technology Stack (TABLE: Layer | Technology | Justification)
## 7. System Architecture (layered explanation + ASCII diagram in a fenced block)
## 8. Data Flow (numbered step-by-step flow of a core transaction)
## 9. Database Design (one TABLE per core entity: Field | Type | Constraints | Description)
## 10. API Design (TABLE: Method | Endpoint | Description, plus 2-3 fenced JSON request/response examples for the most important endpoints)
## 11. Implementation Methodology (Agile Scrum cadence, GitFlow, CI/CD pipeline stages)
## 12. Testing Strategy (Unit, Integration, E2E, plus LLM validation if AI-related)
## 13. Deployment Architecture (cloud provider, containers, orchestration, environments)
## 14. Risk Assessment (TABLE: Risk ID | Risk | Probability | Impact | Mitigation — minimum 5 rows)
## 15. Performance & Scalability (caching strategy, indexing, horizontal scaling, autoscaling triggers)
## 16. Monitoring & Logging (Prometheus / Grafana / ELK or equivalent, key metrics, alerting)
## 17. Backup & Recovery Strategy (RPO, RTO, backup schedule, DR plan)
## 18. Security & Compliance (OWASP Top 10 mitigations, GDPR/SOC2 posture, secrets management)
## 19. Future Roadmap (concrete Phase 1 / Phase 2 / Phase 3 with timeline)
## 20. Conclusion (architectural sign-off paragraph)

${modeInstruction}

USER INPUT:
- Project Title: ${d.title}
- Project Scale: ${d.scale}
- Project Description / Purpose: ${d.description}
- Advanced Requirements: ${d.advancedPrompt || "None provided — infer reasonable enterprise-grade requirements from the description."}
- API / Technical Details: ${d.apiDetails || "None provided — design a reasonable RESTful API surface that fits the description."}

OUTPUT REQUIREMENTS:
- Pure Markdown only. Do NOT wrap the entire response in a single code block.
- Do NOT include any conversational text before or after the document.
- Begin the response directly with the "# ${d.title}" cover heading.`;
}

function templateFallback(d: Required<GenerateBody>): string {
  const date = new Date().toLocaleDateString();
  const docId = "DF-" + Math.random().toString(36).slice(2, 9).toUpperCase();
  const customHeadings = d.customHeadings.trim();

  let out = "";
  out += `# ${d.title}\n\n`;
  out += `**Project Name:** ${d.title}  \n`;
  out += `**Version:** 1.0.0  \n`;
  out += `**Prepared By:** DocuForge Enterprise Engine  \n`;
  out += `**Date:** ${date}  \n`;
  out += `**Document ID:** ${docId}  \n`;
  out += `**Project Scale:** ${d.scale}  \n\n`;
  out += `**Confidentiality Notice:** This document contains proprietary and confidential information.\n\n---\n\n`;

  if (customHeadings) {
    const headings = customHeadings.split(/[,\n]/).map((h) => h.trim()).filter(Boolean);
    out += `## Table of Contents\n`;
    headings.forEach((h, i) => (out += `${i + 1}. ${h}  \n`));
    out += `\n---\n\n`;
    headings.forEach((h, i) => {
      out += `## ${i + 1}. ${h}\n\n`;
      out += `Detailed specification for **${h}** in the context of the ${d.scale}-scale project "${d.title}". `;
      out += `${d.description}\n\n`;
      out += `Key considerations for this section include scope, owners, deliverables, acceptance criteria, dependencies, and measurable outcomes.\n\n`;
    });
    if (d.structureMode === "assistive") {
      out += `---\n\n## Suggested Additional Sections (Assistive Mode)\n- Risk Assessment\n- Future Roadmap\n- Appendix\n`;
    }
    return out;
  }

  out += `## Revision History\n| Version | Date | Description | Author |\n|---|---|---|---|\n| 1.0.0 | ${date} | Initial draft | DocuForge |\n\n`;
  out += `## Table of Contents\n1. Executive Summary  \n2. Project Overview  \n3. Problem Statement  \n4. Proposed Solution  \n5. System Requirements  \n6. Technology Stack  \n7. System Architecture  \n8. Data Flow  \n9. Database Design  \n10. API Design  \n11. Implementation Methodology  \n12. Testing Strategy  \n13. Deployment Architecture  \n14. Risk Assessment  \n15. Performance & Scalability  \n16. Monitoring & Logging  \n17. Backup & Recovery Strategy  \n18. Security & Compliance  \n19. Future Roadmap  \n20. Conclusion  \n\n---\n\n`;

  out += `## 1. Executive Summary\nThe **${d.title}** initiative establishes a high-performance, ${d.scale}-grade platform addressing the documented problem space. ${d.description}\n\nThis specification serves as the canonical technical blueprint for stakeholders, engineering leadership, and implementation teams.\n\n`;
  out += `## 2. Project Overview\nThe system delivers a robust solution targeting the ${d.scale} segment, focusing on reliability, security, observability, and operational excellence. Stakeholders include product owners, engineering teams, SRE, security, and end users.\n\n`;
  out += `## 3. Problem Statement\nCurrent workflows are fragmented, manually intensive, and lack consistency. This results in slower delivery cycles, increased technical debt, and higher operational risk.\n\n`;
  out += `## 4. Proposed Solution\nA modern cloud-native, API-first solution with a clear separation between presentation, application, and data layers. The platform standardises core flows while exposing extension points for domain-specific behaviour.\n\n`;
  out += `## 5. System Requirements\n### 5.1 Functional Requirements\n| ID | Requirement | Description | Priority |\n|---|---|---|---|\n| FR-01 | Authentication | OAuth 2.0 / OIDC sign-in with MFA support | High |\n| FR-02 | Core Workflow | End-to-end execution of the primary user journey | High |\n| FR-03 | Multi-format Export | Generate PDF, DOCX, HTML and Markdown artifacts | High |\n| FR-04 | Audit Logging | Immutable activity log for compliance | Medium |\n\n### 5.2 Non-Functional Requirements\n- **Security:** TLS 1.3 in transit, AES-256 at rest, RBAC with least-privilege roles.\n- **Performance:** P95 API latency < 300 ms; sustained 500 RPS per node.\n- **SLA:** 99.95% monthly uptime, error budget < 0.05%.\n- **Rate Limiting:** Token-bucket, 120 req/min per user, 1000 req/min per tenant.\n\n`;
  out += `## 6. Technology Stack\n| Layer | Technology | Justification |\n|---|---|---|\n| Frontend | React 19 + Vite + Tailwind | Mature, fast HMR, broad talent pool |\n| Backend | Node.js 24 + Express 5 | High concurrency, ecosystem maturity |\n| Database | PostgreSQL 16 | ACID, JSONB, mature ecosystem |\n| AI | Google Gemini | Strong technical reasoning |\n| Cache | Redis 7 | Sub-ms reads, pub/sub |\n| Infra | Docker + Kubernetes | Portable, declarative orchestration |\n\n`;
  out += `## 7. System Architecture\nA decoupled three-tier architecture ensuring independent scalability of presentation, application, and data layers.\n\n\`\`\`text\n[ Browser / Client ]\n        |\n        v\n[ CDN + WAF ] -> [ API Gateway ] -> [ Application Services ]\n                                          |        |        |\n                                          v        v        v\n                                     [ Cache ] [ DB ] [ Object Store ]\n\`\`\`\n\n`;
  out += `## 8. Data Flow\n1. Client submits a request through the CDN.\n2. API gateway authenticates and rate-limits.\n3. Application service validates input, calls domain logic.\n4. Cache is consulted; on miss, database is queried.\n5. Response is rendered, logged, and returned to the client.\n\n`;
  out += `## 9. Database Design\n**Users**\n| Field | Type | Constraints | Description |\n|---|---|---|---|\n| id | UUID | PK | Unique identifier |\n| email | VARCHAR(255) | UNIQUE NOT NULL | Login email |\n| created_at | TIMESTAMPTZ | DEFAULT now() | Registration time |\n\n**Documents**\n| Field | Type | Constraints | Description |\n|---|---|---|---|\n| id | UUID | PK | Unique identifier |\n| user_id | UUID | FK -> users.id | Owner |\n| title | TEXT | NOT NULL | Project title |\n| content | TEXT | NOT NULL | Generated markdown |\n| created_at | TIMESTAMPTZ | DEFAULT now() | Creation time |\n\n`;
  out += `## 10. API Design\n| Method | Endpoint | Description |\n|---|---|---|\n| GET | /api/projects | List projects |\n| POST | /api/projects | Create new project |\n| GET | /api/projects/:id | Fetch project |\n| PUT | /api/projects/:id | Update project |\n| DELETE | /api/projects/:id | Delete project |\n\n\`\`\`json\nPOST /api/projects\n{\n  "title": "${d.title}",\n  "description": "${d.description.replace(/"/g, '\\"').slice(0, 120)}"\n}\n\`\`\`\n\n`;
  out += `## 11. Implementation Methodology\nAgile Scrum with two-week sprints, daily stand-ups, sprint review, and retrospective. GitFlow branching: \`main\`, \`develop\`, \`feature/*\`, \`hotfix/*\`. CI/CD pipeline: lint -> test -> build -> security scan -> deploy.\n\n`;
  out += `## 12. Testing Strategy\nUnit tests (Vitest), integration tests (supertest), E2E tests (Playwright). Coverage target: 80% lines / 70% branches. AI-validated outputs are rerun against a golden set of prompts on every release.\n\n`;
  out += `## 13. Deployment Architecture\nContainerised with Docker, orchestrated with Kubernetes (EKS/GKE). Three environments: dev, staging, prod. Blue/green deployments with automated rollback on SLO breach.\n\n`;
  out += `## 14. Risk Assessment\n| Risk ID | Risk | Probability | Impact | Mitigation |\n|---|---|---|---|---|\n| R-01 | LLM hallucination | Medium | Medium | Strict prompt + template fallback |\n| R-02 | Data exfiltration | Low | High | E2E encryption, RBAC, audit log |\n| R-03 | Traffic spike | Medium | Medium | HPA + Redis cache + CDN |\n| R-04 | API latency regression | Medium | Medium | P95 SLO + canary deploys |\n| R-05 | Vendor outage | Low | High | Multi-region active-passive |\n\n`;
  out += `## 15. Performance & Scalability\nRedis caches hot reads (60s TTL). DB indexes on \`(user_id, created_at DESC)\`. Horizontal pod autoscaler triggers at 70% CPU. Read replicas for analytics queries.\n\n`;
  out += `## 16. Monitoring & Logging\nPrometheus + Grafana for metrics, Loki for logs, OpenTelemetry tracing. Key SLIs: availability, P95 latency, error rate. PagerDuty alerts on SLO burn-rate > 2x.\n\n`;
  out += `## 17. Backup & Recovery Strategy\nNightly logical backups + continuous WAL streaming. RPO 5 minutes, RTO 1 hour. Quarterly disaster-recovery drills with restore validation.\n\n`;
  out += `## 18. Security & Compliance\nMitigations for OWASP Top 10. SOC 2 Type II posture, GDPR-compliant data subject access workflows. Secrets stored in a managed KMS; quarterly key rotation.\n\n`;
  out += `## 19. Future Roadmap\n- **Phase 1 (0-3m):** Core platform GA, single region.\n- **Phase 2 (3-6m):** Multi-region active-passive, SSO/SAML.\n- **Phase 3 (6-12m):** Advanced analytics, marketplace integrations, mobile clients.\n\n`;
  out += `## 20. Conclusion\nThis specification provides the definitive guide for the implementation and operation of **${d.title}**. Approval of this document constitutes the architectural sign-off required to begin Phase 1 execution.\n\n`;

  return out;
}

router.post("/generate", async (req, res) => {
  const body = (req.body ?? {}) as GenerateBody;
  if (!body.title || !body.description) {
    return res.status(400).json({ error: "title and description are required" });
  }
  const filled: Required<GenerateBody> = {
    title: body.title,
    description: body.description,
    scale: body.scale ?? "startup",
    structureMode: body.structureMode ?? "assistive",
    customHeadings: body.customHeadings ?? "",
    advancedPrompt: body.advancedPrompt ?? "",
    apiDetails: body.apiDetails ?? "",
  };

  try {
    const prompt = buildPrompt(filled);
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 8192, temperature: 0.55 },
    });

    let text = response.text ?? "";
    text = text.trim();
    if (text.startsWith("```")) {
      text = text.replace(/^```[a-zA-Z]*\n?/, "").replace(/```\s*$/, "").trim();
    }

    if (!text || text.length < 400) {
      req.log.warn("Gemini returned an unusably short response, falling back to template.");
      return res.json({ content: templateFallback(filled), source: "template" });
    }
    return res.json({ content: text, source: "ai" });
  } catch (err) {
    req.log.error({ err }, "Gemini generation failed; using template fallback");
    return res.json({ content: templateFallback(filled), source: "template" });
  }
});

export default router;
