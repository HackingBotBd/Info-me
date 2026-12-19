'use strict';
// Slider
let bannersData = {}, singleBanner = '';
function renderSlider(imgs) {
  const box = $('bannerBox'), track = $('sliderTrack'), dots = $('sliderDots');
  if (track.children.length && sliderImages.length === imgs.length && sliderImages.every((u, i) => u === imgs[i])) return;
  sliderImages = imgs;
  if (sliderTimer) { clearInterval(sliderTimer); sliderTimer = null; }
  if (!imgs.length) { box.classList.add('hidden'); track.innerHTML = ''; dots.innerHTML = ''; return; }
  box.classList.remove('hidden');
  track.innerHTML = imgs.map(u => `<img src="${esc(u)}" alt="">`).join('');
  dots.innerHTML = imgs.map((_, i) => `<span class="${i === 0 ? 'on' : ''}"></span>`).join('');
  sliderIdx = 0; track.style.transform = 'translateX(0%)';
  if (imgs.length > 1) {
    sliderTimer = setInterval(() => {
      sliderIdx = (sliderIdx + 1) % imgs.length;
      track.style.transform = `translateX(-${sliderIdx * 100}%)`;
      dots.querySelectorAll('span').forEach((d, i) => d.classList.toggle('on', i === sliderIdx));
    }, 3500);
  }
}
const FIXED_DEFAULT_BANNER = 'banner.webp';
function rebuildSlider() {
  const adminList = Object.entries(bannersData).map(([id, v]) => ({ id, ...v })).sort((a, b) => (a.order || 0) - (b.order || 0)).map(b => b.url).filter(Boolean);
  const list = [FIXED_DEFAULT_BANNER, ...adminList.filter(x => x !== FIXED_DEFAULT_BANNER)];
  if (singleBanner && !adminList.length) list.push(singleBanner);
  renderSlider(list);
}
