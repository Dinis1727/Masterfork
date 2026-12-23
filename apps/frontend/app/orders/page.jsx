"use client";
import React, { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { OrdersAPI } from '../../lib/api';
import { findItem, formatPrice } from '../../lib/products';

const schema = z.object({
  name: z.string().min(2, 'Nome obrigatório'),
  business: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || value.length >= 2, 'O nome do estabelecimento deve ter pelo menos 2 caracteres'),
  email: z.string().email('Indique um email válido'),
  message: z.string().max(2000).optional(),
});

function CartPrefill({ setCartDetails }) {
  const searchParams = useSearchParams();
  React.useEffect(() => {
    const cartItemsParam = searchParams?.get('items');

    let parsedItems = [];

    if (cartItemsParam) {
      try {
        const raw = JSON.parse(cartItemsParam);
        if (Array.isArray(raw)) {
          parsedItems = raw
            .map((item) => {
              if (!item) return null;
              const qty = Math.floor(Number(item.qty)) || 0;
              // O nome e o preço vêm sempre do catálogo, nunca do endereço da página
              const product = findItem(String(item.id));
              if (!product || qty <= 0) return null;
              return {
                id: product.id,
                name: product.detail ? `${product.name}, ${product.detail}` : product.name,
                qty,
                price: product.price,
                image: product.image,
                lineTotal: Math.round(product.price * qty * 100) / 100,
              };
            })
            .filter(Boolean);
        }
      } catch (error) {
        parsedItems = [];
      }
    }

    const total = parsedItems.reduce((acc, item) => acc + item.lineTotal, 0);

    if (setCartDetails) {
      setCartDetails({
        items: parsedItems,
        total,
      });
    }
  }, [searchParams, setCartDetails]);
  return null;
}

