import { useState, type FormEvent } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import BrandLogo from '@/components/BrandLogo';

type Props = {
  mode: 'signin' | 'signup';
  onDone: () => void;
};

export default function AuthForm({ mode, onDone }: Props) {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading'>('idle');
  const [error, setError] = useState('');

  const isSignUp = mode === 'signup';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('loading');
    setError('');

    const { error: authError } = isSignUp
      ? await signUp(email.trim(), password)
      : await signIn(email.trim(), password);

    if (authError) {
      setError(authError);
      setStatus('idle');
      return;
    }
    onDone();
  }

  const inputClass =
    'w-full rounded-xl border border-purple-500/30 bg-purple-950/20 px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-white/10';

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-purple-500/20 bg-neutral-950 p-8 md:p-12">
      <BrandLogo />
      <button
        type="button"
        onClick={onDone}
        className="inline-flex items-center gap-2 text-sm text-neutral-400 transition hover:text-purple-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para o site
      </button>
      <h1 className="mt-8 text-3xl font-semibold tracking-tight text-white">
        {isSignUp ? 'Criar conta' : 'Entrar'}
      </h1>
      <p className="mt-3 text-neutral-400">
        {isSignUp
          ? 'Crie uma conta para acompanhar seus pedidos de conversa e manter tudo sobre o próximo passo da sua empresa em um só lugar.'
          : 'Acesse seus agendamentos e continue seu projeto.'}
      </p>
      <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-2">
          <label htmlFor="auth-email" className="text-sm font-medium text-neutral-200">
            E-mail
          </label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="voce@empresa.com"
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="auth-password" className="text-sm font-medium text-neutral-200">
            Senha
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Mínimo de 6 caracteres"
            className={inputClass}
          />
        </div>
        {error && (
          <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>
        )}
        <button
          type="submit"
          disabled={status === 'loading'}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-purple-500 px-8 py-4 text-sm font-medium text-white transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'loading' && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSignUp ? 'Criar minha conta' : 'Entrar'}
        </button>
        <p className="text-center text-xs text-neutral-500">
          Ao continuar, você concorda com uma conversa leve, objetiva e sem compromisso.
        </p>
      </form>
    </div>
  );
}
