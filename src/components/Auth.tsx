import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/Logo';
import { loginWithEmail, signInWithGoogle } from '@/lib/firebase';

function mensagemDeErro(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/invalid-email':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'E-mail ou senha incorretos.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';
    case 'auth/operation-not-allowed':
      return 'Esta forma de login não está ativada no Firebase.';
    case 'auth/network-request-failed':
      return 'Sem conexão. Verifique a internet e tente de novo.';
    default:
      return 'Não foi possível entrar. Tente de novo.';
  }
}

export function Auth() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  // Quem troca de tela é o App, ao receber a sessão do Firebase.
  const entrar = async (login: () => Promise<unknown>) => {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      await login();
    } catch (err) {
      setError(mensagemDeErro(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-6 font-sans text-center relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 blur-[120px] rounded-full animate-pulse pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center w-full max-w-xs animate-in fade-in zoom-in duration-700">
        <Logo className="h-32 w-32 mb-8" showText={false} />

        <h1 className="text-6xl font-black tracking-tighter italic mb-10">
          V<span className="text-primary font-bold">STRING</span>
        </h1>

        <form
          className="flex flex-col gap-4 w-full text-left"
          onSubmit={(e) => {
            e.preventDefault();
            entrar(() => loginWithEmail(email.trim(), password));
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" autoComplete="username" required className="h-11" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input id="password" type="password" autoComplete="current-password" required className="h-11" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

          <Button type="submit" disabled={loading} className="h-12 font-bold bg-primary text-primary-foreground">
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>
          <Button type="button" variant="outline" disabled={loading} className="h-12" onClick={() => entrar(signInWithGoogle)}>
            Entrar com Google
          </Button>
        </form>
      </div>
    </div>
  );
}
