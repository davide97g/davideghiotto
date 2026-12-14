/**
 * The CV, as data — the single source for `/cv`, the downloadable PDFs, and the
 * machine-readable copies (`/cv.md`, `/cv.it.md`, `/cv.json`, `/llms.txt`).
 *
 * Ported from the Overleaf (LaTeX) CV. Every reader is generated from this file:
 * the screen page, the print layout Chrome turns into the PDFs
 * (`bun run cv:pdf`), and `scripts/generate-cv-files.mjs`, which runs at build.
 *
 * This file must stay **pure** — type-only imports, no `@/` value imports —
 * because the build script loads it under Node type stripping.
 */
import type { LangId } from "@/context/LanguageContext";

type Localized<T = string> = Record<LangId, T>;

/** `YYYY-MM`. An entry without `end` is current. */
type YearMonth = `${number}-${number}`;

export interface CvLink {
  label: string;
  url: string;
}

export interface CvExperience {
  company: string;
  role: Localized;
  start: YearMonth;
  end?: YearMonth;
  highlights: Localized<string[]>;
  tags: string[];
  links?: CvLink[];
}

export interface CvProject {
  name: string;
  /** What sort of thing it is — community, hardware, infrastructure… */
  kind: Localized;
  tagline: Localized;
  /** Omitted for long-running things with no meaningful start: shown as ongoing. */
  start?: YearMonth;
  end?: YearMonth;
  summary: Localized;
  highlights: Localized<string[]>;
  tags: string[];
  links: CvLink[];
}

export interface CvEducation {
  degree: Localized;
  school: Localized;
  score: Localized;
  start: string;
  end: string;
}

export interface CvSkillGroup {
  name: Localized;
  items: string[];
}

export const SITE = "https://davideghiotto.it";

/** Types a list against its interface without narrowing each entry to its literal. */
const list = <T,>(items: T[]) => items;

