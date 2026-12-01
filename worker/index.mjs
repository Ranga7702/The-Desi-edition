import { accountPage, assets } from './generated-assets.mjs';

const copy = {
  en: {
    title: 'Sign in',
    account: 'Your account',
    home: 'Back to the homepage',
    alternate: 'తెలుగు',
    prompt: 'Sign in with your ChatGPT account to access The Desi Edition.',
    signedIn: 'Signed in as',
    signIn: 'Continue with ChatGPT',
    signOut: 'Sign out',
  },
  te: {
    title: 'సైన్ ఇన్ చేయండి',
    account: 'మీ ఖాతా',
    home: 'ముఖపుటకు తిరిగి వెళ్లండి',
    alternate: 'English',
    prompt: 'ది దేశీ ఎడిషన్‌ను చూడటానికి మీ ChatGPT ఖాతాతో సైన్ ఇన్ చేయండి.',
    signedIn: 'ఈ ఖాతాతో సైన్ ఇన్ చేశారు',
    signIn: 'ChatGPTతో కొనసాగండి',
    signOut: 'సైన్ అవుట్ చేయండి',
  },
};

const escapeHtml = value => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function renderAccount(request, url) {
  const lang = url.searchParams.get('lang') === 'te' ? 'te' : 'en';
  const labels = copy[lang];
  const signedIn = Boolean(request.headers.get('oai-authenticated-user-id'));
  const email = request.headers.get('oai-authenticated-user-email');
  const details = signedIn && email
    ? `<p>${labels.signedIn}<strong class="account-name">${escapeHtml(email)}</strong></p>`
    : signedIn ? '' : `<p>${labels.prompt}</p>`;
  const values = {
    LANG: lang,
    TITLE: signedIn ? labels.account : labels.title,
    HOME: labels.home,
    OTHER_LANG: lang === 'en' ? 'te' : 'en',
    LANG_LABEL: labels.alternate,
    LANG_LINK: lang === 'en' ? '/login?lang=te' : '/login',
    DETAILS: details,
    ACTION_HREF: signedIn ? '/signout-with-chatgpt' : '/signin-with-chatgpt',
    ACTION_LABEL: signedIn ? labels.signOut : labels.signIn,
  };
  return accountPage.replace(/{{([A-Z_]+)}}/g, (_, key) => values[key]);
}

export default {
  fetch(request) {
    const { method } = request;
    if (method !== 'GET' && method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    const url = new URL(request.url);
    const head = method === 'HEAD';
    if (url.pathname === '/login' || url.pathname === '/login/') {
      return new Response(head ? null : renderAccount(request, url), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'private, no-store',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    const asset = assets[url.pathname === '/' ? '/index.html' : url.pathname];
    if (!asset) return new Response(head ? null : 'Page not found', { status: 404 });

    const { contentType, content, binary } = asset;
    const body = binary ? Uint8Array.from(atob(content), char => char.charCodeAt(0)) : content;
    return new Response(head ? null : body, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=300',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  },
};
