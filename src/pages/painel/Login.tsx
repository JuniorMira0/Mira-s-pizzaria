import { useEffect, useRef, useState } from 'react';
import { useLogin } from './api';
import { Alert, Note } from './parts';

interface GoogleId {
  initialize: (options: {
    client_id: string;
    nonce: string;
    callback: (response: { credential: string }) => void;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: { theme: string; size: string; text: string; locale: string },
  ) => void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const loadGoogle = () =>
  new Promise<GoogleId>((resolve, reject) => {
    if (window.google) {
      resolve(window.google.accounts.id);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () =>
      window.google
        ? resolve(window.google.accounts.id)
        : reject(new Error('Google indisponível'));
    script.onerror = () => {
      script.remove();
      reject(new Error('Google indisponível'));
    };
    document.head.append(script);
  });

const Login = () => {
  const { start, finish } = useLogin();
  const button = useRef<HTMLDivElement>(null);
  const finishRef = useRef(finish);
  finishRef.current = finish;
  const [problem, setProblem] = useState<'denied' | 'google' | null>(null);
  const { data, isError, refetch } = start;

  useEffect(() => {
    if (!data) return;
    let active = true;
    loadGoogle()
      .then((google) => {
        if (!active || !button.current) return;
        google.initialize({
          client_id: data.clientId,
          nonce: data.nonce,
          callback: ({ credential }) => {
            setProblem(null);
            finishRef.current(credential).catch(() => {
              setProblem('denied');
              refetch();
            });
          },
        });
        button.current.replaceChildren();
        google.renderButton(button.current, {
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          locale: 'pt-BR',
        });
      })
      .catch(() => active && setProblem('google'));
    return () => {
      active = false;
    };
  }, [data, refetch]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-dark px-4">
      <div className="w-full max-w-sm space-y-6 rounded-3xl bg-white p-8">
        <p className="font-huglove text-5xl">
          Mira<span className="text-brand-red">'</span>s
        </p>
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">Área restrita</h1>
          <Note>Entre com uma conta Google autorizada.</Note>
        </div>
        {/* O botão do Google muda de altura ao carregar */}
        <div ref={button} className="min-h-11" />
        {problem === 'denied' && (
          <Alert>
            Não foi possível entrar. Confira se escolheu a conta certa e tente
            de novo.
          </Alert>
        )}
        {(problem === 'google' || isError) && (
          <Alert>O login está indisponível agora. Recarregue a página.</Alert>
        )}
      </div>
    </div>
  );
};

export default Login;
