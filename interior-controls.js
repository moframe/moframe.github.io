/* One keyboard-accessible control reveals the complete career together. */
document.querySelectorAll('[data-career-toggle]').forEach(button=>{
  const history=document.getElementById(button.getAttribute('aria-controls'));
  const label=button.querySelector('[data-career-label]');
  if(!history||!label)return;
  history.classList.add('is-collapsed');
  button.hidden=false;
  button.addEventListener('click',()=>{
    const expanded=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(expanded));
    history.classList.toggle('is-collapsed',!expanded);
    label.textContent=expanded?label.dataset.closeLabel:label.dataset.openLabel;
  });
});
