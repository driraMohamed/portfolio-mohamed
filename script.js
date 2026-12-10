// Menu mobile : ouvrir et fermer la navigation
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuButton.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});

// Faire apparaître les éléments lorsque l'on fait défiler la page
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(element => observer.observe(element));

// Effet 3D léger sur les cartes, uniquement avec une souris
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (canHover) {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 8;
      const rotateX = (0.5 - y) * 8;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// Mettre en évidence la section visible dans la barre de navigation
const sections = document.querySelectorAll('main section[id]');
const navItems = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navItems.forEach(item => {
        item.classList.toggle('active', item.getAttribute('href') === `#${entry.target.id}`);
      });
    }
  });
}, { rootMargin: '-35% 0px -55% 0px' });

sections.forEach(section => sectionObserver.observe(section));


// Envoi du formulaire via Formspree
const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const endpoint = contactForm.getAttribute('action');
  const submitButton = contactForm.querySelector('button[type="submit"]');

  if (endpoint.includes('REMPLACE_PAR_TON_ID')) {
    formStatus.textContent = 'Le formulaire doit encore être connecté à Formspree. Consulte les étapes de configuration.';
    formStatus.className = 'form-status error';
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Envoi en cours...';
  formStatus.textContent = '';
  formStatus.className = 'form-status';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: new FormData(contactForm),
      headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
      contactForm.reset();
      formStatus.textContent = 'Merci ! Ton message a bien été envoyé.';
      formStatus.className = 'form-status success';
    } else {
      throw new Error('Le service a refusé le message.');
    }
  } catch (error) {
    formStatus.textContent = 'Impossible d’envoyer le message pour le moment. Vérifie la configuration et réessaie.';
    formStatus.className = 'form-status error';
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Envoyer le message <span>→</span>';
  }
});
