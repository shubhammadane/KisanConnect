import { AlertTriangle, ArrowRight, Database, Layers, Rocket, Server, Users, Sparkles } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';

export default function AboutPage() {
  const { t } = useLang();
  const team = [
    { name: 'Mayuri Dadarao Wakude', id: 'BT26F05F056' },
    { name: 'Alina Mohammad Arshad Shaikh', id: 'BT26F05F008' },
    { name: 'Shreya Santosh Wagh', id: 'BT26F05F068' },
    { name: 'Ishwari Uday Jadhav', id: 'BT26F05F007' },
  ];
  const arch = [
    { icon: Layers, title: t('about.arch1'), text: 'React.js · TypeScript · Tailwind CSS' },
    { icon: Server, title: t('about.arch2'), text: t('about.arch2d') },
    { icon: Database, title: t('about.arch3'), text: t('about.arch3d') },
  ];
  return (
    <div>
      <section className="bg-gradient-to-br from-brand-fresh to-white">
        <div className="container-kc py-14">
          <h1 className="font-display text-4xl font-bold text-brand-700">{t('about.title')}</h1>
          <p className="mt-4 max-w-3xl text-lg text-ink/75">{t('about.lead')}</p>
        </div>
      </section>
      <section className="container-kc grid gap-6 py-12 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-bold text-brand-700"><AlertTriangle className="h-5 w-5 text-accent" />{t('about.problemTitle')}</h2>
          <ul className="mt-4 space-y-2 text-ink/80">{[1, 2, 3, 4, 5].map((i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{t(`about.problem${i}`)}</li>)}</ul>
        </div>
        <div className="space-y-4">
          <div className="card border-red-100 p-6"><p className="text-sm font-semibold text-red-600">{t('about.beforeTitle')}</p><p className="mt-2 font-medium">{t('about.beforeChain')}</p></div>
          <div className="card border-brand-200 bg-brand-fresh p-6"><p className="text-sm font-semibold text-brand-700">{t('about.afterTitle')}</p><p className="mt-2 text-lg font-bold text-brand-700">{t('about.afterChain')}</p></div>
          <div className="card p-6"><h3 className="font-bold text-brand-700">{t('about.solutionTitle')}</h3><p className="mt-2 text-ink/75">{t('about.solutionText')}</p></div>
        </div>
      </section>
      <section className="bg-white py-12">
        <div className="container-kc">
          <h2 className="section-title">{t('about.archTitle')}</h2>
          <p className="mt-2 max-w-3xl text-ink/70">{t('about.archText')}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {arch.map((a, i) => (
              <div key={a.title} className="card relative p-5">
                <a.icon className="h-7 w-7 text-brand" /><p className="mt-3 font-semibold">{a.title}</p><p className="text-sm text-ink/65">{a.text}</p>
                {i < arch.length - 1 && <ArrowRight className="absolute -right-5 top-1/2 hidden h-6 w-6 -translate-y-1/2 text-accent md:block" />}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="container-kc grid gap-6 py-12 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-bold text-brand-700"><Rocket className="h-5 w-5 text-accent" />{t('about.roadmapTitle')}</h2>
          <ol className="mt-4 space-y-4 border-l-2 border-brand-100 pl-5">
            {[t('about.phase1'), t('about.phase2'), t('about.future')].map((p, i) => <li key={i} className="relative"><span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-brand ring-4 ring-brand-100" />{p}</li>)}
          </ol>
        </div>
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-bold text-brand-700"><Users className="h-5 w-5 text-accent" />{t('about.teamTitle')}</h2>
          <p className="mt-2 text-sm text-ink/70">{t('about.teamText')}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">{team.map((m) => <li key={m.id} className="rounded-xl bg-brand-50 p-3"><p className="font-semibold">{m.name}</p><p className="font-mono text-xs text-ink/55">{m.id}</p></li>)}</ul>
          <p className="mt-4 flex items-center gap-2 text-sm italic text-accent-dark"><Sparkles className="h-4 w-4" />{t('about.motto')}</p>
        </div>
      </section>
    </div>
  );
}
