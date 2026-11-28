const printButton = document.querySelector('[data-print]');
if (printButton instanceof HTMLButtonElement) {
  printButton.addEventListener('click', () => window.print());
  printButton.hidden = false;
}

const links = Array.from(document.querySelectorAll('.manifesto-sidebar a'));
const headings = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
let active = -1;
let frame = 0;

function updateContents() {
  frame = 0;
  const threshold = Math.min(window.innerHeight / 3, 160);
  const next = headings.findLastIndex((heading) => heading && heading.getBoundingClientRect().top <= threshold);
  if (next === active) return;
  links[active]?.removeAttribute('aria-current');
  links[next]?.setAttribute('aria-current', 'location');
  active = next;
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateContents);
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
scheduleUpdate();
