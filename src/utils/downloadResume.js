// Generates the resume PDF as real, selectable text with jsPDF (lazy-loaded
// on click so it stays out of the initial bundle).
//
// This replaces the old html2canvas screenshot PDF, which produced blurry,
// non-selectable text, a mostly-blank second page and a skills list that
// missed React/Angular. The text version is ATS-friendly, has clickable
// links, fits two well-filled A4 pages and is only a few tens of KB.

const NAVY = [15, 23, 42];
const BLUE = [29, 78, 216];
const BODY = [51, 65, 85];
const MUTED = [100, 116, 139];
const RULE = [203, 213, 225];

const PAGE = { width: 595.28, height: 841.89, margin: 48 };
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2;
const BOTTOM = PAGE.height - 52;

function splitSentences(text) {
  return (text || "")
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function contactValue(profile, title) {
  return profile.contacts?.find((contact) => contact.title === title)?.value;
}

function socialLink(profile, label) {
  return profile.socials?.find((social) => social.label === label)?.link;
}

export function createResumePdf(profile, JsPdf) {
  const pdf = new JsPdf({
    unit: "pt",
    format: "a4",
    orientation: "portrait",
    compress: true,
  });
  pdf.setProperties({
    title: `${profile.name} — ${profile.title} Resume`,
    author: profile.name,
    subject: "Resume",
    keywords: "Technical Lead, Full Stack Developer, React, Angular, Node.js",
  });

  let y = PAGE.margin;

  const ensureSpace = (needed) => {
    if (y + needed > BOTTOM) {
      pdf.addPage();
      y = PAGE.margin;
    }
  };

  const setText = (size, style, colour) => {
    pdf.setFont("helvetica", style);
    pdf.setFontSize(size);
    pdf.setTextColor(...colour);
  };

  // Wrapped paragraph; returns nothing, advances y.
  const paragraph = (text, { size = 11, style = "normal", colour = BODY, leading = 16.5, indent = 0 } = {}) => {
    setText(size, style, colour);
    const lines = pdf.splitTextToSize(text, CONTENT_WIDTH - indent);
    for (const line of lines) {
      ensureSpace(leading);
      pdf.text(line, PAGE.margin + indent, y);
      y += leading;
    }
  };

  const bullet = (text) => {
    setText(11, "normal", BODY);
    const lines = pdf.splitTextToSize(text, CONTENT_WIDTH - 16);
    lines.forEach((line, index) => {
      ensureSpace(16.5);
      if (index === 0) {
        setText(11, "bold", BLUE);
        pdf.text("•", PAGE.margin + 2, y);
        setText(11, "normal", BODY);
      }
      pdf.text(line, PAGE.margin + 16, y);
      y += 16.5;
    });
  };

  const sectionHeading = (title) => {
    // Keep the heading with at least the first entry below it.
    ensureSpace(84);
    y += 10;
    setText(12, "bold", NAVY);
    pdf.text(title.toUpperCase(), PAGE.margin, y);
    y += 7;
    pdf.setDrawColor(...BLUE);
    pdf.setLineWidth(2);
    pdf.line(PAGE.margin, y, PAGE.margin + 34, y);
    pdf.setDrawColor(...RULE);
    pdf.setLineWidth(0.75);
    pdf.line(PAGE.margin + 38, y, PAGE.margin + CONTENT_WIDTH, y);
    y += 18;
  };

  // Entry title on the left, timeline right-aligned on the same line.
  const entryHeading = (title, timeline) => {
    ensureSpace(30);
    setText(11.5, "bold", NAVY);
    const titleLines = pdf.splitTextToSize(title, CONTENT_WIDTH - 150);
    pdf.text(titleLines[0], PAGE.margin, y);
    if (timeline) {
      setText(10, "bold", BLUE);
      pdf.text(timeline, PAGE.margin + CONTENT_WIDTH, y, { align: "right" });
    }
    y += 15;
    for (const extra of titleLines.slice(1)) {
      ensureSpace(15);
      setText(11.5, "bold", NAVY);
      pdf.text(extra, PAGE.margin, y);
      y += 15;
    }
  };

  // ---- Header -------------------------------------------------------------
  setText(26, "bold", NAVY);
  pdf.text(profile.name, PAGE.margin, y + 6);
  y += 30;
  setText(13.5, "bold", BLUE);
  pdf.text(`${profile.title} & Full Stack Developer`, PAGE.margin, y);
  y += 20;

  // Contact line with clickable links (no birthday — this is a resume).
  const contactItems = [
    { label: contactValue(profile, "Location") },
    { label: contactValue(profile, "Phone"), url: "tel:+919173740370" },
    {
      label: contactValue(profile, "Email"),
      url: `mailto:${contactValue(profile, "Email")}`,
    },
    { label: "ansarishohrab.github.io", url: "https://ansarishohrab.github.io/" },
    { label: "GitHub", url: socialLink(profile, "GitHub") },
    { label: "LinkedIn", url: socialLink(profile, "LinkedIn") },
  ].filter((item) => item.label);

  setText(10, "normal", MUTED);
  let x = PAGE.margin;
  contactItems.forEach((item, index) => {
    const separator = index === 0 ? "" : "  |  ";
    const text = `${separator}${item.label}`;
    const width = pdf.getTextWidth(text);
    if (x + width > PAGE.margin + CONTENT_WIDTH) {
      x = PAGE.margin;
      y += 15;
    }
    if (item.url) {
      pdf.setTextColor(...BLUE);
      pdf.textWithLink(text, x, y, { url: item.url });
      pdf.setTextColor(...MUTED);
    } else {
      pdf.text(text, x, y);
    }
    x += width;
  });
  y += 12;
  pdf.setDrawColor(...RULE);
  pdf.setLineWidth(0.75);
  pdf.line(PAGE.margin, y, PAGE.margin + CONTENT_WIDTH, y);
  y += 8;

  // ---- Summary ------------------------------------------------------------
  sectionHeading("Summary");
  paragraph((profile.presentations || []).join(" "));

  // ---- Experience ---------------------------------------------------------
  sectionHeading("Professional Experience");
  const experiences = [...(profile.experiences || [])].sort(
    (a, b) => b.sortOrder - a.sortOrder,
  );
  experiences.forEach((experience, index) => {
    if (index > 0) y += 8;
    entryHeading(experience.title, experience.timeline);
    splitSentences(experience.description).forEach(bullet);
  });

  // ---- Projects -----------------------------------------------------------
  sectionHeading("Key Projects");
  (profile.projects || []).forEach((project, index) => {
    if (index > 0) y += 8;
    ensureSpace(42);
    setText(11.5, "bold", NAVY);
    pdf.text(project.title, PAGE.margin, y);
    y += 15;
    if (project.description) paragraph(project.description);
    const links = [
      project.url && { label: project.url.replace(/^https?:\/\//, ""), url: project.url },
      project.github && { label: "GitHub repository", url: project.github },
    ].filter(Boolean);
    if (links.length) {
      ensureSpace(15);
      setText(10, "normal", BLUE);
      let linkX = PAGE.margin;
      links.forEach((link, linkIndex) => {
        const text = linkIndex === 0 ? link.label : `  |  ${link.label}`;
        pdf.textWithLink(text, linkX, y, { url: link.url });
        linkX += pdf.getTextWidth(text);
      });
      y += 15;
    }
    if (project.tech?.length) {
      paragraph(project.tech.join(" · "), { size: 10, colour: MUTED, leading: 14 });
    }
  });

  // ---- Skills -------------------------------------------------------------
  sectionHeading("Technical Skills");
  (profile.skillGroups || []).forEach((group) => {
    ensureSpace(15);
    setText(11, "bold", NAVY);
    const label = `${group.title}: `;
    pdf.text(label, PAGE.margin, y);
    const labelWidth = pdf.getTextWidth(label);
    setText(11, "normal", BODY);
    const lines = pdf.splitTextToSize(
      group.skills.join(", "),
      CONTENT_WIDTH - labelWidth,
    );
    lines.forEach((line, lineIndex) => {
      if (lineIndex > 0) {
        ensureSpace(15);
        y += 15;
        pdf.text(line, PAGE.margin + labelWidth, y);
      } else {
        pdf.text(line, PAGE.margin + labelWidth, y);
      }
    });
    y += 16;
  });

  // ---- Education ----------------------------------------------------------
  sectionHeading("Education");
  (profile.educations || []).forEach((education, index) => {
    if (index > 0) y += 8;
    entryHeading(education.title.replace(/\.$/, ""), education.timeline);
    if (education.description) paragraph(education.description);
  });

  // ---- Languages ----------------------------------------------------------
  sectionHeading("Languages");
  paragraph(
    (profile.languages || [])
      .map((language) => `${language.title} (${language.subtext})`)
      .join("  ·  "),
  );

  // Page numbers.
  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    setText(9, "normal", MUTED);
    pdf.text(
      `${profile.name} — page ${page} of ${pageCount}`,
      PAGE.width / 2,
      PAGE.height - 30,
      { align: "center" },
    );
  }

  return pdf;
}

export async function downloadResume(profile) {
  if (!profile) return;
  const { jsPDF } = await import("jspdf");
  const pdf = createResumePdf(profile, jsPDF);
  pdf.save(`${profile.name?.replace(/\s+/g, "_") || "resume"}.pdf`);
}
