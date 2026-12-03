/* =========================================================
   Conecta+ | login.js
   Validação da página de login demonstrativa. Nenhum dado é
   enviado ou armazenado: a senha nunca sai do campo.
   ========================================================= */
(function () {
  'use strict';

  const byId = id => document.getElementById(id);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const rules = [
    { id: 'loginEmail', error: 'loginEmailError', label: 'E-mail', message: 'Informe um e-mail válido, como nome@exemplo.com.', valid: v => EMAIL_RE.test(v.trim()) },
    { id: 'loginPassword', error: 'loginPasswordError', label: 'Senha', message: 'A senha deve ter pelo menos 8 caracteres.', valid: v => v.length >= 8 }
  ];

  function validate(rule) {
    const field = byId(rule.id);
    const valid = rule.valid(field.value);
    field.setAttribute('aria-invalid', String(!valid));
    byId(rule.error).textContent = valid ? '' : rule.message;
    return valid;
  }

  function showFeedback(message) {
    const box = byId('loginFeedback');
    box.textContent = message;
    box.hidden = false;
    box.focus();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = byId('loginForm');
    const pass = byId('loginPassword');
    const toggle = byId('togglePassword');

    rules.forEach(r => {
      const f = byId(r.id);
      f.addEventListener('blur', () => { if (f.value !== '' || f.getAttribute('aria-invalid') === 'true') validate(r); });
      f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') validate(r); });
    });

    // Mostrar ou ocultar a senha
    toggle.addEventListener('click', () => {
      const show = pass.type === 'password';
      pass.type = show ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(show));
      toggle.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
      toggle.querySelector('use').setAttribute('href', show ? '#i-eye-off' : '#i-eye');
      pass.focus();
    });

    // Aviso de Caps Lock
    const caps = byId('capsWarning');
    const checkCaps = e => { caps.hidden = !(e.getModifierState && e.getModifierState('CapsLock')); };
    pass.addEventListener('keydown', checkCaps);
    pass.addEventListener('keyup', checkCaps);
    pass.addEventListener('blur', () => { caps.hidden = true; });

    form.addEventListener('submit', e => {
      e.preventDefault();
      byId('loginFeedback').hidden = true;
      const invalid = rules.filter(r => !validate(r));
      const summary = byId('loginSummary');
      if (invalid.length) {
        summary.innerHTML = `<strong>Revise ${invalid.length === 1 ? '1 campo' : invalid.length + ' campos'}:</strong><ul>${invalid.map(r => `<li><a href="#${r.id}">${r.label}: ${r.message}</a></li>`).join('')}</ul>`;
        summary.hidden = false;
        summary.focus();
        return;
      }
      summary.hidden = true;
      showFeedback('Dados válidos! Esta é uma demonstração: nenhuma conta foi acessada e nenhuma informação foi enviada ou salva.');
      pass.value = '';
    });

    byId('loginSummary').addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (a) { e.preventDefault(); byId(a.getAttribute('href').slice(1)).focus(); }
    });
  });
})();
