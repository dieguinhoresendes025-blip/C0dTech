import { useEffect, useState } from 'react';
import { CalendarDays, Loader2, LogOut, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import BrandLogo from '@/components/BrandLogo';

type ConversationRequest = {
  id: string;
  name: string;
  email: string;
  whatsapp: string | null;
  company: string | null;
  message: string;
  status: string;
  created_at: string;
};

export default function Dashboard({ onBack }: { onBack: () => void }) {
  const { user, signOut } = useAuth();
  const [requests, setRequests] = useState<ConversationRequest[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data, error: fetchError } = await supabase
        .from('conversation_requests')
        .select('id, name, email, whatsapp, company, message, status, created_at')
        .order('created_at', { ascending: false });

      if (cancelled) return;
      if (fetchError) {
        setError('Não foi possível carregar seus pedidos agora. Tente novamente em instantes.');
        setRequests([]);
        return;
      }
      setRequests(data ?? []);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-4xl">
      <BrandLogo compact />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-neutral-400">Bem-vindo de volta</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
            Seus pedidos de conversa
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full border border-purple-500/30 px-5 py-2.5 text-sm text-neutral-300 transition hover:border-purple-400 hover:text-white"
          >
            Voltar ao site
          </button>
          <button
            type="button"
            onClick={() => signOut()}
            className="inline-flex items-center gap-2 rounded-full bg-purple-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-purple-400"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-8 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>
      )}

      {requests === null ? (
        <div className="mt-16 flex items-center justify-center gap-2 text-neutral-400">
          <Loader2 className="h-5 w-5 animate-spin" />
          Carregando...
        </div>
      ) : requests.length === 0 ? (
        <div className="mt-16 flex flex-col items-center rounded-3xl border border-dashed border-purple-500/20 py-16 text-center">
          <CalendarDays className="h-10 w-10 text-purple-300/70" />
          <p className="mt-4 text-neutral-400">
            Nenhum pedido de conversa ainda. Peça uma conversa pelo site e ela aparecerá aqui.
          </p>
        </div>
      ) : (
        <div className="mt-10 flex flex-col gap-4">
          {requests.map((request) => (
            <article
              key={request.id}
              className="rounded-3xl border border-purple-500/20 bg-neutral-950 p-6 md:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-medium text-white">{request.name}</h2>
                <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 px-3 py-1 text-xs text-neutral-300">
                  <MessageCircle className="h-3.5 w-3.5" />
                  {new Date(request.created_at).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
              {request.company && (
                <p className="mt-1 text-sm text-neutral-400">{request.company}</p>
              )}
              <p className="mt-4 text-sm leading-relaxed text-neutral-300">{request.message}</p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-neutral-400">
                <span>{request.email}</span>
                {request.whatsapp && <span>{request.whatsapp}</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
