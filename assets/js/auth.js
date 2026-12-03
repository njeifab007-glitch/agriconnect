/* ==========================================================================
   AgriConnect — auth.js
   Simulated authentication: login, registration, forgot password, validation.
   Frontend only — no server, credentials handled in localStorage.
   ========================================================================== */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------------------
     Account type selector (registration)
     ---------------------------------------------------------------------- */
  const typeCards = document.querySelectorAll('.type-card');
  const accountTypeInput = document.getElementById('accountType');
  typeCards.forEach((card) => {
    card.addEventListener('click', () => {
      typeCards.forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      if (accountTypeInput) accountTypeInput.value = card.getAttribute('data-type');
    });
  });
  if (typeCards.length && accountTypeInput) { typeCards[0].classList.add('active'); accountTypeInput.value = typeCards[0].getAttribute('data-type'); }

  /* ----------------------------------------------------------------------
     LOGIN form
     ---------------------------------------------------------------------- */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      AC.clearFormErrors(loginForm);
      const email = loginForm.querySelector('#loginEmail');
      const pass = loginForm.querySelector('#loginPassword');
      let ok = true;

      if (!AC.validate.email(email.value)) { AC.showFieldError(email, 'Please enter a valid email address.'); ok = false; }
      if (!AC.validate.minLen(pass.value, 6)) { AC.showFieldError(pass, 'Password must be at least 6 characters.'); ok = false; }
      if (!ok) return;

      const btn = loginForm.querySelector('button[type="submit"]');
      btn.classList.add('is-loading');
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Signing in...';

      setTimeout(() => {
        AC.login({ name: 'Ngwa Emmanuel', email: email.value, role: 'farmer', location: 'Bamenda, NW' });
        AC.toast('Welcome back!', 'You are now signed in (demo session).', 'success');
        setTimeout(() => (window.location.href = 'farmer-dashboard.html'), 900);
      }, 900);
    });
  }

  /* ----------------------------------------------------------------------
     REGISTER form
     ---------------------------------------------------------------------- */
  const regForm = document.getElementById('registerForm');
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      AC.clearFormErrors(regForm);
      const name = regForm.querySelector('#regName');
      const email = regForm.querySelector('#regEmail');
      const phone = regForm.querySelector('#regPhone');
      const loc = regForm.querySelector('#regLocation');
      const pass = regForm.querySelector('#regPassword');
      const confirm = regForm.querySelector('#regConfirm');
      const terms = regForm.querySelector('#regTerms');
      let ok = true;

      if (!AC.validate.minLen(name.value, 3)) { AC.showFieldError(name, 'Please enter your full name.'); ok = false; }
      if (!AC.validate.email(email.value)) { AC.showFieldError(email, 'Please enter a valid email address.'); ok = false; }
      if (!AC.validate.phone(phone.value)) { AC.showFieldError(phone, 'Please enter a valid phone number.'); ok = false; }
      if (!AC.validate.required(loc.value)) { AC.showFieldError(loc, 'Please select your location.'); ok = false; }
      if (!AC.validate.minLen(pass.value, 8)) { AC.showFieldError(pass, 'Password must be at least 8 characters.'); ok = false; }
      if (!AC.validate.match(pass.value, confirm.value)) { AC.showFieldError(confirm, 'Passwords do not match.'); ok = false; }
      if (terms && !terms.checked) { AC.toast('Terms required', 'Please accept the Terms and Conditions to continue.', 'warning'); ok = false; }
      if (!ok) return;

      const type = (accountTypeInput && accountTypeInput.value) || 'farmer';
      const btn = regForm.querySelector('button[type="submit"]');
      btn.classList.add('is-loading');
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating account...';

      setTimeout(() => {
        AC.login({ name: name.value, email: email.value, phone: phone.value, role: type, location: loc.value });
        AC.toast('Account created', 'Welcome to AgriConnect! Redirecting to your dashboard.', 'success');
        const dest = type === 'buyer' ? 'buyer-dashboard.html' : 'farmer-dashboard.html';
        setTimeout(() => (window.location.href = dest), 1000);
      }, 1000);
    });
  }

  /* ----------------------------------------------------------------------
     FORGOT PASSWORD form
     ---------------------------------------------------------------------- */
  const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      AC.clearFormErrors(forgotForm);
      const email = forgotForm.querySelector('#forgotEmail');
      if (!AC.validate.email(email.value)) { AC.showFieldError(email, 'Please enter a valid email address.'); return; }

      const btn = forgotForm.querySelector('button[type="submit"]');
      btn.classList.add('is-loading');
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

      setTimeout(() => {
        document.getElementById('forgotFormWrap').classList.add('hidden');
        document.getElementById('forgotSuccess').classList.remove('hidden');
        AC.toast('Reset link sent', 'Check your inbox for password reset instructions (demo).', 'success');
      }, 1000);
    });
  }
});
