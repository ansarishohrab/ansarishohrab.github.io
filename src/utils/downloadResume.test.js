import { createResumePdf } from "./downloadResume";

// Minimal jsPDF stand-in that records every text/link call, so the test can
// assert the resume is real selectable text with clickable links and no
// birthday/copyright filler.
class FakePdf {
  constructor() {
    this.texts = [];
    this.links = [];
    this.pages = 1;
    this.internal = { pageSize: { getWidth: () => 595.28, getHeight: () => 841.89 } };
  }
  setProperties() {}
  setFont() {}
  setFontSize() {}
  setTextColor() {}
  setDrawColor() {}
  setLineWidth() {}
  line() {}
  addPage() {
    this.pages += 1;
  }
  setPage() {}
  getNumberOfPages() {
    return this.pages;
  }
  getTextWidth(text) {
    return text.length * 5;
  }
  splitTextToSize(text, width) {
    const maxChars = Math.max(10, Math.floor(width / 5));
    const lines = [];
    let current = "";
    for (const word of String(text).split(" ")) {
      if (`${current} ${word}`.trim().length > maxChars && current) {
        lines.push(current);
        current = word;
      } else {
        current = `${current} ${word}`.trim();
      }
    }
    if (current) lines.push(current);
    return lines;
  }
  text(value) {
    this.texts.push(String(value));
  }
  textWithLink(value, x, y, options) {
    this.texts.push(String(value));
    this.links.push(options.url);
  }
}

const profile = {
  name: "Sohrab Alam Ansari",
  title: "Technical Lead",
  presentations: ["Results-driven Full Stack Developer with 9 years 11 months of experience."],
  contacts: [
    { title: "Location", value: "Ahmedabad, Gujarat, India" },
    { title: "Birthday", value: "December 12, 1995" },
    { title: "Phone", value: "+91 917 374 0370" },
    { title: "Email", value: "ansari.shohrab80@gmail.com" },
  ],
  socials: [
    { label: "GitHub", link: "https://github.com/ansarishohrab" },
    { label: "LinkedIn", link: "https://www.linkedin.com/in/sohrab-alam-ansari/" },
  ],
  experiences: [
    {
      title: "Technical Lead at Example",
      timeline: "April 2025 - Present",
      description: "Led development. Mentored engineers.",
      sortOrder: 1,
    },
  ],
  projects: [
    {
      title: "Roomchart",
      description: "Hotel management.",
      url: "https://example.com",
      github: "https://github.com/ansarishohrab/hotel-management",
      tech: ["React", "Express"],
    },
  ],
  skillGroups: [
    { title: "Frontend", skills: ["Angular", "React", "TypeScript"] },
    { title: "Backend", skills: ["Node.js", "Express"] },
  ],
  educations: [
    { title: "Bachelor of Computer Engineering.", description: "CGPA 8.2.", timeline: "2013 - 2017" },
  ],
  languages: [{ title: "English", subtext: "Fluent" }],
};

test("resume PDF is text with links, complete skills and no birthday", () => {
  const pdf = createResumePdf(profile, FakePdf);
  const allText = pdf.texts.join(" ");
  expect(allText).toContain("Sohrab Alam Ansari");
  expect(allText).toContain("Angular, React, TypeScript");
  expect(allText).toContain("Led development.");
  expect(allText).not.toContain("December 12, 1995");
  expect(allText).not.toContain("©");
  expect(pdf.links).toEqual(
    expect.arrayContaining([
      "mailto:ansari.shohrab80@gmail.com",
      "https://ansarishohrab.github.io/",
      "https://github.com/ansarishohrab",
      "https://example.com",
    ]),
  );
});
