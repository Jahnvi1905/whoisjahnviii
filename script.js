const album = document.querySelector('#photo-viewer');
const photos = [...document.querySelectorAll('[data-photo]')];
const cover = document.querySelector('[data-photo-cover]');
const albumPhoto = album.querySelector('.album-photo');
const albumImage = albumPhoto.querySelector('img');
const albumCaption = albumPhoto.querySelector('figcaption');
const albumPosition = album.querySelector('.album-position');
let activePhoto = 0;
let opener;
let touchStart;

function showPhoto(index) {
  activePhoto = (index + photos.length) % photos.length;
  const photo = photos[activePhoto];
  const thumbnail = photo.querySelector('img');
  albumImage.src = photo.href;
  albumImage.alt = thumbnail.alt;
  albumImage.width = Number(thumbnail.getAttribute('width'));
  albumImage.height = Number(thumbnail.getAttribute('height'));
  albumCaption.textContent = photo.querySelector('.caption').textContent;
  albumPosition.textContent = `${activePhoto + 1} of ${photos.length}`;
}

if (typeof album.showModal === 'function' && photos.length) {
  for (const link of [cover, ...photos]) {
    const index = photos.findIndex((photo) => photo.href === link.href);
    if (index === -1) continue;
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      showPhoto(index);
      album.showModal();
    });
  }

  album.querySelector('[data-close]').addEventListener('click', () => album.close());
  album.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => showPhoto(activePhoto + Number(button.dataset.step)));
  });

  album.addEventListener('close', () => {
    touchStart = undefined;
    opener?.focus({ preventScroll: true });
  });

  album.addEventListener('click', (event) => {
    if (event.target === album) album.close();
  });

  album.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showPhoto(activePhoto + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  albumPhoto.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    touchStart = { x: event.clientX, y: event.clientY };
  });

  albumPhoto.addEventListener('pointercancel', () => { touchStart = undefined; });

  albumPhoto.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'touch' || !event.isPrimary || !touchStart) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      showPhoto(activePhoto + (dx < 0 ? 1 : -1));
    }
  });
}

const copyButton = document.querySelector('#copy-link');
const copyStatus = document.querySelector('#copy-status');
copyButton.hidden = false;

copyButton.addEventListener('click', async () => {
  const url = new URL(location.href);
  url.hash = '';
  url.search = '';

  try {
    await navigator.clipboard.writeText(url.href);
    copyStatus.textContent = 'Bio link copied.';
  } catch {
    const link = document.createElement('a');
    link.href = url.href;
    link.textContent = url.href;
    copyStatus.replaceChildren('Press and hold or select the link to copy it. ', link);
  }
});
