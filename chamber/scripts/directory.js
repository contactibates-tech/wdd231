const menuButton = document.querySelector('#menu-button');
const nav = document.querySelector('#primary-nav');

menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', isOpen);
  menuButton.innerHTML = isOpen ? '&#10005;' : '&#9776;';
});

document.querySelector('#currentyear').textContent = new Date().getFullYear();
document.querySelector('#lastModified').textContent = document.lastModified;

const membersContainer = document.querySelector('#members');
const gridBtn = document.querySelector('#grid-btn');
const listBtn = document.querySelector('#list-btn');

async function loadMembers() {
  try {
    const response = await fetch('data/members.json');
    if (!response.ok) throw new Error('Network response was not ok');
    const members = await response.json();
    displayMembers(members);
  } catch (error) {
    console.error('Error loading members:', error);
    membersContainer.innerHTML = '<p>Unable to load member directory. Please try again later.</p>';
  }
}

function displayMembers(members) {
  membersContainer.innerHTML = '';
  members.forEach(member => {
    const card = document.createElement('article');
    card.classList.add('member-card');

    const levelLabel = member.membership === 3 ? 'Gold' : member.membership === 2 ? 'Silver' : 'Member';
    const levelClass = `level-${member.membership}`;

    card.innerHTML = `
      <img src="images/${member.image}" alt="${member.name} logo" width="80" height="80">
      <div>
        <h2>${member.name}</h2>
        <span class="level ${levelClass}">${levelLabel}</span>
        <p>${member.address}</p>
        <p><a href="tel:${member.phone.replace(/\D/g, '')}">${member.phone}</a></p>
        <p><a href="${member.website}" target="_blank" rel="noopener">${member.website.replace(/^https?:\/\//, '')}</a></p>
      </div>
    `;
    membersContainer.appendChild(card);
  });
}

gridBtn.addEventListener('click', () => {
  membersContainer.classList.add('grid');
  membersContainer.classList.remove('list');
  gridBtn.setAttribute('aria-pressed', 'true');
  listBtn.setAttribute('aria-pressed', 'false');
});

listBtn.addEventListener('click', () => {
  membersContainer.classList.add('list');
  membersContainer.classList.remove('grid');
  listBtn.setAttribute('aria-pressed', 'true');
  gridBtn.setAttribute('aria-pressed', 'false');
});

loadMembers();
