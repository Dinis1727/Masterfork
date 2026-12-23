"use client";

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthAPI } from '../../lib/api';
import { useAuth } from '../../components/AuthProvider';

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Indique o seu email.' })
    .email('Email inválido.'),
  password: z
    .string({ required_error: 'Indique a palavra-passe.' })
    .min(6, 'A palavra-passe deve ter pelo menos 6 caracteres.'),
  remember: z.coerce.boolean().optional().default(true),
});

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useAuth();
  const redirectPath = useMemo(() => {
    const nextParam = searchParams?.get('next');
    if (!nextParam || typeof nextParam !== 'string') return '/';
    if (!nextParam.startsWith('/')) return '/';
    try {
      const url = new URL(nextParam, 'https://masterfork.local');
      return `${url.pathname}${url.search}${url.hash}`;
    } catch {
      return '/';
    }
  }, [searchParams]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      remember: true,
    },
  });

  const onSubmit = async (values) => {
    setErrorMessage('');
    try {
      const response = await AuthAPI.login({
        email: values.email,
        password: values.password,
      });
      const { token, user } = response.data || {};
      if (!token) throw new Error('Token não recebido.');

      setSession({ token, user, persist: values.remember });
      setIsAuthenticated(true);

      setTimeout(() => {
        router.push(redirectPath);
      }, 800);
    } catch (error) {
      const message =
        error?.response?.data?.error ||
        (error?.response?.status === 401
          ? 'Credenciais inválidas. Verifique o email e a palavra-passe.'
          : 'Não foi possível iniciar sessão. Tente novamente.');
      setErrorMessage(message);
    }
  };

  return (
    <div className="mx-auto w-full max-w-xl space-y-7 px-5 py-14 md:py-20">
      <header className="space-y-3">
        <h1 className="section-title">Entrar na conta</h1>
        <p className="text-base text-tinta-suave">
          Veja as suas encomendas e atualize os seus dados.
        </p>
      </header>

      {isAuthenticated && (
        <div className="notice-ok" role="status">
          Sessão iniciada. A redirecionar...
        </div>
      )}

      {errorMessage && (
        <div className="notice-error" role="alert">
          {errorMessage}
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="field-label">Email</label>
          <input
            id="email"
            type="email"
            placeholder="nome@exemplo.pt"
            {...register('email')}
            aria-invalid={!!errors.email}
            className="field"
          />
          {errors.email && <span className="field-error">{errors.email.message}</span>}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="field-label">Palavra-passe</label>
          <input
            id="password"
            type="password"
            placeholder="********"
            {...register('password')}
            aria-invalid={!!errors.password}
            className="field"
          />
          {errors.password && <span className="field-error">{errors.password.message}</span>}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3 text-base text-tinta-suave">
            <input type="checkbox" {...register('remember')} className="h-5 w-5 rounded border-cinza-linha bg-white" />
            Manter sessão iniciada
          </label>

          <Link href="/contacts" className="text-link">
            Recuperar palavra-passe
          </Link>
        </div>

        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'A entrar...' : 'Entrar'}
        </button>
      </form>

      <p className="text-base text-tinta-suave">
        Ainda não tem conta?{' '}
        <Link href="/register" className="text-link">
          Criar conta
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="page text-tinta-suave">
          A carregar…
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
