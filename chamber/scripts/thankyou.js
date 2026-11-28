// menu toggle
const menuButton = document.querySelector('#menu-button');
const nav = document.querySelector('#primary-nav');

menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', isOpen);
  menuButton.innerHTML = isOpen ? '&#10005;' : '&#9776;';
});

document.querySelector('#currentyear').textContent = new Date().getFullYear();
document.querySelector('#lastModified').textContent = document.lastModified;

// display submitted form data from URL
const params = new URLSearchParams(window.location.search);
const formDataDiv = document.querySelector('#form-data');

const fields = [
  { key: 'firstName', label: 'First Name' },
  { key: 'lastName', label: 'Last Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Mobile Phone' },
  { key: 'businessName', label: 'Business Name' },
  { key: 'timestamp', label: 'Submitted' }
];

let html = '<ul class="summary-list">';
fields.forEach(field => {
  const value = params.get(field.key) || '(not provided)';
  html += `<li><strong>${field.label}:</strong> ${value}</li>`;
});
html += '</ul>';

formDataDiv.innerHTML = html;
