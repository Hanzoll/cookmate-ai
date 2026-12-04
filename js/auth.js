import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { auth } from './firebase.js';

const form = document.querySelector('#auth-form');
const message = document.querySelector('#auth-message');
const submit = document.querySelector('#auth-submit');
const email = document.querySelector('#email');
const password = document.querySelector('#password');
const displayName = document.querySelector('#display-name');
const nameField = document.querySelector('#name-field');
const passwordToggle = document.querySelector('#password-toggle');
const passwordHelp = document.querySelector('#password-help');
const forgotPassword = document.querySelector('#forgot-password');

let mode = 'login';

const authErrors = {
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/wrong-password': 'Email or password is incorrect.',
  'auth/user-not-found': 'Email or password is incorrect.',
  'auth/email-already-in-use': 'An account with this email already exists. Try logging in.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password': 'Password must be at least 8 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.'
};

function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle('error', isError);
}

function friendlyAuthError(error) {
  return authErrors[error?.code] || 'Something went wrong. Please try again.';
}

function setMode(nextMode) {
  mode = nextMode;
  document.querySelectorAll('.auth-tab').forEach((tab) => {
    const selected = tab.dataset.mode === mode;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
  });

  const signingUp = mode === 'signup';
  nameField.hidden = !signingUp;
  password.autocomplete = signingUp ? 'new-password' : 'current-password';
  passwordHelp.hidden = !signingUp;
  forgotPassword.hidden = signingUp;
  submit.innerHTML = `${signingUp ? 'Create account' : 'Log in'} <span aria-hidden="true">→</span>`;
  setMessage('');
}

passwordToggle.addEventListener('click', () => {
  const show = password.type === 'password';
  password.type = show ? 'text' : 'password';
  passwordToggle.textContent = show ? 'Hide' : 'Show';
  passwordToggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  passwordToggle.setAttribute('aria-pressed', String(show));
});

document.querySelectorAll('.auth-tab').forEach((tab) => {
  tab.addEventListener('click', () => setMode(tab.dataset.mode));
});

forgotPassword.addEventListener('click', async (event) => {
  event.preventDefault();
  setMessage('');
  email.setCustomValidity('');
  if (!email.value.trim() || !email.checkValidity()) {
    email.reportValidity();
    return;
  }

  forgotPassword.setAttribute('aria-disabled', 'true');
  submit.disabled = true;
  setMessage('Sending password reset email…');
  try {
    await sendPasswordResetEmail(auth, email.value.trim());
    setMessage('If an account exists for that email, a password reset link has been sent.');
  } catch (error) {
    setMessage(friendlyAuthError(error), true);
  } finally {
    forgotPassword.removeAttribute('aria-disabled');
    submit.disabled = false;
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage('');
  if (!form.reportValidity()) return;

  const signingUp = mode === 'signup';
  submit.disabled = true;
  submit.innerHTML = signingUp ? 'Creating account…' : 'Logging in…';
  window.cookmateAuthRequestPending = true;

  try {
    if (signingUp) {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.value.trim(),
        password.value
      );
      const name = displayName.value.trim();
      if (name) await updateProfile(credential.user, { displayName: name });
    } else {
      await signInWithEmailAndPassword(auth, email.value.trim(), password.value);
    }

    window.location.replace('home.html');
  } catch (error) {
    window.cookmateAuthRequestPending = false;
    setMessage(friendlyAuthError(error), true);
    submit.disabled = false;
    submit.innerHTML = `${signingUp ? 'Create account' : 'Log in'} <span aria-hidden="true">→</span>`;
  }
});
