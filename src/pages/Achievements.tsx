import { useState } from 'react';
import { Award, Image as ImageIcon } from 'lucide-react';
import { useContent } from '../lib/content';
import { useSEO } from '../lib/seo';
import { Reveal, SplitHeading } from '../components/motion';
import Lightbox from '../components/Lightbox';

export default function Achievements() {
  const { content } = useContent();
  useSEO('Achievements', 'Achievements and recognitions of Santosh, including the Smart India Hackathon internal round.');
  const items = content.achievements.filter((a) => a.published);
  const withImg = items.filter((a) => a.image);
  const [lb, setLb] = useState<number | null>(null);

  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow mb-4">Achievements</p>
      <SplitHeading as="h1" text="Recognition along the way." className="h-display max-w-5xl" gradientFrom={2} />

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {items.map((a, i) => (
          <Reveal key={i} delay={(i % 2) * 0.1}>
            <article className="glass border-glow group flex h-full flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1">
              {a.image ? (
                <button onClick={() => setLb(withImg.indexOf(a))} className="overflow-hidden" aria-label={`Open certificate for ${a.title}`}>
                  <img src={a.image} alt={`Certificate: ${a.title}`} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105" />
                </button>
              ) : (
                <div className="grid aspect-[16/7] place-items-center bg-gradient-to-br from-electric/15 via-violet/10 to-transparent text-mute">
                  <div className="text-center">
                    <Award size={40} className="mx-auto mb-2 text-teal transition duration-500 group-hover:scale-110 group-hover:rotate-6" />
                    <p className="flex items-center justify-center gap-1.5 text-xs"><ImageIcon size={13} /> Certificate image can be added in Admin</p>
                  </div>
                </div>
              )}
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <p className="text-sm font-medium text-teal">{a.date}</p>
                <h2 className="mt-2 font-display text-2xl font-bold">{a.title}</h2>
                <p className="mt-1 text-sm text-mute">{a.issuer}</p>
                <p className="mt-4 text-lg leading-relaxed text-mute">{a.description}</p>
              </div>
            </article>
          </Reveal>
        ))}
        <Reveal>
          <div className="grid h-full min-h-[220px] place-items-center rounded-3xl border border-dashed hairline p-8 text-center text-mute">
            <p>More achievements will appear here when certificates and details are added in the admin panel.</p>
          </div>
        </Reveal>
      </div>
      <Lightbox shots={withImg.map((a) => ({ src: a.image, caption: a.title }))} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
    </div>
  );
}
