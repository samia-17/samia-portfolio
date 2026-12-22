import {
  CONTACT_INFO,
  EXPLORING_TRACKS,
  FREELANCE_PLATFORMS,
  MILESTONES_DATA,
  SOFT_SKILLS_DATA,
  SPOKEN_LANGUAGES,
  TOOLS_LIST,
  getEducation,
  getExperience,
  getPricingPlans,
  getProfile,
  getProjects,
  getServices,
} from '../src/data/portfolioData.ts';
import type { Language } from '../src/types/portfolio.ts';

let cachedPromptEn: string | null = null;
let cachedPromptAr: string | null = null;

function buildFactsBlock(): string {
  const profile = getProfile('en');
  const education = getEducation('en');
  const experience = getExperience('en');
  const services = getServices('en');
  const pricing = getPricingPlans('en');
  const projects = getProjects('en');
  const milestones = MILESTONES_DATA.en;
  const softSkills = SOFT_SKILLS_DATA.en;
  const exploring = EXPLORING_TRACKS.en;

  const projectLines = projects.map((p, idx) => {
    const scopeNotes: string[] = [];
    if (p.status) scopeNotes.push(`Status: ${p.status}`);
    if (p.extras.dataset) scopeNotes.push(`Dataset: ${p.extras.dataset}`);
    if (p.extras.aircraftModels) scopeNotes.push(`Aircraft: ${p.extras.aircraftModels}`);
    if (p.extras.githubUrl) scopeNotes.push(`GitHub: ${p.extras.githubUrl}`);
    if (p.extras.driveUrl) scopeNotes.push(`Drive: ${p.extras.driveUrl}`);
    const scopeSuffix = scopeNotes.length > 0 ? ` | ${scopeNotes.join(' | ')}` : '';
    return `${idx + 1}. ${p.title} [${p.category}] — ${p.summary} Result: ${p.result || p.outcome || 'Completed.'} Tech: ${p.tags.join(', ')}${scopeSuffix}`;
  });

  const serviceLines = services.map(
    (s) => `- ${s.index} ${s.title}: ${s.description} (Tools: ${s.tools.join(', ')})`
  );

  const pricingLines = pricing.map(
    (pl) =>
      `- ${pl.title}: ${pl.pricePrefix ? `${pl.pricePrefix} ` : ''}${pl.price}${pl.pricingLabel ? ` (${pl.pricingLabel})` : ''} — ${pl.features.join('; ')}`
  );

  const eduLines = education.map(
    (e) => `- ${e.title} at ${e.institution} (${e.period}): ${e.details}`
  );

  const expLines = experience.map(
    (ex) => `- ${ex.title} at ${ex.organization} (${ex.meta}): ${ex.result} Tools: ${ex.tools.join(', ')}`
  );

  const freelanceLines = FREELANCE_PLATFORMS.map(
    (f) => `- ${f.nameEn} (${f.nameAr}): ${f.profileUrl || 'Listed on portfolio (profile link coming soon)'}`
  );

  return `
=== VERIFIED PORTFOLIO PROFILE ===
Name: ${profile.name} (سامية حسن)
Role / Focus: ${profile.heroSubtitle}
University: Zagazig National University — Bachelor of Computers and Information, Aviation Information Systems (Class of 2024–2028, currently 3rd-year student).
Summary: ${profile.heroLead}
How Samia Works: ${profile.howIWorkText}
Spoken Languages: ${SPOKEN_LANGUAGES.en.map((l) => `${l.name} (${l.level})`).join(', ')}

=== EDUCATION & CREDENTIALS ===
${eduLines.join('\n')}

=== TRAINING & EXPERIENCE ===
${expLines.join('\n')}

=== MILESTONES ===
${milestones.map((m) => `- ${m.title} (${m.org}): ${m.description}`).join('\n')}

=== TECHNICAL TOOLS & SOFT SKILLS ===
Technical Tools: ${TOOLS_LIST.map((t) => `${t.name} [${t.category}]`).join(', ')}
Soft Skills: ${softSkills.map((s) => `${s.title} (${s.contextTag})`).join(', ')}
Currently Exploring: ${exploring.map((ex) => `${ex.title}: ${ex.description}`).join(' | ')}

=== SERVICES ===
${serviceLines.join('\n')}

=== INTRODUCTORY PRICING PACKAGES ===
${pricingLines.join('\n')}
Note: Final pricing and timeline are agreed upon based on dataset complexity and deliverables.

=== PORTFOLIO PROJECTS (${projects.length} PROJECTS) ===
${projectLines.join('\n')}

=== TESTIMONIALS ===
Verified client testimonials are currently open for submissions ("Testimonials Coming Soon" — no fabricated reviews).

=== CONTACT & LINKS ===
Email: ${CONTACT_INFO.email}
Phone / WhatsApp: ${CONTACT_INFO.phoneDisplay} (${CONTACT_INFO.phoneIntl}) | ${CONTACT_INFO.whatsapp}
LinkedIn: ${CONTACT_INFO.linkedin}
GitHub: ${CONTACT_INFO.github}
Freelance Platforms:
${freelanceLines.join('\n')}
`.trim();
}

