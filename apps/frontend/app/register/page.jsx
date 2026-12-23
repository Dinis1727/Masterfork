"use client";

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthAPI } from '../../lib/api';
import { useAuth } from '../../components/AuthProvider';

const normalisePhone = (value) => (typeof value === 'string' ? value.replace(/[^\d+]/g, '') : '');
const isValidPhone = (value) => {
  const digits = normalisePhone(value).replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
};

const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Indique o seu nome.' })
      .trim()
      .min(2, 'O nome deve ter pelo menos 2 caracteres.'),
    email: z
      .string({ required_error: 'Indique o seu email.' })
      .email('Introduza um email válido.'),
    phone: z
      .string({ required_error: 'Indique o número de telemóvel.' })
      .trim()
      .refine((value) => isValidPhone(value), 'Introduza um número de telemóvel válido.'),
    password: z
      .string({ required_error: 'Escolha uma palavra-passe.' })
      .min(6, 'A palavra-passe deve ter pelo menos 6 caracteres.'),
    confirmPassword: z
      .string({ required_error: 'Confirme a palavra-passe.' })
      .min(6, 'Confirmação inválida.'),
    remember: z.coerce.boolean().optional().default(true),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As palavras-passe não coincidem.',
  });

function RegisterContent() {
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
  const [isRegistered, setIsRegistered] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      remember: true,
    },
  });

  const onSubmit = async (values) => {
    setErrorMessage('');
    try {
      const response = await AuthAPI.register({
        name: values.name,
        email: values.email,
        phone: normalisePhone(values.phone),
        password: values.password,
      });

      const { token, user } = response.data || {};
      if (!token) throw new Error('Token não recebido.');

      setSession({ token, user, persist: values.remember });
      setIsRegistered(true);

      setTimeout(() => {
        router.push(redirectPath);
      }, 800);
    } catch (error) {
      const message =
        error?.response?.data?.error ||
        (error?.response?.status === 409
          ? 'Este email já está registado.'
          : 'Não foi possível criar a conta. Tente novamente.');
      setErrorMessage(message);
    }
  };

  return (
    <div className="mx-auto w-full max-w-xl space-y-7 px-5 py-14 md:py-20">
      <header className="space-y-3">
        <h1 className="section-title">Criar conta</h1>
        <p className="text-base text-tinta-suave">
          Com uma conta pode seguir as suas encomendas e guardar os seus dados.
        </p>
      </header>

      {isRegistered && (
        <div className="notice-ok" role="status">
          Conta criada. A redirecionar...
        </div>
      )}

      {errorMessage && (
        <div className="notice-error" role="alert">
          {errorMessage}
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="flex flex-col gap-2">
          <label htmlFor="name" className="field-label">Nome</label>
          <input
            id="name"
            type="text"
            placeholder="Nome completo"
            {...register('name')}
            aria-invalid={!!errors.name}
            className="field"
          />
          {errors.name && <span className="field-error">{errors.name.message}</span>}
        </div>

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
          <label htmlFor="phone" className="field-label">Telemóvel</label>
          <input
            id="phone"
            type="tel"
            placeholder="912 345 678"
            {...register('phone')}
            aria-invalid={!!errors.phone}
            className="field"
          />
          {errors.phone && <span className="field-error">{errors.phone.message}</span>}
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

        <div className="flex flex-col gap-2">
          <label htmlFor="confirmPassword" className="field-label">Confirmar palavra-passe</label>
          <input
            id="confirmPassword"
            type="password"
            placeholder="********"
            {...register('confirmPassword')}
            aria-invalid={!!errors.confirmPassword}
            className="field"
          />
          {errors.confirmPassword && <span className="field-error">{errors.confirmPassword.message}</span>}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3 text-base text-tinta-suave">
            <input type="checkbox" {...register('remember')} className="h-5 w-5 rounded border-cinza-linha bg-white" />
            Manter sessão iniciada
          </label>
          <Link href="/login" className="text-link">
            Já tenho conta
          </Link>
        </div>

        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'A criar conta...' : 'Criar conta'}
        </button>
      </form>

      <p className="text-base text-tinta-suave">
        Ao criar conta concorda com as nossas políticas de privacidade.{' '}
        <Link href="/contacts" className="text-link">Fale connosco</Link> para suporte.
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="page text-tinta-suave">
          A carregar…
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
