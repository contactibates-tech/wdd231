// menu toggle (same as other pages)
const menuButton = document.querySelector('#menu-button');
const nav = document.querySelector('#primary-nav');

menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', isOpen);
  menuButton.innerHTML = isOpen ? '&#10005;' : '&#9776;';
});

// footer dates
document.querySelector('#currentyear').textContent = new Date().getFullYear();
document.querySelector('#lastModified').textContent = document.lastModified;

// set hidden timestamp when page loads
const timestampField = document.querySelector('#timestamp');
if (timestampField) {
  const now = new Date();
  timestampField.value = now.toISOString();
}

// modal handling
const openButtons = document.querySelectorAll('.open-modal');
const closeButtons = document.querySelectorAll('.close-modal');

openButtons.forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const modalId = btn.dataset.modal;
    const modal = document.getElementById(modalId);
    if (modal) modal.showModal();
  });
});

closeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const modal = btn.closest('dialog');
    if (modal) modal.close();
  });
});

// close modal if user clicks outside (optional but nice)
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
});
