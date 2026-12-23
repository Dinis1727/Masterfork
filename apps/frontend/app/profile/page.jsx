"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { OrdersAPI, AuthAPI } from '../../lib/api';
import { useAuth } from '../../components/AuthProvider';

const normalisePhone = (value) => (typeof value === 'string' ? value.replace(/[^\d+]/g, '') : '');
const isValidPhone = (value) => {
  const digits = normalisePhone(value).replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
};

const parseCurrency = (value) => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return null;

  const normalized = value.replace(/[^\d,.-]/g, '');
  if (!normalized) return null;

  const lastComma = normalized.lastIndexOf(',');
  const lastDot = normalized.lastIndexOf('.');
  const hasComma = lastComma !== -1;
  const hasDot = lastDot !== -1;

  let cleaned = normalized;

  if (hasComma && hasDot) {
    if (lastComma > lastDot) {
      cleaned = normalized.replace(/\./g, '').replace(',', '.');
    } else {
      cleaned = normalized.replace(/,/g, '');
    }
  } else if (hasComma) {
    cleaned = normalized.replace(/\./g, '').replace(',', '.');
  } else if (hasDot) {
    const decimalDigits = normalized.length - lastDot - 1;
    if (decimalDigits === 3 && lastDot > 0) {
      cleaned = normalized.replace(/\./g, '');
    } else {
      cleaned = normalized.replace(/,/g, '');
    }
  }

  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
};

const normaliseItems = (rawItems) => {
  if (!Array.isArray(rawItems)) return [];
  return rawItems
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const name = item.name || item.title || '';
      if (!name) return null;
      const qty = Number(item.qty ?? item.quantity ?? 1) || 1;
      const price = parseCurrency(item.price ?? item.unitPrice);
      const lineTotal =
        parseCurrency(item.lineTotal ?? item.total) ?? (Number.isFinite(price) ? price * qty : null);
      return {
        id: item.id || item.sku || `${name}-${qty}`,
        name,
        qty,
        price,
        lineTotal,
        image: item.image || item.thumbnail || '',
      };
    })
    .filter(Boolean);
};

const parseSummaryText = (summary) => {
  if (typeof summary !== 'string') return { items: [], total: null, note: '' };
  const lines = summary
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const items = [];
  let total = null;
  const noteLines = [];

  lines.forEach((line) => {
    const totalMatch = line.match(/total\s*:\s*€?\s*([\d,.]+)/i);
    if (totalMatch) {
      const parsed = parseCurrency(totalMatch[1]);
      if (parsed !== null) total = parsed;
      return;
    }
    const itemMatch = line.match(/(.+?)\s+x\s*(\d+)\s*=\s*€?\s*([\d,.]+)/i);
    if (itemMatch) {
      const [, name, qtyStr, lineTotalStr] = itemMatch;
      const qty = Number.parseInt(qtyStr, 10) || 1;
      const lineTotal = parseCurrency(lineTotalStr);
      items.push({
        id: `${name}-${qty}`,
        name: name.trim(),
        qty,
        price: lineTotal !== null ? lineTotal / qty : null,
        lineTotal,
      });
      return;
    }
    noteLines.push(line);
  });

  return {
    items,
    total,
    note: noteLines.join('\n'),
  };
};

const extractOrderDetails = (order) => {
  const directItems =
    order?.items || order?.cartItems || order?.orderItems || order?.payload?.items || null;
  let items = normaliseItems(directItems);
  let total =
    parseCurrency(order?.total) ??
    parseCurrency(order?.cartTotal) ??
    parseCurrency(order?.payload?.total) ??
    null;
  let summaryNote = '';

  if (!items.length) {
    const summary = order?.cartSummary || order?.summary || '';
    const parsed = parseSummaryText(summary);
    items = parsed.items;
    if (total === null) total = parsed.total;
    summaryNote = parsed.note;
  }

  if (!items.length && Array.isArray(order?.payload?.items)) {
    items = normaliseItems(order.payload.items);
  }

  if (total === null && items.length) {
    total = items.reduce((acc, item) => acc + (item.lineTotal ?? 0), 0);
  }

  return {
    items,
    total,
    summaryNote,
  };
};

