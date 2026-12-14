document.getElementById('enquiry').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const text = `Hello Concrete Decision Builders,
My name is ${d.get('name')} (${d.get('phone')}).
Plot: ${d.get('location')}
Building: ${d.get('type')}
${d.get('notes')}`.trim();
  if (e.submitter?.value === 'email') {
    location.href = `mailto:alexgthuku00@gmail.com?subject=Site%20visit%20request&body=${encodeURIComponent(text)}`;
  } else {
    window.open(`https://wa.me/254703602626?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
});
