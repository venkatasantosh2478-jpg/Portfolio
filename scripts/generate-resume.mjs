// Generates the ATS-friendly one-page resume (PDF) and an editable Markdown source from the same content
// file the website uses (src/data/defaultContent.json). Edit the JSON (or the admin panel), then run: npm run resume
import PDFDocument from 'pdfkit';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/defaultContent.json'), 'utf8'));
const { profile: P, about: A, resume: R } = c;
const projects = c.projects.filter((p) => p.published);
const skills = c.skills.flatMap((s) => s.items.map((i) => i.name));
const exp = c.experience.filter((e) => e.published);
const ach = c.achievements.filter((a) => a.published);
const linkText = (p) => (p.liveUrl ? p.liveUrl.replace(/^https?:\/\//, '') : p.status === 'coming-soon' ? 'Live link pending' : 'Concept — link pending');

/* ---------- Markdown (editable source) ---------- */
const md = [
  `# ${P.name.toUpperCase()}`,
  `**${P.headline}**`,
  ``,
  `Email: ${P.email} | LinkedIn: ${P.linkedin} | GitHub: ${P.github}`,
  ``,
  `## Professional Summary`,
  R.summary,
  ``,
  `## Education`,
  `**Bachelor of Technology (B.Tech), ${A.branch}** — ${A.institution}`,
  `Current year: ${A.year}. ${R.educationNote}`,
  ``,
  `## Technical Skills`,
  skills.join(', '),
  ``,
  `## Projects`,
  ...projects.map((p) => `- **${p.title}** — ${p.resumeBlurb || p.description} (${p.liveUrl || linkText(p)})`),
  ``,
  `## Experience`,
  ...exp.map((e) => `**${e.role}** — ${e.dates}\n${e.description}`),
  ``,
  `## Achievements`,
  ...ach.map((a) => `- **${a.title}:** ${a.description}`),
  ``,
  `## Links`,
  `- LinkedIn: ${P.linkedin}`,
  `- GitHub: ${P.github}`,
  ``,
].join('\n');
fs.mkdirSync(path.join(ROOT, 'resume'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'resume/resume-source.md'), md);

/* ---------- PDF ---------- */
const doc = new PDFDocument({ size: 'A4', margins: { top: 34, bottom: 30, left: 44, right: 44 }, info: { Title: `${P.name} — Resume`, Author: P.name, Subject: P.headline, Keywords: 'Computer Science and Engineering, Python, Java' }, lang: 'en-US', pdfVersion: '1.7' });
const outFile = path.join(ROOT, 'public/Santosh_Resume.pdf');
doc.pipe(fs.createWriteStream(outFile));

const W = doc.page.width - 88;
const BLUE = '#1d4ed8', INK = '#111111', GREY = '#444444';
const H = (t) => {
  doc.moveDown(0.55);
  doc.font('Helvetica-Bold').fontSize(10).fillColor(INK).text(t.toUpperCase(), { characterSpacing: 0.8 });
  const y = doc.y + 1;
  doc.moveTo(44, y).lineTo(44 + W, y).lineWidth(0.6).strokeColor('#999999').stroke();
  doc.moveDown(0.3);
};
const body = (t, o = {}) => doc.font('Helvetica').fontSize(9.5).fillColor(GREY).text(t, { width: W, lineGap: 1.8, ...o });

doc.font('Helvetica-Bold').fontSize(22).fillColor(INK).text(P.name.toUpperCase(), { characterSpacing: 1 });
doc.font('Helvetica').fontSize(10.5).fillColor(GREY).text(P.headline);
doc.moveDown(0.25);
doc.fontSize(9).fillColor(BLUE);
doc.text(P.email, { link: `mailto:${P.email}`, underline: true, continued: true });
doc.fillColor(GREY).text('  |  ', { link: null, underline: false, continued: true });
doc.fillColor(BLUE).text('LinkedIn', { link: P.linkedin, underline: true, continued: true });
doc.fillColor(GREY).text('  |  ', { link: null, underline: false, continued: true });
doc.fillColor(BLUE).text('GitHub', { link: P.github, underline: true, continued: false });
doc.fontSize(8).fillColor(GREY).text(`${P.linkedin}   ${P.github}`, { width: W });

H('Professional Summary');
body(R.summary);

H('Education');
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(INK).text(`Bachelor of Technology (B.Tech) — ${A.branch}`);
body(A.institution);
body(`Current year: ${A.year}  |  ${R.educationNote}`);

H('Technical Skills');
body(skills.join(', '));

H('Projects');
for (const p of projects) {
  doc.font('Helvetica-Bold').fontSize(9.5).fillColor(INK).text(`${p.title}`, { continued: true, width: W });
  doc.font('Helvetica').fillColor(GREY).text(`  —  ${p.resumeBlurb || p.description}`, { continued: true });
  if (p.liveUrl) doc.fillColor(BLUE).text(`  ${linkText(p)}`, { link: p.liveUrl, underline: true });
  else doc.fillColor(GREY).text(`  (${linkText(p)})`, { underline: false });
  doc.moveDown(0.3);
}

H('Experience');
for (const e of exp) {
  doc.font('Helvetica-Bold').fontSize(9.5).fillColor(INK).text(`${e.role}`, { continued: true });
  doc.font('Helvetica').fillColor(GREY).text(`   |   ${e.dates}`);
  body(e.description);
}

H('Achievements');
for (const a of ach) {
  doc.font('Helvetica-Bold').fontSize(9).fillColor(INK).text(`${a.title}: `, { continued: true });
  doc.font('Helvetica').fillColor(GREY).text(a.description);
}

H('Links');
doc.font('Helvetica').fontSize(9.5).fillColor(BLUE).text(`LinkedIn: ${P.linkedin}`, { link: P.linkedin, underline: true });
doc.text(`GitHub: ${P.github}`, { link: P.github, underline: true });

const pages = doc.bufferedPageRange?.().count;
doc.end();
doc.on('end', () => console.log('PDF written', outFile, pages ?? ''));