const formatOrderDate = (value) => {
  if (!value) return { date: '—', time: '' };
  try {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return { date: '—', time: '' };
    const dateFormatter = new Intl.DateTimeFormat('pt-PT', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const timeFormatter = new Intl.DateTimeFormat('pt-PT', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return {
      date: dateFormatter.format(date),
      time: timeFormatter.format(date),
    };
  } catch {
    return { date: '—', time: '' };
  }
};

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, logout, setSession } = useAuth();
  const [orders, setOrders] = useState([]);
  const [ordersError, setOrdersError] = useState('');
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [activeTab, setActiveTab] = useState('orders');
  const [accountForm, setAccountForm] = useState({ name: '', email: '', phone: '', currentPassword: '' });
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountMessage, setAccountMessage] = useState('');
  const [accountError, setAccountError] = useState('');

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login?next=/profile');
    }
  }, [loading, user, router]);

  useEffect(() => {
    let isMounted = true;
    const fetchOrders = async () => {
      if (!user) return;
      setLoadingOrders(true);
      setOrdersError('');
      try {
        const response = await OrdersAPI.list();
        if (!isMounted) return;
        const list = response?.data?.orders || response?.data?.items || [];
        setOrders(Array.isArray(list) ? list : []);
      } catch (error) {
        if (!isMounted) return;
        if (error?.response?.status === 401 || error?.response?.status === 403) {
          logout();
          router.replace('/login?next=/profile');
          return;
        }
        setOrdersError('Não foi possível carregar as encomendas. Tente novamente mais tarde.');
      } finally {
        if (isMounted) setLoadingOrders(false);
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [user, logout, router]);

  const sortedOrders = useMemo(() => {
    const copy = Array.isArray(orders) ? [...orders] : [];
    return copy.sort((a, b) => {
      const dateA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }, [orders]);

  useEffect(() => {
    if (user) {
      setAccountForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        currentPassword: '',
      });
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const emailChanged = Boolean(user) && accountForm.email.trim().toLowerCase() !== user.email;

  const handleAccountChange = (event) => {
    const { name, value } = event.target;
    setAccountForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setAccountMessage('');
    setAccountError('');
  };

  const handleAccountSubmit = async (event) => {
    event.preventDefault();
    setSavingAccount(true);
    setAccountMessage('');
    setAccountError('');
    try {
      const payload = {
        name: accountForm.name.trim(),
        email: accountForm.email.trim(),
      };
      if (!payload.name) {
        setAccountError('O nome é obrigatório.');
        return;
      }
      if (!payload.email) {
        setAccountError('O email é obrigatório.');
        return;
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email)) {
        setAccountError('Introduza um email válido.');
        return;
      }
      const phoneRaw = accountForm.phone.trim();
      if (!phoneRaw) {
        setAccountError('O número de telemóvel é obrigatório.');
        return;
      }
      if (!isValidPhone(phoneRaw)) {
        setAccountError('Introduza um número de telemóvel válido.');
        return;
      }
      payload.phone = normalisePhone(phoneRaw);
      if (emailChanged) {
        if (!accountForm.currentPassword) {
          setAccountError('Para mudar o email, indique a palavra-passe atual.');
          return;
        }
        payload.currentPassword = accountForm.currentPassword;
      }
      const response = await AuthAPI.updateProfile(payload);
      const { user: updatedUser, token } = response.data || {};
      if (!updatedUser) {
        throw new Error('Resposta inválida do servidor.');
      }
      setSession({ user: updatedUser, token });
      setAccountMessage('Dados atualizados com sucesso.');
    } catch (error) {
      if (error?.response?.status === 401 || error?.response?.status === 403 || error?.response?.status === 404) {
        logout();
        router.replace('/login?next=/profile');
        return;
      }
      const message =
        error?.response?.data?.error ||
        error?.message ||
        'Não foi possível atualizar os dados. Tente novamente.';
      setAccountError(message);
    } finally {
      setSavingAccount(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center rounded border border-cinza-linha bg-white p-10 text-base text-tinta-suave">
        A carregar perfil...
      </div>
    );
  }

  const tabButton = (tab, label) => {
    const isActive = activeTab === tab;
    return (
      <button
        type="button"
        key={tab}
        className={`min-h-12 rounded px-5 font-semibold transition-colors ${
          isActive
            ? 'bg-tinta text-white'
            : 'bg-cinza hover:bg-cinza-linha'
        }`}
        role="tab"
        aria-selected={isActive}
        onClick={() => setActiveTab(tab)}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="page space-y-8">
      <header
        className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between"
      >
        <div className="space-y-3">
          <div>
            <h1 className="text-4xl font-semibold sm:text-5xl">Olá, {user.name || user.email}</h1>
            <p className="mt-2 max-w-2xl text-base text-tinta-suave">
              Aqui estão as suas encomendas e os dados da sua conta.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleLogout}
        >
          Terminar sessão
        </button>
      </header>

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
      >
        {tabButton('orders', 'Encomendas')}
        {tabButton('account', 'Dados da conta')}
      </div>

      {activeTab === 'account' ? (
        <section
          className="panel space-y-6"
          role="tabpanel"
        >
          <h2 className="text-3xl">Dados da conta</h2>
          <form className="grid gap-6" onSubmit={handleAccountSubmit}>
            <div className="flex flex-col gap-2">
              <label htmlFor="account-name" className="field-label">
                Nome
              </label>
              <input
                id="account-name"
                name="name"
                type="text"
                value={accountForm.name}
                onChange={handleAccountChange}
                placeholder="O seu nome"
                className="field"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="account-email" className="field-label">
                Email
              </label>
              <input
                id="account-email"
                name="email"
                type="email"
                value={accountForm.email}
                onChange={handleAccountChange}
                placeholder="nome@masterfork.pt"
                className="field"
              />
            </div>

            {emailChanged && (
              <div className="flex flex-col gap-2">
                <label htmlFor="account-password" className="field-label">
                  Palavra-passe atual, para confirmar o novo email
                </label>
                <input
                  id="account-password"
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  value={accountForm.currentPassword}
                  onChange={handleAccountChange}
                  className="field"
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label htmlFor="account-phone" className="field-label">
                Telemóvel
              </label>
              <input
                id="account-phone"
                name="phone"
                type="tel"
                value={accountForm.phone}
                onChange={handleAccountChange}
                placeholder="912 345 678"
                className="field"
              />
            </div>

            {accountMessage && (
              <div className="notice-ok md:col-span-2" role="status">
                {accountMessage}
              </div>
            )}
            {accountError && (
              <div className="notice-error md:col-span-2" role="alert">
                {accountError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 md:col-span-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingAccount}
              >
                {savingAccount ? 'A guardar...' : 'Guardar alterações'}
              </button>
              <Link href="/contacts" className="text-link">
                Necessita de ajuda?
              </Link>
            </div>
          </form>
        </section>
      ) : (
        <section
          className="panel space-y-6"
          role="tabpanel"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-3xl">Histórico de encomendas</h2>
            <Link href="/shop" className="btn btn-secondary">
              Nova encomenda
            </Link>
          </div>
          {loadingOrders ? (
            <p className="text-base text-tinta-suave">A carregar encomendas...</p>
          ) : ordersError ? (
            <p className="notice-error">{ordersError}</p>
          ) : sortedOrders.length === 0 ? (
            <p className="text-base text-tinta-suave">Ainda não existem encomendas associadas à sua conta.</p>
          ) : (
            <ul className="space-y-5">
              {sortedOrders.map((order, index) => {
                const details = extractOrderDetails(order);
                const { date, time } = formatOrderDate(order.createdAt || order.created_at);
                const itemCount = details.items.length;
                return (
                  <li
                    key={order.id || order.orderId || order.createdAt || `order-${index}`}
                    className="rounded border border-cinza-linha bg-white p-6"
                  >
                    <header className="flex flex-col gap-3 border-b border-cinza-linha pb-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-base font-semibold">
                          {date}
                          {time ? <span className="ml-2 text-base text-tinta-suave">{time}</span> : null}
                        </p>
                        <p className="text-base text-tinta-suave">
                          {itemCount > 0 ? `${itemCount} ${itemCount === 1 ? 'produto' : 'produtos'}` : 'Detalhes disponíveis abaixo'}
                        </p>
                      </div>
                      {details.total !== null ? (
                        <span className="rounded border border-cinza-linha px-4 py-1 text-base font-semibold">
                          €{details.total.toFixed(2)}
                        </span>
                      ) : null}
                    </header>

                    {details.items.length > 0 ? (
                      <div className="mt-4 space-y-3">
                        {details.items.map((item) => {
                          const hasImage = typeof item.image === 'string' && item.image.startsWith('/');
                          return (
                            <div key={item.id} className="flex items-center gap-4">
                              <div className="h-16 w-16 overflow-hidden rounded border border-cinza-linha bg-white">
                                {hasImage ? (
                                  <Image
                                    src={item.image}
                                    alt={item.name}
                                    width={72}
                                    height={72}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center bg-cinza" aria-hidden="true" />
                                )}
                              </div>
                              <div className="flex flex-1 flex-col gap-1 text-base text-tinta-suave">
                                <span className="font-semibold">{item.name}</span>
                                <span className="text-base text-tinta-suave">
                                  {item.qty} x {Number.isFinite(item.price) ? `€${item.price.toFixed(2)}` : '—'}
                                </span>
                              </div>
                              {Number.isFinite(item.lineTotal) ? (
                                <span className="text-base font-semibold">
                                  €{item.lineTotal.toFixed(2)}
                                </span>
                              ) : null}
                            </div>
                          );
                        })}
                        {Number.isFinite(details.total) ? (
                          <div className="flex justify-end text-base font-semibold">
                            Total: €{details.total.toFixed(2)}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                    {details.summaryNote ? (
                      <pre className="mt-4 whitespace-pre-wrap rounded border border-cinza-linha bg-white px-4 py-3 text-base text-tinta-suave">
                        {details.summaryNote}
                      </pre>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
