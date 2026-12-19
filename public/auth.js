(() => {
  const copy = {
    en: {
      signIn: 'Sign in',
      signUp: 'Sign up',
      createAccount: 'Create account',
      signInHeading: 'Sign in to The Desi Edition',
      createHeading: 'Create your account',
      signInBody: 'Post on Bird, reply to stories, and bookmark updates.',
      continueGoogle: 'Continue with Google',
      googleNotConfigured: 'Google sign-in is not configured on this server yet. Use your phone number and password below.',
      or: 'or',
      nameLabel: 'Display name',
      namePlaceholder: 'Your public name',
      phoneLabel: 'Phone number',
      phonePlaceholder: '+1 555 234 5678',
      passwordLabel: 'Password',
      passwordHint: 'At least 8 characters',
      showPassword: 'Show',
      hidePassword: 'Hide',
      noAccountPrompt: 'Don’t have an account?',
      haveAccountPrompt: 'Have an account already?',
      signingIn: 'Signing in…',
      creatingAccount: 'Creating account…',
      signingOut: 'Signing out…',
      authUnavailable: 'Could not reach the authentication service. Try again.',
      account: 'Your account',
      bird: 'Open Bird',
      editorial: 'Editorial Desk',
      signOut: 'Sign out',
      signOutHeading: 'Sign out of The Desi Edition?',
      signOutBody: 'You can always sign back in at any time. Your saved stories on this device will stay here.',
      cancel: 'Cancel',
      close: 'Close',
      accountMenu: 'Account menu',
      editor: 'Editor',
      reader: 'Reader',
    },
    te: {
      signIn: 'సైన్ ఇన్',
      signUp: 'సైన్ అప్',
      createAccount: 'ఖాతా తెరవండి',
      signInHeading: 'ది దేశీ ఎడిషన్‌లో సైన్ ఇన్ చేయండి',
      createHeading: 'మీ ఖాతాను సృష్టించండి',
      signInBody: 'బర్డ్‌లో పోస్ట్ చేయడానికి, వార్తలపై స్పందించడానికి, పోస్ట్‌లను బుక్‌మార్క్ చేయడానికి సైన్ ఇన్ చేయండి.',
      continueGoogle: 'Googleతో కొనసాగండి',
      googleNotConfigured: 'ఈ సర్వర్‌లో Google సైన్ ఇన్ ఇంకా సెట్ చేయలేదు. క్రింద ఉన్న ఫోన్ నంబర్ మరియు పాస్‌వర్డ్‌తో కొనసాగండి.',
      or: 'లేదా',
      nameLabel: 'ప్రదర్శన పేరు',
      namePlaceholder: 'అందరికీ కనిపించే మీ పేరు',
      phoneLabel: 'ఫోన్ నంబర్',
      phonePlaceholder: '+1 555 234 5678',
      passwordLabel: 'పాస్‌వర్డ్',
      passwordHint: 'కనీసం 8 అక్షరాలు',
      showPassword: 'చూపించు',
      hidePassword: 'దాచు',
      noAccountPrompt: 'ఖాతా లేదా?',
      haveAccountPrompt: 'ఇప్పటికే ఖాతా ఉందా?',
      signingIn: 'సైన్ ఇన్ చేస్తున్నాం…',
      creatingAccount: 'ఖాతా సృష్టిస్తున్నాం…',
      signingOut: 'సైన్ అవుట్ చేస్తున్నాం…',
      authUnavailable: 'ప్రస్తుతం సైన్ ఇన్ చేయలేకపోయాం. మళ్లీ ప్రయత్నించండి.',
      account: 'మీ ఖాతా',
      bird: 'బర్డ్ తెరవండి',
      editorial: 'ఎడిటోరియల్ డెస్క్',
      signOut: 'సైన్ అవుట్',
      signOutHeading: 'ది దేశీ ఎడిషన్ నుంచి సైన్ అవుట్ చేయాలా?',
      signOutBody: 'మీరు ఎప్పుడైనా తిరిగి సైన్ ఇన్ చేయవచ్చు. ఈ పరికరంలో సేవ్ చేసిన కథనాలు అలాగే ఉంటాయి.',
      cancel: 'రద్దు చేయండి',
      close: 'మూసివేయండి',
      accountMenu: 'ఖాతా మెనూ',
      editor: 'ఎడిటర్',
      reader: 'పాఠకుడు',
    },
  };

  let session = {
    signedIn: false,
    name: null,
    maskedEmail: null,
    maskedPhone: null,
    editor: false,
    googleConfigured: false,
    csrfToken: null,
  };
  let loaded = false;
  let sessionPromise = null;
  let menuSequence = 0;
  let widgetSequence = 0;

  const getLang = () => (document.documentElement.lang === 'te' ? 'te' : 'en');
  const t = key => copy[getLang()][key] ?? copy.en[key] ?? key;

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else node.setAttribute(k, v === true ? '' : String(v));
    }
    for (const child of children) {
      if (child !== undefined && child !== null && child !== false) node.append(child);
    }
    return node;
  }

  function logoImg(className) {
    return el('img', { src: '/logo.svg', alt: '', className, width: 34, height: 30 });
  }

  function googleIcon() {
    const svgText = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">'
      + '<path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"/>'
      + '<path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3a7.2 7.2 0 0 1-10.7-3.8H1.4v3.1A12 12 0 0 0 12 24Z"/>'
      + '<path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.4a12 12 0 0 0 0 10.8l4-3.1Z"/>'
      + '<path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A11.9 11.9 0 0 0 1.4 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8Z"/>'
      + '</svg>';
    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    return doc.documentElement;
  }

  function sanitizeReturnPath(raw) {
    if (typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) return '';
    if (/^\/login(?:[/?#]|$)/.test(trimmed)) return '';
    return trimmed;
  }

  function currentReturnTo() {
    if (location.pathname === '/login' || location.pathname === '/login/') {
      const params = new URLSearchParams(location.search);
      return sanitizeReturnPath(params.get('next') || params.get('return_to')) || '/';
    }
    return location.pathname + location.search + location.hash;
  }

  function displayLabel() {
    return session.name || session.maskedEmail || session.maskedPhone || t('account');
  }

  function subLabel() {
    const base = (session.name || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 15);
    const handle = base ? '@' + base : '';
    const contact = session.maskedEmail || session.maskedPhone || '';
    if (handle && contact) return `${handle} · ${contact}`;
    if (handle) return handle;
    if (session.name && contact) return contact;
    return session.editor ? t('editor') : t('reader');
  }

  function avatarInitial() {
    const raw = (session.name || session.maskedEmail || session.maskedPhone || 'D').replace(/^@/, '').trim();
    return ([...raw][0] || 'D').toUpperCase();
  }

  function enableLightDismissFallback(dialog) {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    let pressedOutside = false;
    const isOutside = event => {
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right
        || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    dialog.addEventListener('pointerdown', event => { pressedOutside = isOutside(event); });
    dialog.addEventListener('pointerup', event => {
      if (pressedOutside && isOutside(event)) dialog.close();
    });
  }

  function clearClientSessionState() {
    try {
      sessionStorage.removeItem('desi-note-drafts:signin');
    } catch { /* Ignore storage restrictions. */ }
    session = {
      signedIn: false,
      name: null,
      maskedEmail: null,
      maskedPhone: null,
      editor: false,
      googleConfigured: session.googleConfigured,
      csrfToken: null,
    };
  }

  function buildAuthWidget({ returnTo, onModeChange, onAuthenticated } = {}) {
    let mode = 'signin';
    let pending = false;
    const prefix = 'x-auth-' + (++widgetSequence) + '-';

    const root = el('div', { className: 'x-auth-widget' });

    const renderWidget = () => {
      const isSignup = mode === 'signup';
      if (onModeChange) onModeChange(mode);

      const errorBox = el('p', { className: 'x-auth-error', role: 'alert' });
      const googleBtn = el(
        'button',
        { type: 'button', className: 'x-pill x-pill-google' },
        googleIcon(),
        el('span', { textContent: t('continueGoogle') }),
      );
      googleBtn.addEventListener('click', async () => {
        if (!loaded && sessionPromise) await sessionPromise;
        if (session.googleConfigured) {
          const target = '/api/auth/google?next=' + encodeURIComponent(returnTo || currentReturnTo());
          location.assign(target);
        } else {
          errorBox.textContent = t('googleNotConfigured');
        }
      });

      const divider = el('div', { className: 'x-divider', role: 'separator' }, el('span', { textContent: t('or') }));
      const form = el('form', { className: 'x-auth-form' });

      const nameId = prefix + 'name';
      const contactId = prefix + 'contact';
      const passId = prefix + 'password';

      let nameInput = null;
      if (isSignup) {
        nameInput = el('input', {
          id: nameId,
          name: 'name',
          type: 'text',
          className: 'x-input',
          autocomplete: 'name',
          maxlength: '40',
          required: true,
          placeholder: t('namePlaceholder'),
        });
        form.append(el('div', { className: 'x-field' },
          el('label', { for: nameId, textContent: t('nameLabel') }),
          nameInput));
      }

      const phoneInput = el('input', {
        id: contactId,
        name: 'phone',
        type: 'tel',
        className: 'x-input',
        autocomplete: 'tel',
        inputmode: 'tel',
        maxlength: '24',
        required: true,
        placeholder: t('phonePlaceholder'),
      });
      form.append(el('div', { className: 'x-field' },
        el('label', { for: contactId, textContent: t('phoneLabel') }),
        phoneInput));

      const passInput = el('input', {
        id: passId,
        name: 'password',
        type: 'password',
        className: 'x-input x-input-password',
        autocomplete: isSignup ? 'new-password' : 'current-password',
        minlength: '8',
        maxlength: '128',
        required: true,
      });
      const togglePass = el('button', {
        type: 'button',
        className: 'x-pass-toggle',
        'aria-pressed': 'false',
        textContent: t('showPassword'),
      });
      togglePass.addEventListener('click', () => {
        const showing = passInput.type === 'text';
        passInput.type = showing ? 'password' : 'text';
        togglePass.setAttribute('aria-pressed', String(!showing));
        togglePass.textContent = showing ? t('showPassword') : t('hidePassword');
      });

      const passField = el('div', { className: 'x-field' },
        el('div', { className: 'x-field-head' },
          el('label', { for: passId, textContent: t('passwordLabel') }),
          isSignup ? el('span', { className: 'x-field-hint', textContent: t('passwordHint') }) : null),
        el('div', { className: 'x-input-wrap' }, passInput, togglePass));

      const submitBtn = el('button', {
        type: 'submit',
        className: 'x-pill x-pill-primary',
        textContent: isSignup ? t('createAccount') : t('signIn'),
      });

      form.append(passField, errorBox, submitBtn);

      form.addEventListener('submit', async event => {
        event.preventDefault();
        if (pending) return;
        if (!loaded && sessionPromise) await sessionPromise;
        errorBox.textContent = '';
        pending = true;
        submitBtn.disabled = true;
        submitBtn.textContent = isSignup ? t('creatingAccount') : t('signingIn');

        const payload = isSignup
          ? {
            name: nameInput.value.trim(),
            phone: phoneInput.value.trim(),
            password: passInput.value,
          }
          : {
            phone: phoneInput.value.trim(),
            password: passInput.value,
          };

        try {
          const response = await fetch(isSignup ? '/api/auth/signup' : '/api/auth/login', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
              'Content-Type': 'application/json',
              ...(session.csrfToken ? { 'X-CSRF-Token': session.csrfToken } : {}),
            },
            body: JSON.stringify(payload),
          });
          const body = await response.json().catch(() => ({}));
          if (!response.ok) {
            errorBox.textContent = body.error || t('authUnavailable');
            return;
          }
          await refresh();
          if (onAuthenticated) onAuthenticated();
        } catch {
          errorBox.textContent = t('authUnavailable');
        } finally {
          pending = false;
          if (submitBtn.isConnected) {
            submitBtn.disabled = false;
            submitBtn.textContent = isSignup ? t('createAccount') : t('signIn');
          }
        }
      });

      const switchBtn = el('button', {
        type: 'button',
        className: 'x-link-btn',
        textContent: isSignup ? t('signIn') : t('signUp'),
      });
      switchBtn.addEventListener('click', () => {
        mode = isSignup ? 'signin' : 'signup';
        renderWidget();
        root.querySelector('input')?.focus();
      });

      const switchLine = el('p', { className: 'x-auth-switch' },
        el('span', { textContent: isSignup ? t('haveAccountPrompt') : t('noAccountPrompt') }),
        switchBtn);

      root.replaceChildren(googleBtn, divider, form, switchLine);
    };

    renderWidget();
    return root;
  }

  function openSignIn(options = {}) {
    document.querySelectorAll('dialog.x-auth-dialog[open]').forEach(d => d.close());
    const returnTo = typeof options.returnTo === 'string' && options.returnTo.startsWith('/')
      ? options.returnTo
      : currentReturnTo();

    const dialog = el('dialog', {
      className: 'x-auth-dialog',
      closedby: 'any',
      'aria-labelledby': 'x-signin-dialog-title',
    });
    const closeBtn = el('button', {
      type: 'button',
      className: 'x-dialog-close',
      'aria-label': t('close'),
      textContent: '✕',
    });
    closeBtn.addEventListener('click', () => dialog.close());

    const head = el('div', { className: 'x-dialog-head' }, closeBtn, logoImg('x-dialog-logo'), el('span'));
    const heading = el('h1', { id: 'x-signin-dialog-title', textContent: options.heading || t('signInHeading') });
    const description = el('p', { className: 'x-dialog-copy', textContent: options.reason || t('signInBody') });

    const widget = buildAuthWidget({
      returnTo,
      onModeChange: nextMode => {
        if (!options.heading) {
          heading.textContent = nextMode === 'signup' ? t('createHeading') : t('signInHeading');
        }
      },
      onAuthenticated: () => {
        dialog.close();
        if (location.pathname === '/login' || location.pathname === '/login/') {
          location.assign(returnTo || '/');
        } else {
          location.reload();
        }
      },
    });

    const body = el('div', { className: 'x-dialog-body' }, heading, description, widget);
    dialog.append(head, body);
    enableLightDismissFallback(dialog);
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      dialog.remove();
    });
    document.body.append(dialog);
    dialog.showModal();
    widget.querySelector('input')?.focus();
  }

  async function openSignOut() {
    if (!loaded && sessionPromise) await sessionPromise;
    document.querySelectorAll('dialog.x-auth-dialog[open]').forEach(d => d.close());
    const dialog = el('dialog', {
      className: 'x-auth-dialog x-signout-dialog',
      closedby: 'any',
      'aria-labelledby': 'x-signout-dialog-title',
    });
    const logo = logoImg('x-dialog-logo');
    const heading = el('h1', { id: 'x-signout-dialog-title', textContent: t('signOutHeading') });
    const description = el('p', { className: 'x-dialog-copy', textContent: t('signOutBody') });
    const chipSub = session.name ? (session.maskedEmail || session.maskedPhone || '') : '';
    const chip = el(
      'div',
      { className: 'x-signout-chip' },
      el('span', { className: 'x-account-avatar', 'aria-hidden': 'true', textContent: avatarInitial() }),
      el(
        'div',
        { className: 'x-signout-chip-copy' },
        el('strong', { textContent: displayLabel() }),
        chipSub ? el('span', { textContent: chipSub }) : null,
      ),
    );

    const errorBox = el('p', { className: 'x-auth-error', role: 'alert' });
    const confirmBtn = el('button', {
      type: 'button',
      className: 'x-pill x-pill-primary',
      textContent: t('signOut'),
    });
    confirmBtn.addEventListener('click', async () => {
      confirmBtn.disabled = true;
      confirmBtn.textContent = t('signingOut');
      errorBox.textContent = '';
      try {
        const response = await fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            ...(session.csrfToken ? { 'X-CSRF-Token': session.csrfToken } : {}),
          },
        });
        if (!response.ok) {
          errorBox.textContent = t('authUnavailable');
          confirmBtn.disabled = false;
          confirmBtn.textContent = t('signOut');
          return;
        }
        clearClientSessionState();
        dialog.close();
        location.reload();
      } catch {
        errorBox.textContent = t('authUnavailable');
        confirmBtn.disabled = false;
        confirmBtn.textContent = t('signOut');
      }
    });

    const cancelBtn = el('button', {
      type: 'submit',
      value: 'cancel',
      className: 'x-pill x-pill-outline',
      autofocus: true,
      textContent: t('cancel'),
    });
    const cancelForm = el('form', { method: 'dialog' }, cancelBtn);
    const stack = el('div', { className: 'x-dialog-stack' }, errorBox, confirmBtn, cancelForm);
    const body = el('div', { className: 'x-dialog-body' }, logo, heading, description, chip, stack);

    dialog.append(body);
    enableLightDismissFallback(dialog);
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      dialog.remove();
    });
    document.body.append(dialog);
    dialog.showModal();
    cancelBtn.focus();
  }

  function closePopoverMenu(menu, trigger, restoreFocus = false) {
    const supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover');
    if (supportsPopover && menu.matches(':popover-open')) {
      menu.hidePopover();
    } else if (menu.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }
    if (restoreFocus) trigger.focus();
  }

  function wireAccountMenu(trigger, menu, focusGroup) {
    const supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover');
    const supportsInvoker = 'commandForElement' in HTMLButtonElement.prototype;
    let keyboardOpened = false;

    const focusFirstItem = () => {
      const first = focusGroup.querySelector('a, button:not(:disabled)');
      first?.focus();
    };

    if (supportsPopover) {
      menu.addEventListener('toggle', event => {
        const open = event.newState === 'open';
        trigger.setAttribute('aria-expanded', String(open));
        if (open && keyboardOpened) {
          keyboardOpened = false;
          focusFirstItem();
        }
      });
    }

    if (!supportsInvoker || !supportsPopover) {
      trigger.addEventListener('click', () => {
        if (supportsPopover) {
          menu.togglePopover({ source: trigger });
        } else {
          const open = menu.classList.toggle('is-open');
          trigger.setAttribute('aria-expanded', String(open));
          if (open && keyboardOpened) {
            keyboardOpened = false;
            focusFirstItem();
          }
        }
      });
      if (!supportsPopover) {
        document.addEventListener('pointerdown', event => {
          if (menu.classList.contains('is-open') && !menu.contains(event.target) && !trigger.contains(event.target)) {
            closePopoverMenu(menu, trigger);
          }
        });
      }
    }

    trigger.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
        keyboardOpened = true;
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          const alreadyOpen = supportsPopover ? menu.matches(':popover-open') : menu.classList.contains('is-open');
          if (alreadyOpen) {
            keyboardOpened = false;
            focusFirstItem();
          } else {
            trigger.click();
          }
        }
      }
    });

    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePopoverMenu(menu, trigger, true);
      } else if (event.key === 'Tab') {
        closePopoverMenu(menu, trigger);
      }
    });

    if (!('focusGroup' in HTMLElement.prototype)) {
      focusGroup.setAttribute('role', 'menu');
      focusGroup.querySelectorAll('a, button').forEach(item => item.setAttribute('role', 'menuitem'));
      focusGroup.addEventListener('keydown', event => {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        const items = [...focusGroup.querySelectorAll('a, button')].filter(item => !item.disabled);
        const current = items.indexOf(document.activeElement);
        if (current < 0 || !items.length) return;
        const next = event.key === 'Home' ? 0
          : event.key === 'End' ? items.length - 1
          : (current + (event.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length;
        event.preventDefault();
        items[next].focus({ preventScroll: true });
      });
    }
  }

  function renderSlot(slot) {
    if (!loaded) return;
    const langSuffix = getLang() === 'te' ? '?lang=te' : '';
    if (!session.signedIn) {
      const btn = el('button', {
        type: 'button',
        className: 'x-signin-trigger',
        textContent: t('signIn'),
      });
      btn.addEventListener('click', () => openSignIn());
      slot.replaceChildren(btn);
      return;
    }

    const idNum = ++menuSequence;
    const triggerId = 'x-account-trigger-' + idNum;
    const menuId = 'x-account-menu-' + idNum;
    const trigger = el(
      'button',
      {
        id: triggerId,
        type: 'button',
        className: 'x-account-pill',
        'aria-haspopup': 'menu',
        'aria-expanded': 'false',
        'aria-label': t('accountMenu') + ' · ' + displayLabel(),
        commandfor: menuId,
        command: 'toggle-popover',
      },
      el('span', { className: 'x-account-avatar', 'aria-hidden': 'true', textContent: avatarInitial() }),
      el('span', { className: 'x-account-pill-label', textContent: displayLabel() }),
      el('span', { className: 'x-account-dots', 'aria-hidden': 'true', textContent: '···' }),
    );

    const profileHeader = el(
      'div',
      { className: 'x-menu-profile' },
      el('span', { className: 'x-avatar-lg', 'aria-hidden': 'true', textContent: avatarInitial() }),
      el(
        'div',
        { className: 'x-menu-profile-text' },
        el('strong', { textContent: displayLabel() }),
        el('span', { textContent: subLabel() }),
      ),
    );

    const loginParams = new URLSearchParams();
    if (getLang() === 'te') loginParams.set('lang', 'te');
    const loginHref = '/login' + (loginParams.size ? '?' + loginParams : '');

    const signOutBtn = el('button', {
      type: 'button',
      className: 'x-menu-item x-menu-signout',
      textContent: t('signOut'),
    });
    signOutBtn.addEventListener('click', () => {
      closePopoverMenu(menu, trigger);
      openSignOut();
    });

    const focusGroup = el(
      'div',
      { className: 'x-menu-items', focusgroup: 'menu nomemory', 'aria-labelledby': triggerId },
      el('a', { className: 'x-menu-item', href: loginHref, textContent: t('account') }),
      el('a', { className: 'x-menu-item', href: '/bird' + langSuffix, textContent: t('bird') }),
      session.editor ? el('a', { className: 'x-menu-item', href: '/editorial', textContent: t('editorial') }) : null,
      el('hr', { 'aria-hidden': 'true' }),
      signOutBtn,
    );

    const menu = el('div', { id: menuId, className: 'x-account-menu', popover: 'auto' }, profileHeader, el('hr', { 'aria-hidden': 'true' }), focusGroup);
    wireAccountMenu(trigger, menu, focusGroup);

    const anchor = el('span', { className: 'x-account-anchor' }, trigger, menu);
    slot.replaceChildren(anchor);
  }

  function mountLoginForms() {
    document.querySelectorAll('[data-auth-login-form]').forEach(container => {
      if (container.dataset.mounted) return;
      container.dataset.mounted = 'true';
      const returnTo = currentReturnTo() !== '/' ? currentReturnTo() : (sanitizeReturnPath(container.dataset.returnTo) || '/');
      const widget = buildAuthWidget({
        returnTo,
        onAuthenticated: () => {
          location.assign(returnTo || '/');
        },
      });
      container.replaceChildren(widget);
    });
  }

  function renderAll() {
    document.querySelectorAll('[data-auth-slot]').forEach(renderSlot);
    mountLoginForms();
  }

  function refresh() {
    sessionPromise = (async () => {
      try {
        const response = await fetch('/api/session', { credentials: 'same-origin' });
        if (response.ok) {
          const next = await response.json();
          session = {
            signedIn: Boolean(next?.signedIn),
            name: typeof next?.name === 'string' ? next.name : null,
            maskedEmail: typeof next?.maskedEmail === 'string' ? next.maskedEmail : null,
            maskedPhone: typeof next?.maskedPhone === 'string' ? next.maskedPhone : null,
            editor: Boolean(next?.editor),
            googleConfigured: Boolean(next?.googleConfigured),
            csrfToken: typeof next?.csrfToken === 'string' ? next.csrfToken : null,
          };
        }
      } catch {
        /* Keep current fallback state if offline or unavailable. */
      } finally {
        loaded = true;
        renderAll();
      }
    })();
    return sessionPromise;
  }

  document.addEventListener('click', event => {
    const signOutTrigger = event.target.closest('[data-open-signout]');
    if (!signOutTrigger) return;
    event.preventDefault();
    openSignOut();
  });

  new MutationObserver(mutations => {
    if (mutations.some(m => m.attributeName === 'lang')) {
      document.querySelectorAll('[data-auth-login-form]').forEach(el => { delete el.dataset.mounted; });
      renderAll();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  window.desiAuth = {
    openSignIn,
    openSignOut,
    refresh,
    isSignedIn: () => session.signedIn,
    ready: () => (loaded ? Promise.resolve(session) : (sessionPromise || refresh()).then(() => session)),
    checkSession: () => refresh().then(() => session),
    getCsrfToken: () => session.csrfToken,
  };
  mountLoginForms();
  refresh();
})();
