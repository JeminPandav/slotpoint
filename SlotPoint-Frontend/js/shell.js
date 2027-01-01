(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const parts=location.pathname.split('/'),file=parts.pop().replace('.html',''),role=parts.pop();
const menus={
admin:'admin-dashboard user-management operator-management parking-location-management parking-slot-management:admin-parking-slot-management pricing-management ev-station-management violation-management:admin-violation-management revenue-analytics reports-management system-settings',
operator:'operator-dashboard assigned-locations live-parking-management parking-slot-management qr-scanner booking-management violation-management ev-charging-management daily-collection operator-reports',
user:'user-dashboard find-parking my-bookings my-vehicles ev-charging-stations notifications user-profile user-settings'};
document.querySelectorAll('form').forEach(f=>f.onsubmit=e=>{e.preventDefault();alert('This form is not connected yet.')});
const main=document.querySelector('main');
if(!main||!menus[role]){document.body.classList.add('public');return}
const label=f=>f.split('-').filter(w=>w!=role||f.endsWith('dashboard')).map(w=>w[0].toUpperCase()+w.slice(1)).join(' ').replace(/Ev\b/,'EV').replace(/Qr\b/,'QR');
const links=menus[role].split(' ').map(x=>{const[n,f=n]=x.split(':');return`<a class="${f==file?'on':''}" href="${f}.html">${label(n)}</a>`}).join('');
document.body.innerHTML=`<aside><div class="logo">🅿️ PARK<b>VEX</b></div>${links}<a class="out" href="../public-pages/login.html">↩ Logout</a></aside><div class="wrap"><header><button id="menu">☰</button><b>${label(role)} Panel</b><span class="me">🔔</span></header>${main.outerHTML}<footer>© 2026 PARKVEX. All rights reserved.</footer></div>`;
document.querySelector('#menu').onclick=()=>document.body.classList.toggle('open');

// Operators: saved in localStorage
if(file!='operator-management'&&file!='add-operator')return;
let ops;try{ops=JSON.parse(localStorage.getItem('pvx_operators'))}catch{}
ops=ops||[{name:'Operator John',email:'operator@parkvex.com',cert:'Parking Management'},{name:'Operator Sarah',email:'sarah@parkvex.com',cert:'EV Charging Certified'}];
const save=()=>localStorage.setItem('pvx_operators',JSON.stringify(ops));
const box=document.querySelector('main');
function draw(){
box.innerHTML=`<h1>Operator Management</h1><section><h3>Add Operator</h3><form id="of"><input name="name" placeholder="Operator name" required><input name="email" type="email" placeholder="operator@company.com" required><select name="cert"><option>Parking Management<option>EV Charging Certified<option>Security Clearance</select><button>Add Operator</button></form></section><section><table><tr><th>Name<th>Email<th>Certification<th></tr>${ops.map((o,i)=>`<tr><td>${esc(o.name)}<td>${esc(o.email)}<td>${esc(o.cert)}<td><button class="del" data-i="${i}">Delete</button></tr>`).join('')}</table></section>`;
box.querySelector('#of').onsubmit=e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));o.name=o.name.trim();if(!o.name)return;if(ops.some(x=>x.email.toLowerCase()==o.email.toLowerCase()))return alert('This email already exists');ops.push(o);save();draw()};
box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(confirm('Delete this operator?')){ops.splice(b.dataset.i,1);save();draw()}});
}
draw();
})();
