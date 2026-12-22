const CONFIG={
 API_URL:'https://script.google.com/macros/s/AKfycbyGU-xITLews5pqOzVm6nwmoBjgU9ECUVVmrr4FtS4C_ONoCynXkplb2SBHFfCzrGyVOA/exec', // tempel URL Web App Apps Script (…/exec)
 WA:'6281906374205', // ganti: nomor WhatsApp toko
 EMAIL:'elvarifaisal28@gmail.com', INSTAGRAM:'varimstuff.co'
};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rp=n=>'Rp'+Number(n||0).toLocaleString('id-ID');
async function api(action,data={}){
 const r=await (await fetch(CONFIG.API_URL,{method:'POST',body:JSON.stringify({action,...data})})).json();
 if(r.error)throw new Error(r.error);return r;
}
