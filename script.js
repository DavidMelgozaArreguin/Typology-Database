document.addEventListener('DOMContentLoaded', () => {
  const dotsContainer = document.getElementById('dots-container');
  const dotCount = 20;  // a few more dots for this page

  for (let i = 0; i < dotCount; i++) {
    const dot = document.createElement('div');
    dot.className = 'dot';

    // Random size between 5px and 14px
    const size = Math.random() * 9 + 5;
    dot.style.width = size + 'px';
    dot.style.height = size + 'px';

    // Random starting position
    dot.style.left = Math.random() * 100 + '%';
    dot.style.top = Math.random() * 100 + '%';

    // Animation duration: 10–25s (slow and dreamy)
    const duration = Math.random() * 15 + 10;
    dot.style.animationDuration = duration + 's';
    dot.style.animationDelay = Math.random() * 5 + 's';

    // Random drift distance (gentle)
    const dx = (Math.random() - 0.5) * 50;
    const dy = (Math.random() - 0.5) * 50;
    dot.style.setProperty('--dx', dx + 'px');
    dot.style.setProperty('--dy', dy + 'px');

    dotsContainer.appendChild(dot);
  }
});