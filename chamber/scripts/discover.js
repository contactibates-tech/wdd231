import { places } from '../data/places.mjs';

const menuButton = document.querySelector('#menu-button');
const nav = document.querySelector('#primary-nav');

menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', isOpen);
  menuButton.innerHTML = isOpen ? '&#10005;' : '&#9776;';
});

document.querySelector('#currentyear').textContent = new Date().getFullYear();
document.querySelector('#lastModified').textContent = document.lastModified;

// Visitor message using localStorage
const visitMessage = document.querySelector('#visit-message');
const lastVisit = localStorage.getItem('lastVisit');
const now = Date.now();

if (!lastVisit) {
  visitMessage.textContent = 'Welcome! Let us know if you have any questions.';
} else {
  const days = Math.floor((now - Number(lastVisit)) / (1000 * 60 * 60 * 24));
  if (days < 1) {
    visitMessage.textContent = 'Back so soon! Awesome!';
  } else {
    const dayWord = days === 1 ? 'day' : 'days';
    visitMessage.textContent = `You last visited ${days} ${dayWord} ago.`;
  }
}
localStorage.setItem('lastVisit', now);

// Build cards
const grid = document.querySelector('#places-grid');

places.forEach((place, index) => {
  const card = document.createElement('article');
  card.classList.add('place-card');
  card.style.gridArea = `area${index + 1}`;

  card.innerHTML = `
    <h2>${place.name}</h2>
    <figure>
      <img src="images/${place.image}" alt="${place.name}" width="300" height="200" loading="lazy">
    </figure>
    <address>${place.address}</address>
    <p>${place.description}</p>
    <button type="button" class="learn-more">Learn More</button>
  `;

  grid.appendChild(card);
});