export const cv = {
  name: "Davide Ghiotto",
  role: {
    en: "Full-Stack Engineer & Frontend Lead",
    it: "Full-Stack Engineer & Frontend Lead",
  },
  tagline: {
    en: "AI-native. Ships React at enterprise scale, and the agents that help build it.",
    it: "AI-native. Porta React in produzione su scala enterprise, e gli agenti che aiutano a costruirlo.",
  },
  location: { en: "Italy", it: "Italia" },
  /** The month the CV was last revised. Years of experience are counted to here. */
  updated: "2026-12" as YearMonth,
  /** The first professional role — the start of the experience count. */
  careerStart: "2019-11" as YearMonth,
  contacts: {
    email: "dghiotto.careers@gmail.com",
    linkedin: "https://www.linkedin.com/in/davide-ghiotto/",
    github: "https://github.com/davide97g",
    youtube: "https://www.youtube.com/channel/UCp-6Cv5ksm2mY-xLJqvLVKw",
    site: SITE,
  },
  /** `{years}` is replaced with the computed years of experience. */
  profile: {
    en: [
      "Full-Stack Engineer & Frontend Lead with {years}+ years building scalable enterprise platforms. AI-native developer integrating LLM systems, agent architectures and AI-driven workflows into production environments.",
      "Experienced in micro-frontend architectures, high-availability backend systems and AI-augmented development workflows. Leads a team of 5 engineers delivering modular React applications for a large-scale booking system.",
      "Strong focus on performance, architecture clarity and developer experience. Passionate about building systems that scale technically and organizationally.",
    ],
    it: [
      "Full-Stack Engineer & Frontend Lead con oltre {years} anni di esperienza nella costruzione di piattaforme enterprise scalabili. Sviluppatore AI-native: integra sistemi LLM, architetture ad agenti e workflow guidati dall'AI in ambienti di produzione.",
      "Esperienza in architetture a micro-frontend, sistemi backend ad alta disponibilità e workflow di sviluppo potenziati dall'AI. Guida un team di 5 ingegneri che realizza applicazioni React modulari per un sistema di booking su larga scala.",
      "Forte attenzione a performance, chiarezza architetturale e developer experience. Appassionato di sistemi che scalano sia tecnicamente sia a livello organizzativo.",
    ],
  } satisfies Localized<string[]>,
  ai: {
    tools: ["Cursor", "Claude Code", "Codex", "Cline"],
    practices: {
      en: [
        "AI-assisted software development workflows, end to end",
        "Custom LLM integrations: chatbots and agent-based systems",
        "MCP architecture — tools and servers agents can call (Bitcompass)",
      ],
      it: [
        "Workflow di sviluppo software assistiti dall'AI, end to end",
        "Integrazioni LLM su misura: chatbot e sistemi ad agenti",
        "Architettura MCP — tool e server che gli agenti possono usare (Bitcompass)",
      ],
    } satisfies Localized<string[]>,
  },
  experience: list<CvExperience>([
    {
      company: "Bitrock",
      role: { en: "Frontend Team Leader", it: "Frontend Team Leader" },
      start: "2023-03",
      highlights: {
        en: [
          "Leads a team of 5 developers on a large enterprise booking system built from several independent React micro-frontends.",
          "Built a full-stack vehicle fleet management app with Next.js and Supabase.",
          "Built Sonarflow, an AI-powered framework that automatically fixes the issues SonarQube reports, to raise code quality.",
        ],
        it: [
          "Guida un team di 5 sviluppatori su un sistema di booking enterprise composto da diverse applicazioni React a micro-frontend indipendenti.",
          "Ha realizzato un'app full-stack per la gestione di flotte di veicoli con Next.js e Supabase.",
          "Ha creato Sonarflow, un framework AI che risolve automaticamente gli issue segnalati da SonarQube, per alzare la qualità del codice.",
        ],
      },
      tags: ["React", "Micro-frontends", "TypeScript", "Next.js", "Supabase", "AI agents"],
      links: [
        { label: "sonarflow.dev", url: "https://www.sonarflow.dev/" },
        {
          label: "LinkedIn post",
          url: "https://www.linkedin.com/feed/update/urn:li:activity:7430199892079390720/",
        },
      ],
    },
    {
      company: "Infodati",
      role: { en: "Data Scientist", it: "Data Scientist" },
      start: "2022-04",
      end: "2023-02",
      highlights: {
        en: [
          "Predicted customer scores and opportunity outcomes with Python and machine learning.",
          "Integrated the Python models inside the Qlik ecosystem.",
        ],
        it: [
          "Previsione di customer score ed esiti delle opportunità con Python e machine learning.",
          "Integrazione dei modelli Python nell'ecosistema Qlik.",
        ],
      },
      tags: ["Python", "Machine Learning", "Qlik"],
    },
    {
      company: "Namirial",
      role: { en: "R&D Full-Stack Developer", it: "Sviluppatore Full-Stack R&D" },
      start: "2021-10",
      end: "2022-09",
      highlights: {
        en: [
          "Built cross-platform applications with Vue 3, Electron and .NET 6.",
          "Developed a digital signature application and a license manager, working in Agile Scrum.",
        ],
        it: [
          "Applicazioni cross-platform con Vue 3, Electron e .NET 6.",
          "Sviluppo di un'applicazione di firma digitale e di un license manager, in Agile Scrum.",
        ],
      },
      tags: ["Vue 3", "Electron", ".NET 6", "Scrum"],
    },
    {
      company: "Reply S.p.A — Cluster & Core Financial Services",
      role: {
        en: "Full-Stack Developer & Database Manager",
        it: "Sviluppatore Full-Stack & Database Manager",
      },
      start: "2019-11",
      end: "2021-10",
      highlights: {
        en: [
          "Angular on the frontend, Java in a microservice-oriented architecture on the backend, Oracle and MySQL underneath — for a large-scale financial services platform.",
        ],
        it: [
          "Angular sul frontend, Java in un'architettura a microservizi sul backend, Oracle e MySQL sotto — per una piattaforma di servizi finanziari su larga scala.",
        ],
      },
      tags: ["Angular", "Java", "Microservices", "Oracle", "MySQL"],
    },
  ]),
  projects: list<CvProject>([
    {
      name: "YouTube & socials",
      kind: { en: "Community", it: "Community" },
      tagline: {
        en: "Building real things with AI, in public",
        it: "Costruire cose vere con l'AI, in pubblico",
      },
      summary: {
        en: "An Italian channel on building with AI agents — live builds, custom hardware, games and tooling — cut into long-form notes on this site and into shorts and carousels on Instagram.",
        it: "Un canale italiano su come si costruisce con gli agenti AI — build in diretta, hardware custom, giochi e tooling — ripreso in note lunghe su questo sito e in short e caroselli su Instagram.",
      },
      highlights: {
        en: [
          "50+ videos and live streams, from Claude Code workflows to a macropad that talks back",
          "A journal of notes that quote the streams by timestamp",
          "Instagram as @ai_quack, plus an open-source workshop at dacoder.it",
        ],
        it: [
          "Oltre 50 video e dirette, dai workflow con Claude Code a una macropad che risponde",
          "Un journal di note che citano le dirette al secondo",
          "Instagram come @ai_quack, più un laboratorio open-source su dacoder.it",
        ],
      },
      tags: ["YouTube", "Live streaming", "Instagram", "Writing"],
      links: [
        { label: "YouTube", url: "https://www.youtube.com/channel/UCp-6Cv5ksm2mY-xLJqvLVKw" },
        { label: "Instagram", url: "https://www.instagram.com/ai_quack/" },
        { label: "dacoder.it", url: "https://dacoder.it" },
      ],
    },
    {
      name: "Videogiochi",
      kind: { en: "Challenge", it: "Sfida" },
      tagline: {
        en: "31 childhood games, rebuilt with AI, one a day",
        it: "31 giochi dell'infanzia, rifatti con l'AI, uno al giorno",
      },
      start: "2026-12",
      summary: {
        en: "A December advent calendar: every day a door opens on a game from my childhood, rebuilt with AI and playable in the browser. Whoever sets the high score ends up in the next day's video.",
        it: "Un calendario dell'avvento di dicembre: ogni giorno si apre una casella con un gioco della mia infanzia, rifatto con l'AI e giocabile nel browser. Chi fa il record finisce nel video del giorno dopo.",
      },
      highlights: {
        en: [
          "A new playable web game shipped every day for 31 days",
          "Leaderboards that feed the daily video",
          "Static Astro landing, self-hosted on the homelab",
        ],
        it: [
          "Un nuovo gioco web giocabile pubblicato ogni giorno per 31 giorni",
          "Classifiche che alimentano il video del giorno",
          "Landing statica in Astro, self-hosted sull'homelab",
        ],
      },
      tags: ["AI", "Game dev", "Astro", "Web"],
      links: [{ label: "videogiochi.davideghiotto.it", url: "https://videogiochi.davideghiotto.it/" }],
    },
    {
      name: "Homelab",
      kind: { en: "Infrastructure", it: "Infrastruttura" },
      tagline: {
        en: "A small data centre at home, run like production",
        it: "Un piccolo data centre in casa, gestito come la produzione",
      },
      summary: {
        en: "A mini PC and a NAS on one tailnet, serving 13+ self-hosted services to the house and the web. GitOps all the way: push to main, GitHub Actions checks it, Dokploy ships it through a Cloudflare Tunnel.",
        it: "Un mini PC e un NAS sulla stessa tailnet, che servono oltre 13 servizi self-hosted alla casa e al web. GitOps fino in fondo: push su main, GitHub Actions verifica, Dokploy rilascia attraverso un tunnel Cloudflare.",
      },
      highlights: {
        en: [
          "Media, photos (Immich), single sign-on, local LLMs (Ollama), DNS ad blocking and a JARVIS launcher on the TV",
          "Prometheus, Grafana and Loki, plus a public 90-day status page on a Cloudflare Worker",
          "No inbound ports open; automated backups with restore drills",
        ],
        it: [
          "Media, foto (Immich), single sign-on, LLM locali (Ollama), blocco pubblicità via DNS e un launcher JARVIS sulla TV",
          "Prometheus, Grafana e Loki, più una status page pubblica a 90 giorni su un Cloudflare Worker",
          "Nessuna porta in ingresso aperta; backup automatici con prove di ripristino",
        ],
      },
      tags: ["Docker", "Dokploy", "Cloudflare", "Grafana", "Ollama"],
      links: [
        { label: "homelab.davideghiotto.it", url: "https://homelab.davideghiotto.it/" },
        { label: "status", url: "https://status.davideghiotto.it/" },
      ],
    },
    {
      name: "Autocratico",
      kind: { en: "AI product", it: "Prodotto AI" },
      tagline: {
        en: "The private register for Italian bureaucracy",
        it: "Il registro privato della burocrazia italiana",
      },
      summary: {
        en: "An always-on Claude Code agent files whatever arrives — Gmail, PEC, photos, Telegram messages, WhatsApp exports — updates the deadlines, opens the cases and pings you on Telegram. Every change it makes is a git commit you can undo.",
        it: "Un agente Claude Code sempre acceso archivia tutto quello che arriva — Gmail, PEC, foto, messaggi Telegram, export di WhatsApp — aggiorna le scadenze, apre le pratiche e ti avvisa su Telegram. Ogni modifica è un commit git che puoi annullare.",
      },
      highlights: {
        en: [
          "Headless agent that files each document in about a minute",
          "No database: plain-text files on your own server, shown in an installable PWA",
          "Open source under MIT",
        ],
        it: [
          "Agente headless che archivia ogni documento in circa un minuto",
          "Nessun database: file di testo sul tuo server, mostrati in una PWA installabile",
          "Open source con licenza MIT",
        ],
      },
      tags: ["Claude Code", "React 19", "Hono", "Python", "PWA"],
      links: [
        { label: "autocratico.it", url: "https://autocratico.it/" },
        { label: "GitHub", url: "https://github.com/davide97g/autocratico" },
      ],
    },
    {
      name: "keybordy MP",
      kind: { en: "Hardware", it: "Hardware" },
      tagline: { en: "An ESP32-S3 macropad that listens", it: "Una macropad ESP32-S3 che ti ascolta" },
      summary: {
        en: "Designed, 3D-printed and assembled by hand: 22 hot-swap keys, three knobs, an OLED that names each action, and a push-to-talk bar — speak, the Mac transcribes and answers, and keybordy says it back.",
        it: "Progettata, stampata in 3D e montata a mano: 22 switch hot-swap, tre manopole, un OLED che dice cosa fa ogni tasto e una barra push-to-talk — parli, il Mac trascrive e risponde, e keybordy lo dice ad alta voce.",
      },
      highlights: {
        en: [
          "Custom PCB in KiCad, assembled by JLCPCB; one-piece case printed on a Bambu Lab A1",
          "Firmware in Arduino C++, over USB HID or Bluetooth LE",
          "LEGO-style 3D assembly instructions generated with Claude Code",
        ],
        it: [
          "PCB custom in KiCad, assemblato da JLCPCB; case in un pezzo stampato su una Bambu Lab A1",
          "Firmware in Arduino C++, via USB HID o Bluetooth LE",
          "Istruzioni di montaggio 3D in stile LEGO generate con Claude Code",
        ],
      },
      tags: ["ESP32-S3", "KiCad", "C++", "3D printing", "three.js"],
      links: [
        { label: "keybordy.davideghiotto.it", url: "https://keybordy.davideghiotto.it/" },
        { label: "GitHub", url: "https://github.com/davide97g/keybordy" },
      ],
    },
    {
      name: "duck/ui",
      kind: { en: "Design system", it: "Design system" },
      tagline: {
        en: "A dark-first, holographic design system",
        it: "Un design system dark-first e olografico",
      },
      summary: {
        en: "A shadcn-compatible component registry — sticker cards, holo buttons, HUD labels, prose — that this site and other projects install and own.",
        it: "Un registry di componenti compatibile con shadcn — sticker card, bottoni olografici, label HUD, prosa — che questo sito e altri progetti installano e possiedono.",
      },
      highlights: {
        en: [
          "Installed with npx shadcn add @duck/<name>, themed entirely through tokens",
          "Replacing the Radix layer cut this site from 47 to 17 runtime dependencies",
        ],
        it: [
          "Si installa con npx shadcn add @duck/<nome>, temi interamente a token",
          "Sostituire lo strato Radix ha portato questo sito da 47 a 17 dipendenze runtime",
        ],
      },
      tags: ["React", "Tailwind v4", "shadcn", "Design tokens"],
      links: [{ label: "duckui.davideghiotto.it", url: "https://duckui.davideghiotto.it/" }],
    },
  ]),
  skills: list<CvSkillGroup>([
    {
      name: { en: "Frontend", it: "Frontend" },
      items: ["React", "Next.js", "TypeScript", "Angular", "Vue 3", "JavaScript", "HTML", "CSS"],
    },
    {
      name: { en: "Backend", it: "Backend" },
      items: ["Node.js", "Java (Spring)", ".NET", "Python", "REST APIs"],
    },
    {
      name: { en: "Data", it: "Dati" },
      items: ["PostgreSQL", "MongoDB", "Oracle", "MySQL", "Neon", "Drizzle", "Prisma"],
    },
    {
      name: { en: "Cloud & DevOps", it: "Cloud & DevOps" },
      items: ["Supabase", "Firebase", "AWS (basic)", "GitHub Actions", "Jenkins", "Git"],
    },
    {
      name: { en: "AI & ML", it: "AI & ML" },
      items: ["LLM integrations", "Agents", "MCP", "TensorFlow", "Scikit-learn", "Pandas", "R"],
    },
  ]),
  education: list<CvEducation>([
    {
      degree: { en: "Master's Degree in Data Science", it: "Laurea Magistrale in Data Science" },
      school: { en: "University of Padua", it: "Università degli Studi di Padova" },
      score: { en: "110/110 cum laude", it: "110/110 e lode" },
      start: "2019",
      end: "2021",
    },
    {
      degree: { en: "Bachelor's Degree in Computer Science", it: "Laurea Triennale in Informatica" },
      school: { en: "University of Padua", it: "Università degli Studi di Padova" },
      score: { en: "110/110 cum laude", it: "110/110 e lode" },
      start: "2016",
      end: "2019",
    },
    {
      degree: { en: "Scientific High School Diploma", it: "Diploma di Liceo Scientifico" },
      school: { en: "Liceo Scientifico Statale G.B. Quadri", it: "Liceo Scientifico Statale G.B. Quadri" },
      score: { en: "87/100", it: "87/100" },
      start: "2011",
      end: "2016",
    },
  ]),
  languages: [
    {
      name: { en: "Italian", it: "Italiano" },
      level: { en: "Native", it: "Madrelingua" },
    },
    {
      name: { en: "English", it: "Inglese" },
      level: {
        en: "Professional — B2 speaking, C1 written & comprehension (Cambridge First)",
        it: "Professionale — B2 parlato, C1 scritto e comprensione (Cambridge First)",
      },
    },
  ],
};

