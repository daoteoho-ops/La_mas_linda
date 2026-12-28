import { Experience } from './app/Experience.js';

const loading = document.querySelector('#loading');
const bar = document.querySelector('#loadingBar');
const text = document.querySelector('#loadingText');
const retry = document.querySelector('#retryLoading');

async function boot() {
  try {
    bar.style.width = '20%';
    text.textContent = 'Construyendo el pasadizo y las puertas...';

    const experience = new Experience((progress, message) => {
      bar.style.width = `${Math.max(20, Math.min(100, Math.round(progress * 100)))}%`;
      if (message) text.textContent = message;
    });

    await experience.initInitialScene();
    bar.style.width = '100%';
    text.textContent = 'Lista';
    setTimeout(() => loading.classList.add('done'), 250);
    window.dayannaExperience = experience;
  } catch (error) {
    console.error(error);
    text.textContent = 'No se pudo preparar la casa';
    retry.hidden = false;
    retry.addEventListener('click', () => location.reload(), { once: true });
  }
}

boot();
