import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { auth } from './firebase.js';

const page = document.body.dataset.authPage;
const loginPage = page === 'login';
const protectedPage = page === 'protected';
const authLink = document.querySelector('#nav-auth-link');

if (authLink) {
  authLink.addEventListener('click', async (event) => {
    if (!auth.currentUser) return;
    event.preventDefault();
    authLink.setAttribute('aria-disabled', 'true');
    try {
      await signOut(auth);
      window.location.replace('index.html');
    } catch {
      authLink.removeAttribute('aria-disabled');
    }
  });
}

onAuthStateChanged(auth, (user) => {
  if (authLink) {
    authLink.textContent = user ? 'Log out' : 'Log in';
    authLink.href = user ? '#logout' : 'index.html';
    authLink.classList.toggle('nav-logout', Boolean(user));
  }

  if (loginPage && user && !window.cookmateAuthRequestPending) {
    window.location.replace('home.html');
    return;
  }

  if (protectedPage && !user) {
    window.location.replace('index.html');
    return;
  }

  document.documentElement.classList.remove('auth-pending');
});
