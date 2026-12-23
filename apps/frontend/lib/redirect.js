const SITE = 'https://masterfork.local';

/** Página para onde ir depois de entrar. Só aceita endereços deste site; qualquer outro volta ao início. */
export const safeRedirect = (value) => {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/';
  try {
    const url = new URL(value, SITE);
    const target = `${url.pathname}${url.search}${url.hash}`;
    // "/.//outro.site" fica "//outro.site" depois de resolvido, que o browser lê como outro site
    return new URL(target, SITE).origin === SITE ? target : '/';
  } catch {
    return '/';
  }
};
