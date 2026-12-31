import { useContext, useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import "./App.scss";
import DataContextProvider, { DataContext } from "./store/DataContextProvider";
import Icon from "./components/shared/icon/Icon";
import { downloadResume } from "./utils/downloadResume";

// Legacy clean URLs keep working: they render the single page and scroll
// to the matching section, so shared links like /resume still land right.
const SECTION_FOR_PATH = {
  "/about": "about",
  "/resume": "experience",
  "/portfolio": "projects",
};

const NAV_LINKS = [
  { label: "About", section: "about" },
  { label: "Projects", section: "projects" },
  { label: "YouTube", section: "youtube" },
  { label: "Experience", section: "experience" },
  { label: "Skills", section: "skills" },
  { label: "Contact", section: "contact" },
];

function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.getAttribute("data-theme") || "dark";
    }
    return "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem("portfolio-theme", theme);
    } catch (e) {
      /* storage unavailable — theme still applies for this visit */
    }
  }, [theme]);

  return [theme, () => setTheme((t) => (t === "dark" ? "light" : "dark"))];
}

function scrollToSection(section) {
  const el = document.getElementById(section);
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

// Split an existing description paragraph into bullet sentences without
// changing its wording.
function toBullets(description) {
  if (!description) return [];
  return description
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function SectionHeading({ eyebrow, title, children }) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {children ? <p className="section-lead">{children}</p> : null}
    </div>
  );
}

