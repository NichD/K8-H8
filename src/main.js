const params = new URLSearchParams(location.search);
const code = (params.get('c')||'').toUpperCase();
const api = {
  verify: (c)=> fetch(`/api/verify?c=${encodeURIComponent(c)}`).then(r=>r.json()),
  claim: (payload)=> fetch('/api/claim',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)}).then(r=>r.json())
};

(async function start(){
  const statusEl = document.getElementById('status');
  const revealEl = document.getElementById('reveal');
  const formEl = document.getElementById('claimForm');

  if(!code){ statusEl.textContent='Missing code.'; return; }
  const res = await api.verify(code);
  if(!res.ok){ statusEl.textContent=res.error||'Invalid code.'; return; }

  statusEl.textContent='Your card is revealed!';
  revealEl.textContent=`${res.prize.toUpperCase()} — ${res.piece.toUpperCase()}`;
  revealEl.classList.remove('hidden');
  formEl.classList.remove('hidden');

  formEl.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const contact=document.getElementById('contact').value.trim();
    const consent=document.getElementById('consent').checked;
    const out=await api.claim({code,contact,consent,piece:res.piece,prize:res.prize});
    alert(out.ok?'Claim recorded! Check your contact for prize notice.':(out.error||'Claim failed.'));
    if(out.ok) location.href='/';
  });
})();