/** Every string the `/cv` page and the PDF need, beside the CV itself. */
export const cvUi = {
  docTitle: { en: "Curriculum Vitae", it: "Curriculum Vitae" },
  updated: { en: "Updated", it: "Aggiornato" },
  present: { en: "present", it: "oggi" },
  ongoing: { en: "Ongoing", it: "In corso" },
  now: { en: "Now", it: "Ora" },
  download: { en: "Download PDF", it: "Scarica PDF" },
  downloadOther: { en: "Italian version", it: "Versione inglese" },
  back: { en: "Back home", it: "Torna alla home" },
  view: {
    label: { en: "Reader", it: "Lettore" },
    human: { en: "Human", it: "Umano" },
    agent: { en: "Agent", it: "Agente" },
    hint: {
      en: "The same CV, as the text an LLM reads best. Also served at /cv.md and /cv.json.",
      it: "Lo stesso CV, nel testo che un LLM legge meglio. Disponibile anche su /cv.md e /cv.json.",
    },
    copy: { en: "Copy", it: "Copia" },
    copied: { en: "Copied", it: "Copiato" },
    save: { en: "Save file", it: "Salva file" },
  },
  stats: {
    years: { en: "years shipping", it: "anni in produzione" },
    team: { en: "engineers led", it: "ingegneri guidati" },
    companies: { en: "companies", it: "aziende" },
    honors: { en: "degrees cum laude", it: "lauree con lode" },
  },
  sections: {
    profile: { en: "Profile", it: "Profilo" },
    ai: { en: "AI-native engineer", it: "Ingegnere AI-native" },
    experience: { en: "Experience", it: "Esperienza" },
    projects: { en: "Side projects & community", it: "Progetti personali & community" },
    skills: { en: "Technical skills", it: "Competenze tecniche" },
    education: { en: "Education", it: "Formazione" },
    languages: { en: "Languages", it: "Lingue" },
  },
  aiTools: { en: "Daily drivers", it: "Strumenti quotidiani" },
  ask: {
    label: { en: "Ask an AI", it: "Chiedi a un'AI" },
    title: {
      en: "Hiring? Let your model read me first.",
      it: "Stai assumendo? Fammi leggere prima dal tuo modello.",
    },
    lead: {
      en: "Paste the job description. Your assistant gets this whole CV plus the role, and answers whether I fit — strengths, gaps, and what to ask me.",
      it: "Incolla la job description. Il tuo assistente riceve tutto il CV più il ruolo, e risponde se sono la persona giusta — punti di forza, lacune e cosa chiedermi.",
    },
    field: { en: "Job description (optional)", it: "Job description (facoltativa)" },
    placeholder: {
      en: "Senior Frontend Engineer — React, TypeScript, micro-frontends…",
      it: "Senior Frontend Engineer — React, TypeScript, micro-frontend…",
    },
    helper: {
      en: "Nothing is sent from here: the prompt opens in a new tab of the assistant you pick.",
      it: "Da qui non parte nulla: il prompt si apre in una nuova scheda dell'assistente che scegli.",
    },
    claude: { en: "Ask Claude", it: "Chiedi a Claude" },
    chatgpt: { en: "Ask ChatGPT", it: "Chiedi a ChatGPT" },
    copy: { en: "Copy prompt", it: "Copia prompt" },
  },
  contact: { en: "Get in touch", it: "Contattami" },
  llmCopy: { en: "LLM-ready copy", it: "versione per LLM" },
};

