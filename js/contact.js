// Contact form validates locally; it does not transmit or store the message.
const contactForm = document.querySelector('#contact-form');
const contactMessage = document.querySelector('#contact-message');

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  contactMessage.classList.remove('error');
  if (!contactForm.reportValidity()) return;
  contactMessage.textContent = 'Thanks for your note! This demo is not connected to a message service, so nothing was sent.';
  contactForm.reset();
});

document.querySelectorAll('.menu-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    const nav = document.querySelector('#site-nav');
    const open = nav.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
  });
});
