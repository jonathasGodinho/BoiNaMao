// Guarda o sistema no aparelho para abrir sem internet. Os lançamentos ficam no localStorage, não aqui.
const CACHE = 'boinamao-v1';
const EXTERNOS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'lh3.googleusercontent.com'];

const buscar = async (url) => {
  try {
    return await fetch(url, { mode: 'cors' });
  } catch {
    return fetch(url, { mode: 'no-cors' });
  }
};

const guardar = async (cache, url) => {
  if (await cache.match(url, { ignoreVary: true })) return;
  const resposta = await buscar(url);
  if (resposta.ok || resposta.type === 'opaque') await cache.put(url, resposta);
};

// Guarda a página junto com os arquivos que ela usa. A página nova só entra quando os arquivos dela já estão salvos.
const guardarPagina = async (resposta) => {
  const cache = await caches.open(CACHE);
  const html = await resposta.clone().text();
  const arquivos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((item) => new URL(item[1], self.location.origin).href);
  for (const url of arquivos) {
    await guardar(cache, url);
    if (!(await cache.match(url))) return;
  }
  await cache.put('/', resposta);
  for (const pedido of await cache.keys()) {
    const url = new URL(pedido.url);
    if (url.origin === self.location.origin && url.pathname.startsWith('/assets/') && !arquivos.includes(pedido.url)) await cache.delete(pedido);
  }
};

self.addEventListener('install', (event) => {
  event.waitUntil(fetch('/', { cache: 'no-store' }).then((resposta) => {
    if (!resposta.ok) throw new Error('Página inicial indisponível');
    return guardarPagina(resposta);
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((nomes) => Promise.all(nomes.filter((nome) => nome.startsWith('boinamao-') && nome !== CACHE).map((nome) => caches.delete(nome))))
    .then(() => self.clients.claim()));
});

// Na primeira visita a página informa as fontes e imagens que já baixou.
self.addEventListener('message', (event) => {
  if (event.data?.tipo !== 'guardar') return;
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.allSettled(
    event.data.urls.filter((url) => EXTERNOS.includes(new URL(url).hostname)).map((url) => guardar(cache, url)),
  )));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const proprio = url.origin === self.location.origin;

  if (request.mode === 'navigate' && proprio) {
    event.respondWith((async () => {
      try {
        const resposta = await fetch(request);
        if (resposta.ok && resposta.headers.get('content-type')?.includes('text/html')) event.waitUntil(guardarPagina(resposta.clone()).catch(() => undefined));
        return resposta;
      } catch {
        return (await caches.match('/')) ?? Response.error();
      }
    })());
    return;
  }

  if ((proprio && url.pathname.startsWith('/assets/')) || EXTERNOS.includes(url.hostname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const salvo = await cache.match(request.url, { ignoreVary: true });
      if (salvo && !(salvo.type === 'opaque' && request.mode === 'cors')) return salvo;
      const resposta = await fetch(request);
      if (resposta.ok || resposta.type === 'opaque') event.waitUntil(cache.put(request.url, resposta.clone()));
      return resposta;
    })());
  }
});
