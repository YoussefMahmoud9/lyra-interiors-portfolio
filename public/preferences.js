(() => {
  const key='lyra-theme';
  const scheme=matchMedia('(prefers-color-scheme: dark)');
  const valid=value=>['system','light','dark'].includes(value);
  let mode='system';
  try {const saved=localStorage.getItem(key);if(valid(saved)) mode=saved;} catch {}
  function apply() {
    document.documentElement.dataset.theme=mode==='system'?(scheme.matches?'dark':'light'):mode;
    document.documentElement.dataset.themeMode=mode;
    window.dispatchEvent(new Event('lyra-theme'));
  }
  apply();
  scheme.addEventListener('change',()=>{if(mode==='system') apply();});
  const boundControls=new WeakSet();
  function bindControls() {
    for(const select of document.querySelectorAll('[data-theme-select]')) {
      if(boundControls.has(select))continue;
      boundControls.add(select);
      select.value=mode;
      select.addEventListener('change',()=>{
        if(!valid(select.value)) return;
        mode=select.value;
        try {localStorage.setItem(key,mode);} catch {}
        apply();
      });
    }
  }
  document.addEventListener('DOMContentLoaded',bindControls);
  document.addEventListener('lyra-flow-shell',bindControls);
})();
