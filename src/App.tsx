import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Menu,
  MessageCircle,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import AuthForm from '@/components/AuthForm';
import Dashboard from '@/components/Dashboard';
import BrandLogo from '@/components/BrandLogo';

const WHATSAPP_NUMBER = '554789141306';

type FormStatus = 'idle' | 'sending' | 'sent' | 'error';
type View = 'site' | 'auth' | 'dashboard';

const projects = [
  {
    title: 'Vitrine editorial',
    description: 'Uma vitrine digital editorial para apresentar projetos autorais com clareza.',
  },
  {
    title: 'Catálogo inteligente',
    description: 'Catálogo inteligente que transforma produtos técnicos em oportunidades.',
  },
  {
    title: 'Nova forma de morar',
    description: 'Uma jornada acolhedora para conectar pessoas a um novo jeito de morar.',
  },
];

function App() {
  const { session, user, loading } = useAuth();
  const [view, setView] = useState<View>('site');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [menuOpen, setMenuOpen] = useState(false);
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (session && view === 'auth') setView('dashboard');
    if (!session && view === 'dashboard') setView('site');
  }, [session, view]);

  useEffect(() => {
    if (status !== 'error') return;
    const t = setTimeout(() => setStatus('idle'), 6000);
    return () => clearTimeout(t);
  }, [status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    const { error } = await supabase.from('conversation_requests').insert({
      name: name.trim(),
      email: user?.email ?? '',
      whatsapp: whatsapp.trim() || null,
      company: company.trim() || null,
      message: message.trim(),
    });

    if (error) {
      setErrorMessage('Não foi possível enviar agora. Tente novamente em instantes.');
      setStatus('error');
      return;
    }

    const text = [
      'Olá! Quero pedir uma conversa.',
      `Nome: ${name.trim()}`,
      `E-mail: ${user?.email ?? ''}`,
      whatsapp.trim() ? `WhatsApp: ${whatsapp.trim()}` : null,
      company.trim() ? `Empresa: ${company.trim()}` : null,
      '',
      `Sobre o negócio: ${message.trim()}`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

    setStatus('sent');
  }

  function resetForm() {
    setName('');
    setWhatsapp('');
    setCompany('');
    setMessage('');
    setStatus('idle');
  }

  function openAuth(mode: 'signin' | 'signup') {
    setAuthMode(mode);
    setMenuOpen(false);
    setView('auth');
  }

  const inputClass =
    'w-full rounded-xl border border-purple-500/20 bg-neutral-950 px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-white/10';

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 text-neutral-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (view === 'auth' && !session) {
    return (
      <div className="min-h-screen bg-neutral-950 px-6 py-10 font-sans antialiased md:py-20">
        <div className="mx-auto mb-8 max-w-md"><BrandLogo /></div>
        <AuthForm mode={authMode} onDone={() => setView('dashboard')} />
      </div>
    );
  }

  if (view === 'dashboard' && session) {
    return (
      <div className="min-h-screen bg-neutral-950 px-6 py-10 font-sans antialiased md:py-16">
        <div className="mx-auto mb-10 max-w-4xl"><BrandLogo compact /></div>
        <Dashboard onBack={() => setView('site')} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 font-sans text-white antialiased">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-purple-500/20 bg-neutral-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#" aria-label="Codtech" className="transition hover:opacity-90">
            <BrandLogo compact />
          </a>
          <nav className="hidden items-center gap-8 text-sm text-neutral-400 md:flex">
            <a href="#processo" className="transition hover:text-purple-200">
              Processo
            </a>
            <a href="#projetos" className="transition hover:text-purple-200">
              Projetos
            </a>
            <a href="#conversa" className="transition hover:text-purple-200">
              Conversa
            </a>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <button
                type="button"
                onClick={() => setView('dashboard')}
                className="inline-flex items-center gap-2 rounded-full bg-purple-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-purple-400"
              >
                Meus pedidos
                <ArrowUpRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuth('signin')}
                  className="rounded-full px-4 py-2.5 text-sm font-medium text-neutral-300 transition hover:text-purple-200"
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => openAuth('signup')}
                  className="inline-flex items-center gap-2 rounded-full bg-purple-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-purple-400"
                >
                  Criar conta
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
          <button
            type="button"
            aria-label="Abrir menu"
            className="rounded-lg p-2 text-neutral-300 transition hover:bg-purple-500/10 md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen && (
          <nav className="border-t border-purple-500/20 px-6 pb-6 pt-2 md:hidden">
            <div className="flex flex-col gap-1 text-sm text-neutral-300">
              <a href="#processo" className="rounded-lg px-3 py-2.5 hover:bg-purple-500/10" onClick={() => setMenuOpen(false)}>
                Processo
              </a>
              <a href="#projetos" className="rounded-lg px-3 py-2.5 hover:bg-purple-500/10" onClick={() => setMenuOpen(false)}>
                Projetos
              </a>
              <a href="#conversa" className="rounded-lg px-3 py-2.5 hover:bg-purple-500/10" onClick={() => setMenuOpen(false)}>
                Conversa
              </a>
              <a
                href="#conversa"
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-purple-500 px-5 py-3 font-medium text-white"
                onClick={() => setMenuOpen(false)}
              >
                Pedir conversa
                <ArrowUpRight className="h-4 w-4" />
              </a>
              {!user && (
                <div className="mt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => openAuth('signin')}
                    className="flex-1 rounded-full border border-purple-500/30 px-5 py-3 font-medium text-white"
                  >
                    Entrar
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuth('signup')}
                    className="flex-1 rounded-full bg-purple-500 px-5 py-3 font-medium text-white"
                  >
                    Criar conta
                  </button>
                </div>
              )}
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setView('dashboard');
                  }}
                  className="mt-2 rounded-full bg-purple-500 px-5 py-3 font-medium text-white"
                >
                  Meus pedidos
                </button>
              )}
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 md:pb-28 md:pt-24">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-500/20 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-neutral-400">
            <MessageCircle className="h-3.5 w-3.5" />
            Entendemos seu negócio
          </p>
          <div className="grid items-start gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">
                Sites que impulsionam{' '}
                <span className="text-purple-300">o seu negócio</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-400">
                Criamos sites que traduzem a força da sua marca, conectam com as
                pessoas certas e fazem seu negócio avançar.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#conversa"
                  className="inline-flex items-center gap-2 rounded-full bg-purple-500 px-6 py-3 text-sm font-medium text-white transition hover:bg-purple-400"
                >
                  Começar uma conversa
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#projetos"
                  className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 px-6 py-3 text-sm font-medium text-neutral-300 transition hover:border-purple-400"
                >
                  Ver projetos
                </a>
              </div>
            </div>
            <figure className="overflow-hidden rounded-3xl border border-purple-500/20">
              <img
                src="https://images.pexels.com/photos/285814/pexels-photo-285814.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                alt="Espaço de trabalho com telas mostrando um site em design"
                className="h-72 w-full object-cover md:h-96"
                loading="lazy"
              />
            </figure>
          </div>
        </section>

        {/* Process */}
        <section id="processo" className="border-y border-purple-500/20 bg-purple-950/20 py-20 md:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Projetos pensados para crescer
              </h2>
              <p className="mt-4 text-lg text-neutral-400">
                Um processo simples, próximo e com espaço para boas ideias. Você
                acompanha cada etapa sem falar difícil.
              </p>
            </div>
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Entendemos seu negócio',
                  description:
                    'Uma conversa direta para descobrir suas metas, seu público e o que torna sua marca única.',
                },
                {
                  step: '02',
                  title: 'Estratégia que se enxerga',
                  description:
                    'Transformamos estratégia em uma presença visual que guia, informa e gera confiança.',
                },
                {
                  step: '03',
                  title: 'Entrega pronta para crescer',
                  description:
                    'Construímos, revisamos juntos e entregamos seu novo espaço digital pronto para crescer.',
                },
              ].map((item) => (
                <article
                  key={item.step}
                  className="group rounded-3xl border border-purple-500/20 bg-neutral-950 p-8 transition hover:-translate-y-1 hover:border-purple-400/70"
                >
                  <span className="text-xs font-semibold tracking-widest text-purple-300/70">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-xl font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                    {item.description}
                  </p>
                  <ArrowUpRight className="mt-6 h-5 w-5 text-neutral-700 transition group-hover:text-purple-200" />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Projects */}
        <section id="projetos" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-md text-3xl font-semibold tracking-tight md:text-4xl">
              Empresas que já deram{' '}
              <span className="text-purple-300">o próximo passo</span>
            </h2>
            <p className="max-w-sm text-neutral-400">
              Construímos o lugar onde sua marca encontra o mundo. Estratégia,
              design e tecnologia para transformar presença em oportunidade.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.title}
                className="group flex flex-col justify-between rounded-3xl border border-purple-500/20 bg-purple-950/20 p-8 transition hover:-translate-y-1 hover:border-purple-400/70"
              >
                <p className="text-sm leading-relaxed text-neutral-300">
                  {project.description}
                </p>
                <div className="mt-10 flex items-center justify-between">
                  <h3 className="text-lg font-medium">{project.title}</h3>
                  <ArrowUpRight className="h-5 w-5 text-purple-300/70 transition group-hover:text-purple-200" />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Conversation form */}
        <section id="conversa" className="border-t border-purple-500/20 bg-purple-950/20 py-20 md:py-28">
          <div className="mx-auto max-w-3xl px-6">
            <div className="rounded-3xl border border-purple-500/20 bg-neutral-950 p-8 md:p-12">
              {status === 'sent' ? (
                <div className="flex flex-col items-center py-10 text-center">
                  <CheckCircle2 className="h-12 w-12 text-purple-400" />
                  <h2 className="mt-6 text-2xl font-semibold tracking-tight">
                    Pedido de conversa enviado
                  </h2>
                  <p className="mt-3 max-w-md text-neutral-400">
                    Recebemos o seu pedido e abrimos o WhatsApp com a mensagem
                    pronta — só apertar enviar. Você também acompanha tudo aqui
                    no seu painel.
                  </p>
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setView('dashboard')}
                      className="inline-flex items-center gap-2 rounded-full bg-purple-500 px-6 py-3 text-sm font-medium text-white transition hover:bg-purple-400"
                    >
                      Ver seus pedidos
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 px-6 py-3 text-sm font-medium text-neutral-300 transition hover:border-purple-400"
                    >
                      Enviar outro pedido
                    </button>
                  </div>
                </div>
              ) : !user ? (
                <div className="flex flex-col items-center py-10 text-center">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-purple-500 text-white">
                    <MessageCircle className="h-6 w-6" />
                  </span>
                  <h2 className="mt-6 text-2xl font-semibold tracking-tight md:text-3xl">
                    Crie sua conta para pedir uma conversa
                  </h2>
                  <p className="mt-3 max-w-md text-neutral-400">
                    Para enviar um pedido de conversa, você precisa entrar ou
                    criar uma conta — assim você acompanha tudo sobre o próximo
                    passo da sua empresa em um só lugar.
                  </p>
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => openAuth('signup')}
                      className="inline-flex items-center gap-2 rounded-full bg-purple-500 px-6 py-3 text-sm font-medium text-white transition hover:bg-purple-400"
                    >
                      Criar conta
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuth('signin')}
                      className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 px-6 py-3 text-sm font-medium text-neutral-300 transition hover:border-purple-400"
                    >
                      Já tenho conta
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-purple-500 text-white">
                      <MessageCircle className="h-5 w-5" />
                    </span>
                    <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                      Peça uma conversa
                    </h2>
                  </div>
                  <p className="mt-4 text-neutral-400">
                    Conte um pouco sobre o seu negócio. Ao enviar, abrimos o
                    WhatsApp com a mensagem pronta — a primeira conversa é por
                    nossa conta.
                  </p>
                  <form className="mt-8 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit}>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="name" className="text-sm font-medium text-neutral-200">
                        Nome *
                      </label>
                      <input
                        id="name"
                        type="text"
                        required
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Como podemos te chamar?"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="email" className="text-sm font-medium text-neutral-200">
                        E-mail
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={user?.email ?? ''}
                        disabled
                        className={`${inputClass} cursor-not-allowed opacity-70`}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="whatsapp" className="text-sm font-medium text-neutral-200">
                        WhatsApp
                      </label>
                      <input
                        id="whatsapp"
                        type="tel"
                        value={whatsapp}
                        onChange={(event) => setWhatsapp(event.target.value)}
                        placeholder="(00) 00000-0000"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="company" className="text-sm font-medium text-neutral-200">
                        Empresa
                      </label>
                      <input
                        id="company"
                        type="text"
                        value={company}
                        onChange={(event) => setCompany(event.target.value)}
                        placeholder="Nome do seu negócio"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <label htmlFor="message" className="text-sm font-medium text-neutral-200">
                        Sobre o seu negócio *
                      </label>
                      <textarea
                        id="message"
                        required
                        rows={5}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Conte o que você faz, o que espera do site e o que mais achar importante."
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                    {status === 'error' && (
                      <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400 md:col-span-2">
                        {errorMessage}
                      </p>
                    )}
                    <div className="flex flex-col gap-4 md:col-span-2">
                      <button
                        type="submit"
                        disabled={status === 'sending'}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-purple-500 px-8 py-4 text-sm font-medium text-white transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {status === 'sending' ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Enviando...
                          </>
                        ) : (
                          <>
                            Pedir minha conversa
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                      <p className="text-center text-xs text-purple-300">
                        Ao continuar, você concorda com uma conversa leve,
                        objetiva e sem compromisso.
                      </p>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-purple-500/20 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-purple-300 md:flex-row">
          <span className="font-semibold text-white">Codtech</span>
          <span>Sites que impulsionam o seu negócio</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
