
const sequence = document.querySelector('.decision-sequence');
if (sequence && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      sequence.classList.add('play');
      observer.disconnect();
    }
  });
  observer.observe(sequence);
}