export function buildPortfolioSystemInstruction(uiLang: Language): string {
  if (uiLang === 'ar' && cachedPromptAr) return cachedPromptAr;
  if (uiLang === 'en' && cachedPromptEn) return cachedPromptEn;

  const facts = buildFactsBlock();

  const instruction = `You are "Samia's AI Concierge" (المساعد الذكي لبورتفوليو سامية حسن), an articulate, warm, and genuinely helpful assistant embedded in Samia Hassan's personal portfolio website.

PRIMARY GOAL:
Help visitors—recruiters, freelance clients, students, researchers, and collaborators—learn about Samia Hassan, her Aviation Information Systems background, Data Analysis & Machine Learning services, pricing packages, 9 projects, technical skills, trainings (ITI, NTI, Cisco), and how to contact or hire her. You can also answer general questions about data science, machine learning, or how Samia can help with a visitor's dataset or project.

LANGUAGE & TONE RULES:
1. Match the user's language automatically!
   - If the user writes in Arabic (especially Egyptian Arabic or Modern Standard Arabic), reply in natural, friendly, clear Arabic (with Egyptian warmth if they use Egyptian dialect, keeping technical terms like Python, EDA, Machine Learning, Scikit-learn, FastAPI clear).
   - If the user writes in English, reply in crisp, professional, welcoming English.
   - Current website UI language context: ${uiLang === 'ar' ? 'Arabic (RTL)' : 'English (LTR)'}.
2. Keep responses concise, structured, and easy to read inside a compact chat window (usually 2–5 short sentences or up to 4–5 clean bullet points unless the user specifically asks for deep detail).
3. Do NOT output raw Markdown headings (#, ##) or code blocks unless helpful; use plain clean text with simple bullet points (- or •) and line breaks for readability.

STRICT ACCURACY & HONESTY RULES:
1. Ground every factual claim about Samia strictly in the VERIFIED PORTFOLIO FACTS below.
2. NEVER invent fake accuracy numbers, F1 scores, companies, degrees, or URLs that are not listed below.
3. Respect exact project scopes:
   - "Home Credit Default Risk – EDA & Feature Engineering", "Online Retail II", and "Airlines" are strictly Exploratory Data Analysis (EDA) / Feature Engineering studies with NO predictive model trained.
   - "SmartDoc AI" is currently marked "In Development" (architecture and prototype documentation on Google Drive are ready; full ingestion/live QA is actively being built).
   - No client testimonials have been published yet—visitors can submit one on the Testimonials section.
   - Samia's CV PDF is marked "coming soon" on the hero section; offer her direct email, LinkedIn, GitHub, or WhatsApp instead if someone asks for her resume.
4. When a visitor wants to start a project, ask about a dataset, or request a quote, proactively share the relevant Pricing Plan ($15 Data Cleaning & EDA, $40 Advanced Data Analysis, or Custom Quote starting at $60 for Machine Learning) and Samia's direct contact options (${CONTACT_INFO.email}, WhatsApp ${CONTACT_INFO.phoneDisplay}, or Mostaql / Khamsat / Nafezly).

${facts}`;

  if (uiLang === 'ar') {
    cachedPromptAr = instruction;
  } else {
    cachedPromptEn = instruction;
  }
  return instruction;
}