export default function OrdersPage() {
  const router = useRouter();
  const [success, setSuccess] = React.useState(false);
  const [cartDetails, setCartDetails] = React.useState({
    items: [],
    total: 0,
  });
  const [countdown, setCountdown] = React.useState(null);
  const [lastSubmission, setLastSubmission] = React.useState(null);
  const successMessageRef = React.useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      business: '',
      email: '',
      message: '',
    },
  });

  const onSubmit = async (data) => {
    setSuccess(false);
    setCountdown(null);
    setLastSubmission(null);
    try {
      const name = typeof data.name === 'string' ? data.name.trim() : '';
      const email = typeof data.email === 'string' ? data.email.trim() : '';
      const business = typeof data.business === 'string' && data.business.trim().length > 0 ? data.business.trim() : undefined;
      const message = typeof data.message === 'string' && data.message.trim().length > 0 ? data.message.trim() : '';

      const payload = { name, email };
      if (business) payload.business = business;
      if (message) payload.message = message;
      if (Array.isArray(cartDetails.items) && cartDetails.items.length > 0) payload.items = cartDetails.items;
      if (cartDetails.total > 0) payload.total = cartDetails.total;

      const res = await OrdersAPI.create(payload);
      const ok =
        res &&
        res.status >= 200 &&
        res.status < 300 &&
        ((res.data && typeof res.data.message === 'string') || (res.data && res.data.success === true));
      if (!ok) throw new Error('Resposta inválida do servidor');

      setSuccess(true);
      setCountdown(5);
      setLastSubmission({
        name,
        business: business || '',
        email,
        message,
        items: cartDetails.items,
        total: cartDetails.total,
      });
      reset({
        name,
        business: business || '',
        email,
        message,
      });
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Falha ao enviar encomenda:', error);
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        router.push(`/login?next=${encodeURIComponent('/orders')}`);
        return;
      }
      // eslint-disable-next-line no-alert
      alert('Ocorreu um erro. Tente novamente.');
    }
  };

  React.useEffect(() => {
    if (countdown === null) return undefined;
    if (countdown === 0) {
      router.push('/');
      return undefined;
    }
    const timeout = setTimeout(() => {
      setCountdown((prev) => {
        if (prev === null) return prev;
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);
    return () => clearTimeout(timeout);
  }, [countdown, router]);

  const countdownLabel = React.useMemo(() => {
    if (countdown === null) return '';
    const safe = Math.max(0, Math.min(5, countdown));
    if (safe === 0) return '';
    return ` A redirecionar em ${safe}s`;
  }, [countdown]);

  React.useEffect(() => {
    if (!success) return;
    if (typeof window === 'undefined') return;
    if (window.innerWidth >= 768) return;
    const el = successMessageRef.current;
    if (!el || typeof el.scrollIntoView !== 'function') return;
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, [success]);

  return (
    <div className="page space-y-10">
      <header
        className="space-y-3"
      >
        <h1 className="page-title">Finalizar encomenda</h1>
        <p className="lead">
          Indique os dados para a fatura. Confirmamos se há stock, enviamos a fatura e combinamos a entrega ou a recolha em Ovar.
        </p>
      </header>

      <Suspense fallback={null}>
        <CartPrefill setCartDetails={setCartDetails} />
      </Suspense>

      {success && (
        <div
          ref={successMessageRef}
          className="notice-ok"
        >
          Encomenda confirmada. Vai receber um email com os próximos passos.
          {countdownLabel}
        </div>
      )}

      {success && lastSubmission && (
        <div
          className="panel space-y-4"
        >
          <h3 className="text-3xl">Dados enviados</h3>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="font-semibold">Nome</dt>
              <dd className="text-base text-tinta-suave">{lastSubmission.name || '—'}</dd>
            </div>
            <div>
              <dt className="font-semibold">Estabelecimento</dt>
              <dd className="text-base text-tinta-suave">{lastSubmission.business || '—'}</dd>
            </div>
            <div>
              <dt className="font-semibold">Email</dt>
              <dd className="break-words text-base text-tinta-suave">{lastSubmission.email || '—'}</dd>
            </div>
            <div>
              <dt className="font-semibold">Observações</dt>
              <dd className="whitespace-pre-wrap text-base text-tinta-suave">
                {lastSubmission.message || '—'}
              </dd>
            </div>
          </dl>
          {Array.isArray(lastSubmission.items) && lastSubmission.items.length > 0 ? (
            <div>
              <h4 className="text-2xl">Resumo enviado</h4>
              <ul className="mt-2 space-y-2 text-base text-tinta-suave">
                {lastSubmission.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4">
                    <span>
                      {item.name} × {item.qty}
                    </span>
                    <span>{formatPrice(item.lineTotal || 0)}</span>
                  </li>
                ))}
              </ul>
              {Number.isFinite(lastSubmission.total) ? (
                <div className="mt-3 flex justify-between border-t border-cinza-linha pt-2 text-base font-semibold text-tinta-suave">
                  <span>Total</span>
                  <span>{formatPrice(lastSubmission.total)}</span>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <form
          className="space-y-6"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="name" className="field-label">
                Nome
              </label>
              <input
                id="name"
                {...register('name')}
                type="text"
                aria-invalid={!!errors.name}
                className="field"
              />
              {errors.name && <span className="field-error">{errors.name.message}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="business" className="field-label">
                Nome do estabelecimento (opcional)
              </label>
              <input
                id="business"
                {...register('business')}
                type="text"
                aria-invalid={!!errors.business}
                className="field"
              />
              {errors.business && <span className="field-error">{errors.business.message}</span>}
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label htmlFor="email" className="field-label">
                Email de faturação
              </label>
              <input
                id="email"
                {...register('email')}
                type="email"
                aria-invalid={!!errors.email}
                className="field"
              />
              {errors.email && <span className="field-error">{errors.email.message}</span>}
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label htmlFor="message" className="field-label">
                Observações (opcional)
              </label>
              <textarea
                id="message"
                {...register('message')}
                rows={6}
                className="field"
              />
              {errors.message && <span className="field-error">{errors.message.message}</span>}
              <p className="text-base text-tinta-suave">
                Pode acrescentar indicações de entrega ou outra informação relevante. Limite de 2000 caracteres.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'A enviar...' : 'Confirmar encomenda'}
            </button>
            {cartDetails.total > 0 && (
              <span className="font-semibold">
                Total estimado {formatPrice(cartDetails.total)}
              </span>
            )}
          </div>
        </form>

        <aside
          className="panel flex h-fit flex-col gap-6"
        >
          <div className="space-y-3">
            <h2 className="text-3xl">Resumo da encomenda</h2>
            <p className="text-base text-tinta-suave">
              Os detalhes do carrinho são enviados juntamente com o formulário para acelerar a faturação.
            </p>
          </div>

          {cartDetails.items.length === 0 ? (
            <div>
              O carrinho está vazio. Volte à loja e adicione produtos antes de finalizar a encomenda.
            </div>
          ) : (
            <ul className="space-y-4">
              {cartDetails.items.map((item) => (
                <li key={item.id} className="flex gap-4">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded bg-white" aria-hidden="true" />
                  )}
                  <div className="flex flex-1 flex-col gap-1 text-base text-tinta-suave">
                    <strong>{item.name}</strong>
                    <span className="text-base text-tinta-suave">Qtd: {item.qty}</span>
                    <span className="text-base font-semibold">{formatPrice(item.lineTotal)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t-2 border-tinta pt-4">
            <div className="flex items-center justify-between">
              <span>Total</span>
              <strong className="text-2xl">{formatPrice(cartDetails.total)}</strong>
            </div>
          </div>

        </aside>
      </div>
    </div>
  );
}
