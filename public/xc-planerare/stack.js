new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
// Inbäddad följer planeraren sajtens tema (klassen .dark på värdsidan), inte bara systemets.
const syncTheme=()=>{let t=null;try{if(parent!==window)t=parent.document.documentElement.classList.contains('dark')?'dark':'light'}catch(e){}
  if(!t){const s=localStorage.getItem('flygare-theme');if(s==='light'||s==='dark')t=s}if(t)document.documentElement.style.colorScheme=t};
syncTheme();try{if(parent!==window)new MutationObserver(syncTheme).observe(parent.document.documentElement,{attributes:true,attributeFilter:['class']})}catch(e){}
if(parent!==window)document.documentElement.classList.add('embedded');