function SocialLinks({ socials, className = "" }) {
  return (
    <ul className={`social-links ${className}`}>
      {(socials || []).map((social) => (
        <li key={social.label}>
          <a
            href={social.link}
            target="_blank"
            rel="noreferrer"
            aria-label={social.label}
            className="social-link"
          >
            <Icon name={social.icon} />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Header({ profile, theme, onToggleTheme, onDownload }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (section) => (event) => {
    event.preventDefault();
    setMenuOpen(false);
    scrollToSection(section);
    window.history.replaceState(null, "", `#${section}`);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          href="#top"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            setMenuOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          aria-label={`${profile?.name || "Sohrab Alam Ansari"} — back to top`}
        >
          <span className="brand-mark" aria-hidden="true">S</span>
          <span className="brand-text">
            Sohrab Alam Ansari
            <small>Technical Lead</small>
          </span>
        </a>

        <nav className={`main-nav ${menuOpen ? "open" : ""}`} aria-label="Main">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.section}>
                <a href={`#${link.section}`} onClick={go(link.section)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            <Icon name={theme === "dark" ? "bx bx-sun" : "bx bx-moon"} />
          </button>
          <button type="button" className="btn btn-primary btn-nav" onClick={onDownload}>
            <Icon name="bx bx-download" /> Download Resume
          </button>
          <button
            type="button"
            className="icon-button menu-button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <Icon name={menuOpen ? "bx bx-x" : "bx bx-menu"} />
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero({ profile, onDownload }) {
  const stats = [
    { value: `${profile.experienceYears}+`, label: "Years of experience" },
    { value: `${profile.projects?.length || 0}`, label: "Projects shown" },
    { value: `${profile.technologies?.length || 0}`, label: "Technologies" },
  ];

  return (
    <section className="hero" id="top">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="availability">
            <span className="availability-dot" aria-hidden="true" />
            Open to new opportunities
          </p>
          <h1>
            {profile.name}
            <span className="hero-role">Technical Lead &amp; Full Stack Developer</span>
          </h1>
          <p className="hero-pitch">
            I design, develop and deploy scalable web applications —{" "}
            {profile.experienceDuration} of experience with React, Angular,
            Node.js and PostgreSQL, based in Ahmedabad, India.
          </p>
          <div className="hero-ctas">
            <a
              href="#projects"
              className="btn btn-primary btn-large"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("projects");
              }}
            >
              View Projects <Icon name="bx bx-arrow-right" />
            </a>
            <button type="button" className="btn btn-ghost btn-large" onClick={onDownload}>
              <Icon name="bx bx-download" /> Download Resume
            </button>
          </div>
          <SocialLinks socials={profile.socials} />
          <dl className="stats-strip">
            {stats.map((stat) => (
              <div key={stat.label} className="stat">
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hero-photo-wrap">
          <div className="hero-photo-frame">
            <img
              src={profile.avatar}
              alt={`Portrait of ${profile.name}`}
              width="413"
              height="413"
            />
          </div>
          <p className="hero-photo-caption">
            <Icon name="bx bx-current-location" /> Ahmedabad, Gujarat, India
          </p>
        </div>
      </div>
    </section>
  );
}

function About({ profile }) {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container">
        <SectionHeading eyebrow="About" title="About me">
          <span id="about-title" className="sr-only">About me</span>
        </SectionHeading>
        <div className="about-copy">
          <p>{profile.presentations?.[0]}</p>
          <p>
            {profile.presentations?.[1]} {profile.presentations?.[2]}{" "}
            {profile.presentations?.[3]}
          </p>
        </div>

        <h3 className="sub-heading">What I do</h3>
        <ul className="card-grid services-grid">
          {(profile.services || []).map((service) => (
            <li key={service.title} className="card service-card">
              <span className="service-icon">
                <img src={service.image} alt="" width="40" height="40" loading="lazy" />
              </span>
              <h4>{service.title}</h4>
              <p>{service.description}</p>
            </li>
          ))}
        </ul>

        <h3 className="sub-heading">How I work</h3>
        <ul className="card-grid soft-grid">
          {(profile.softSkills || []).map((skill) => (
            <li key={skill.title} className="card soft-card">
              <span className="service-icon">
                <img src={skill.image} alt="" width="36" height="36" loading="lazy" />
              </span>
              <div>
                <h4>{skill.title}</h4>
                <p>{skill.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Projects({ profile }) {
  return (
    <section className="section section-alt" id="projects">
      <div className="container">
        <SectionHeading eyebrow="Portfolio" title="Projects">
          Live products and client work. The first two are my own — open them
          and try them.
        </SectionHeading>
        <ul className="card-grid projects-grid">
          {(profile.projects || []).map((project) => (
            <li key={project.title} className="card project-card">
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="project-thumb"
                aria-label={`Open ${project.title} (opens in a new tab)`}
              >
                <img
                  src={project.image}
                  alt={`${project.title} preview`}
                  width="1200"
                  height="800"
                  loading="lazy"
                />
              </a>
              <div className="project-body">
                <h3 className="project-title">{project.title}</h3>
                {project.description ? <p>{project.description}</p> : null}
                {project.tech?.length ? (
                  <ul className="chip-row" aria-label="Technologies used">
                    {project.tech.map((tech) => (
                      <li key={tech} className="chip">{tech}</li>
                    ))}
                  </ul>
                ) : null}
                <div className="project-links">
                  {project.url ? (
                    <a href={project.url} target="_blank" rel="noreferrer">
                      Live site <Icon name="bx bx-external" />
                    </a>
                  ) : null}
                  {project.github ? (
                    <a href={project.github} target="_blank" rel="noreferrer">
                      GitHub <Icon name="bx bx-external" />
                    </a>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const YOUTUBE_CHANNELS = [
  { name: "Roz 1 Minute", handle: "@Roz1MinuteDaily", url: "https://www.youtube.com/@Roz1MinuteDaily", banner: "/images/youtube/roz-1-minute.jpg", description: "Daily 1-minute Hindi current-affairs Shorts with clean animated explainers." },
  { name: "Paisa 1 Minute", handle: "@Paisa1Minute", url: "https://www.youtube.com/@Paisa1Minute", banner: "/images/youtube/paisa-1-minute.jpg", description: "Daily money-basics Shorts in Hindi — saving, safety and simple finance, education only." },
  { name: "Current Affairs 1 Minute Daily", handle: "@CurrentAffairs1MinuteDaily", url: "https://www.youtube.com/@CurrentAffairs1MinuteDaily", banner: "/images/youtube/current-affairs-1-minute-daily.jpg", description: "Daily 1-minute animated summaries of the day's big current-affairs topics." },
  { name: "Science 8 Minute", handle: "@Science8Minute", url: "https://www.youtube.com/@Science8Minute", banner: "/images/youtube/science-8-minute.jpg", description: "Hindi science and space explainers for students, with small animation clips." },
];

function YouTubeChannels() {
  return (
    <section className="section" id="youtube">
      <div className="container">
        <SectionHeading eyebrow="YouTube" title="YouTube Channels">
          I also run four Hindi YouTube channels — daily Shorts and science
          explainers, made with an AI-assisted animation pipeline.
        </SectionHeading>
        <ul className="card-grid projects-grid">
          {YOUTUBE_CHANNELS.map((channel) => (
            <li key={channel.handle} className="card project-card">
              <a
                href={channel.url}
                target="_blank"
                rel="noreferrer"
                className="project-thumb youtube-thumb"
                aria-label={`Open ${channel.name} on YouTube (opens in a new tab)`}
              >
                <img
                  src={channel.banner}
                  alt={`${channel.name} YouTube channel banner`}
                  width="960"
                  height="540"
                  loading="lazy"
                />
              </a>
              <div className="project-body">
                <h3 className="project-title">{channel.name}</h3>
                <p>{channel.description}</p>
                <ul className="chip-row" aria-label="Channel handle">
                  <li className="chip">{channel.handle}</li>
                </ul>
                <div className="project-links">
                  <a href={channel.url} target="_blank" rel="noreferrer">
                    Watch on YouTube <Icon name="bx bx-external" />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Timeline({ items, labelledBy }) {
  return (
    <ol className="timeline" aria-labelledby={labelledBy}>
      {items.map((item) => (
        <li key={`${item.title}-${item.timeline}`} className="timeline-item">
          <span className="timeline-dot" aria-hidden="true" />
          <p className="timeline-date">{item.timeline}</p>
          <h4>{item.title}</h4>
          <ul className="bullet-list">
            {toBullets(item.description).map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function Experience({ profile, onDownload }) {
  const experiences = [...(profile.experiences || [])].sort(
    (a, b) => b.sortOrder - a.sortOrder
  );
  return (
    <section className="section" id="experience">
      <div className="container">
        <div className="section-heading-row">
          <SectionHeading eyebrow="Resume" title="Experience" />
          <button type="button" className="btn btn-primary" onClick={onDownload}>
            <Icon name="bx bx-download" /> Download Resume
          </button>
        </div>
        <Timeline items={experiences} />
        <h3 className="sub-heading" id="education-title">Education</h3>
        <Timeline items={profile.educations || []} labelledBy="education-title" />
      </div>
    </section>
  );
}

function Skills({ profile }) {
  const LOGO_ALIASES = { react: "reactjs", express: "express.js" };
  const logoFor = (name) => {
    // These logos are white-on-transparent, so they would be invisible
    // on the light chip circle — show the text chip only.
    if (["socket.io", "express", "github"].includes(name.toLowerCase())) return null;
    const wanted = LOGO_ALIASES[name.toLowerCase()] || name.toLowerCase();
    return (profile.technologies || []).find(
      (tech) => tech.title.toLowerCase() === wanted
    )?.image;
  };

  return (
    <section className="section section-alt" id="skills">
      <div className="container">
        <SectionHeading eyebrow="Skills" title="Skills and technologies" />
        <div className="card-grid skills-grid">
          {(profile.skillGroups || []).map((group) => (
            <div key={group.title} className="card skill-card">
              <h3>{group.title}</h3>
              <ul className="chip-row">
                {group.skills.map((skill) => {
                  const logo = logoFor(skill);
                  return (
                    <li key={skill} className="chip chip-skill">
                      {logo ? (
                        <span className="chip-logo">
                          <img src={logo} alt="" width="18" height="18" loading="lazy" />
                        </span>
                      ) : null}
                      {skill}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <h3 className="sub-heading">Languages</h3>
        <ul className="chip-row languages-row">
          {(profile.languages || []).map((language) => (
            <li key={language.title} className="chip chip-language">
              {language.title} <span>· {language.subtext}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Contact({ profile }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const emailContact = (profile.contacts || []).find((c) => c.title === "Email");
  const email = emailContact?.value;

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const onSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Please write a message of at least 10 characters.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !email) return;

    const subject = encodeURIComponent(`Portfolio contact from ${form.name.trim()}`);
    const body = encodeURIComponent(
      `${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`
    );
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  };

  return (
    <section className="section" id="contact">
      <div className="container">
        <SectionHeading eyebrow="Contact" title="Get in touch">
          Have a role or a project in mind? Send a message — it opens in your
          email app, ready to send.
        </SectionHeading>
        <div className="contact-grid">
          <div className="card contact-details">
            <h3>Contact details</h3>
            <ul className="contact-list">
              {(profile.contacts || []).map((contact) => (
                <li key={contact.title}>
                  <span className="contact-icon">
                    <Icon name={contact.icon} />
                  </span>
                  <span>
                    <small>{contact.title}</small>
                    {contact.link ? (
                      <a href={contact.link}>{contact.value}</a>
                    ) : (
                      <span>{contact.value}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <SocialLinks socials={profile.socials} />
          </div>

          <form className="card contact-form" onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="contact-name">Your name</label>
              <input
                id="contact-name"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={update("name")}
                placeholder="Your name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
              />
              {errors.name ? (
                <p className="field-error" id="contact-name-error" role="alert">{errors.name}</p>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="contact-email">Your email</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={update("email")}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
              />
              {errors.email ? (
                <p className="field-error" id="contact-email-error" role="alert">{errors.email}</p>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                rows="5"
                value={form.message}
                onChange={update("message")}
                placeholder="Hi Sohrab, I saw your portfolio..."
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
              />
              {errors.message ? (
                <p className="field-error" id="contact-message-error" role="alert">{errors.message}</p>
              ) : null}
            </div>
            <button type="submit" className="btn btn-primary btn-large">
              <Icon name="bx bx-send" /> Send message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

function Footer({ profile }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p>© {new Date().getFullYear()} {profile.name}. Built with React.</p>
        <SocialLinks socials={profile.socials} />
      </div>
    </footer>
  );
}

function NotFound() {
  return (
    <main className="section not-found">
      <div className="container">
        <p className="eyebrow">404</p>
        <h1>Page Not Found</h1>
        <p>Sorry, this page does not exist.</p>
        <p>
          <Link className="btn btn-primary btn-large" to="/about">
            Go to About
          </Link>
        </p>
      </div>
    </main>
  );
}

function SinglePage() {
  const { profile } = useContext(DataContext);
  const [theme, toggleTheme] = useTheme();
  const location = useLocation();
  const [downloading, setDownloading] = useState(false);

  // Deep links (/about, /resume, /portfolio) and #section hashes scroll to
  // the matching section once the profile data has loaded.
  useEffect(() => {
    if (!profile) return;
    const section =
      SECTION_FOR_PATH[location.pathname.replace(/\/+$/, "") || "/"] ||
      (location.hash ? location.hash.slice(1) : null);
    if (section) {
      const timer = window.setTimeout(() => scrollToSection(section), 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [profile, location.pathname, location.hash]);

  if (!profile) {
    return (
      <main className="loading" aria-busy="true">
        <p>Loading portfolio…</p>
      </main>
    );
  }

  const onDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadResume(profile);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <a className="skip-link" href="#about">Skip to content</a>
      <Header
        profile={profile}
        theme={theme}
        onToggleTheme={toggleTheme}
        onDownload={onDownload}
      />
      <main>
        <Hero profile={profile} onDownload={onDownload} />
        <About profile={profile} />
        <Projects profile={profile} />
        <YouTubeChannels />
        <Experience profile={profile} onDownload={onDownload} />
        <Skills profile={profile} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
    </>
  );
}

function App() {
  return (
    <DataContextProvider>
      <Routes>
        <Route path="/" element={<SinglePage />} />
        <Route path="/about" element={<SinglePage />} />
        <Route path="/resume" element={<SinglePage />} />
        <Route path="/portfolio" element={<SinglePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </DataContextProvider>
  );
}

export default App;