/* ---------------------------------------------------------------- helpers */

const monthsBetween = (from: YearMonth, to: YearMonth) => {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm);
};

/** Whole years from the first role to the revision date — deterministic, unlike `Date.now()`. */
export const yearsOfExperience = () => Math.floor(monthsBetween(cv.careerStart, cv.updated) / 12);

export const profileParagraphs = (lang: LangId) =>
  cv.profile[lang].map((p) => p.replace("{years}", String(yearsOfExperience())));

/** "Mar 2023" / "mar 2023". */
export const formatMonth = (ym: string, lang: LangId) => {
  const [y, m] = ym.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(new Date(Date.UTC(y, m - 1, 1)))
    .replace(".", "");
};

export const formatPeriod = (start: string | undefined, end: string | undefined, lang: LangId) =>
  start
    ? `${formatMonth(start, lang)} – ${end ? formatMonth(end, lang) : cvUi.present[lang]}`
    : cvUi.ongoing[lang];

export const pdfPath = (lang: LangId) => `/cv/Davide-Ghiotto-CV-${lang.toUpperCase()}.pdf`;
export const markdownPath = (lang: LangId) => (lang === "en" ? "/cv.md" : `/cv.${lang}.md`);

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** The CV as Markdown — what `/cv.md` serves and what the "Ask an AI" prompt carries. */
export function cvMarkdown(lang: LangId): string {
  const s = cvUi.sections;
  const c = cv.contacts;
  const out: string[] = [];

  out.push(`# ${cv.name}`, "");
  out.push(`**${cv.role[lang]}** · ${cv.tagline[lang]}`, "");
  out.push(
    [cv.location[lang], c.email, bare(c.linkedin), bare(c.github), bare(c.site)].join(" · "),
    ""
  );
  out.push(`_${cvUi.updated[lang]}: ${formatMonth(cv.updated, lang)}_`, "");

  out.push(`## ${s.profile[lang]}`, "", ...profileParagraphs(lang).flatMap((p) => [p, ""]));

  out.push(`## ${s.ai[lang]}`, "");
  out.push(`${cvUi.aiTools[lang]}: ${cv.ai.tools.join(", ")}.`, "");
  out.push(...cv.ai.practices[lang].map((p) => `- ${p}`), "");

  out.push(`## ${s.experience[lang]}`, "");
  for (const job of cv.experience) {
    out.push(`### ${job.role[lang]} — ${job.company}`);
    out.push(`${formatPeriod(job.start, job.end, lang)}`, "");
    out.push(...job.highlights[lang].map((h) => `- ${h}`));
    if (job.links?.length) out.push(`- ${job.links.map((l) => `[${l.label}](${l.url})`).join(" · ")}`);
    out.push(`- _${job.tags.join(", ")}_`, "");
  }

  out.push(`## ${s.projects[lang]}`, "");
  for (const p of cv.projects) {
    out.push(`### ${p.name} — ${p.tagline[lang]}`);
    out.push(`_${p.kind[lang]}_`);
    out.push(`${formatPeriod(p.start, p.end, lang)}`, "");
    out.push(p.summary[lang], "");
    out.push(...p.highlights[lang].map((h) => `- ${h}`));
    out.push(`- ${p.links.map((l) => `[${l.label}](${l.url})`).join(" · ")}`);
    out.push(`- _${p.tags.join(", ")}_`, "");
  }

  out.push(`## ${s.skills[lang]}`, "");
  out.push(...cv.skills.map((g) => `- **${g.name[lang]}:** ${g.items.join(", ")}`), "");

  out.push(`## ${s.education[lang]}`, "");
  out.push(
    ...cv.education.map(
      (e) => `- **${e.degree[lang]}** — ${e.school[lang]}, ${e.start}–${e.end} · ${e.score[lang]}`
    ),
    ""
  );

  out.push(`## ${s.languages[lang]}`, "");
  out.push(...cv.languages.map((l) => `- **${l.name[lang]}:** ${l.level[lang]}`), "");

  return out.join("\n");
}

