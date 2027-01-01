import fs from 'node:fs';
const f = 'src/data/defaultContent.json';
const j = JSON.parse(fs.readFileSync(f, 'utf8'));
const b = {
  'gvmc-transparency-dashboard': 'Public municipal budget transparency, ward-level financial visibility and project accountability.',
  'local-domains': 'A digital ecosystem for local businesses, technology services and AI-powered business assistance.',
  'bharat-heritage': 'A heritage tourism platform connecting Indian cultural destinations, trip planning and local experiences.',
  'skills-map': 'An AI-powered academic and career companion with adaptive assessments, competency mapping and personalized learning roadmaps.',
  'nuro-ai': 'A student learning and personal growth platform combining education, competitive exam preparation, career discovery and AI assistance.',
  'local-marts': 'A local commerce concept connecting nearby shops with customers through online product discovery and ordering.',
  'ecotriage': 'An offline-first emergency hazard mapping concept for municipal disaster-response coordination.',
};
for (const p of j.projects) p.resumeBlurb = b[p.slug];
fs.writeFileSync(f, JSON.stringify(j, null, 2));
console.log('ok');