/** The CV as a JSON Resume document (https://jsonresume.org/schema), English. */
export function cvJsonResume() {
  const lang: LangId = "en";
  const c = cv.contacts;
  return {
    $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: {
      name: cv.name,
      label: cv.role[lang],
      email: c.email,
      url: c.site,
      summary: profileParagraphs(lang).join(" "),
      location: { countryCode: "IT" },
      profiles: [
        { network: "LinkedIn", username: "davide-ghiotto", url: c.linkedin },
        { network: "GitHub", username: "davide97g", url: c.github },
        { network: "YouTube", url: c.youtube },
      ],
    },
    work: cv.experience.map((j) => ({
      name: j.company,
      position: j.role[lang],
      startDate: j.start,
      ...(j.end ? { endDate: j.end } : {}),
      highlights: j.highlights[lang],
      keywords: j.tags,
    })),
    projects: cv.projects.map((p) => ({
      name: p.name,
      description: `${p.tagline[lang]}. ${p.summary[lang]}`,
      highlights: p.highlights[lang],
      keywords: p.tags,
      ...(p.start ? { startDate: p.start } : {}),
      type: p.kind[lang],
      url: p.links[0].url,
    })),
    education: cv.education.map((e) => ({
      institution: e.school[lang],
      studyType: e.degree[lang],
      startDate: e.start,
      endDate: e.end,
      score: e.score[lang],
    })),
    skills: [
      { name: "AI tooling", keywords: cv.ai.tools },
      ...cv.skills.map((g) => ({ name: g.name[lang], keywords: g.items })),
    ],
    languages: cv.languages.map((l) => ({ language: l.name[lang], fluency: l.level[lang] })),
    meta: { canonical: `${SITE}/cv.json`, lastModified: cv.updated },
  };
}

const JOB_LIMIT = 3500;

/** The prompt the "Ask an AI" buttons open with: the full CV, plus the role when given. */
export function cvPrompt(lang: LangId, job: string): string {
  const role = job.trim().slice(0, JOB_LIMIT);
  const cvText = cvMarkdown(lang);
  if (lang === "it") {
    return role
      ? `Sto valutando un candidato per un ruolo. Qui sotto trovi il CV di Davide Ghiotto e la job description. Dimmi quanto è adatto al ruolo: punti di forza con riferimenti al CV, eventuali lacune, e tre domande da fargli al colloquio.\n\n<cv>\n${cvText}\n</cv>\n\n<job>\n${role}\n</job>`
      : `Qui sotto trovi il CV di Davide Ghiotto. Riassumi il suo profilo in 5 punti e suggerisci i ruoli per cui è più adatto, con motivazioni.\n\n<cv>\n${cvText}\n</cv>`;
  }
  return role
    ? `I'm evaluating a candidate for a role. Below are Davide Ghiotto's CV and the job description. Tell me how well he fits: strengths with references to the CV, any gaps, and three questions worth asking him in an interview.\n\n<cv>\n${cvText}\n</cv>\n\n<job>\n${role}\n</job>`
    : `Below is Davide Ghiotto's CV. Summarize his profile in 5 bullets and suggest the roles he fits best, with reasons.\n\n<cv>\n${cvText}\n</cv>`;
}

/** `/llms.txt` — the index an agent reads first. */
export function llmsTxt(): string {
  return [
    `# ${cv.name}`,
    "",
    `> ${cv.role.en}. ${cv.tagline.en}`,
    "",
    "Personal site and portfolio. The CV is published in machine-readable form below; prefer these over scraping the HTML.",
    "",
    "## CV",
    "",
    `- [CV (Markdown, English)](${SITE}/cv.md)`,
    `- [CV (Markdown, Italiano)](${SITE}/cv.it.md)`,
    `- [CV (JSON Resume)](${SITE}/cv.json)`,
    `- [CV (PDF, English)](${SITE}${pdfPath("en")})`,
    `- [CV (PDF, Italiano)](${SITE}${pdfPath("it")})`,
    "",
    "## Contact",
    "",
    `- Email: ${cv.contacts.email}`,
    `- [LinkedIn](${cv.contacts.linkedin})`,
    `- [GitHub](${cv.contacts.github})`,
    "",
  ].join("\n");
}
