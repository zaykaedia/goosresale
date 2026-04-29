import { firebaseConfig, ADMIN_EMAIL } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut, signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp, query, orderBy } from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js';

const $ = id => document.getElementById(id);
const toast = msg => { const t=$('toast'); t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),2800); };
const configured = !firebaseConfig.apiKey.includes('PASTE_');
if(!configured){ $('adminStatus').textContent='Firebase не настроен. Вставь ключи в firebase-config.js'; throw new Error('Firebase not configured'); }
const app = initializeApp(firebaseConfig); const auth = getAuth(app); const db = getFirestore(app);

$('logoutBtn').onclick = () => signOut(auth);

onAuthStateChanged(auth, async user => {
  if(!user){
    const email = prompt('Admin email:');
    const pass = prompt('Admin password:');
    if(email && pass) await signInWithEmailAndPassword(auth,email,pass).catch(e=>toast(e.message));
    return;
  }
  if(user.email !== ADMIN_EMAIL){ $('adminStatus').textContent='Нет доступа. Войди под admin email из firebase-config.js'; return; }
  $('adminStatus').textContent='Доступ подтверждён: '+user.email;
  $('adminContent').style.display='grid';
  await loadAll();
});

$('productForm').onsubmit = async e => {
  e.preventDefault();
  await addDoc(collection(db,'products'), {
    title:$('pTitle').value, price:$('pPrice').value, category:$('pCategory').value,
    emoji:$('pEmoji').value || '⚡', description:$('pDescription').value,
    createdAt:serverTimestamp()
  });
  e.target.reset(); toast('Товар добавлен'); loadProducts();
};

async function loadAll(){ await Promise.all([loadProducts(), loadOrders(), loadSupport()]); }
async function loadProducts(){
  const snap = await getDocs(query(collection(db,'products'), orderBy('createdAt','desc')));
  $('productsList').innerHTML = snap.docs.map(d => {
    const p=d.data(); return `<div class="row"><b>${p.title}</b><br>${p.price} · ${p.category}<br><span class="muted">${p.description || ''}</span><br><button class="btn ghost" data-del="${d.id}">Удалить</button></div>`;
  }).join('') || '<p class="muted">Товаров пока нет</p>';
  document.querySelectorAll('[data-del]').forEach(btn => btn.onclick = async()=>{ await deleteDoc(doc(db,'products',btn.dataset.del)); toast('Удалено'); loadProducts(); });
}
async function loadOrders(){
  const snap = await getDocs(query(collection(db,'orders'), orderBy('createdAt','desc')));
  $('ordersList').innerHTML = snap.docs.map(d => { const o=d.data(); return `<div class="row"><b>${o.product}</b><br>${o.name} · ${o.contact}<br>Оплата: ${o.payment} · ${o.price || ''}<br><span class="muted">Статус: ${o.status || 'new'}</span></div>`; }).join('') || '<p class="muted">Заказов пока нет</p>';
}
async function loadSupport(){
  const snap = await getDocs(query(collection(db,'support'), orderBy('createdAt','desc')));
  $('supportList').innerHTML = snap.docs.map(d => { const s=d.data(); return `<div class="row"><b>${s.name}</b><br>${s.contact}<br><span class="muted">${s.message}</span></div>`; }).join('') || '<p class="muted">Заявок пока нет</p>';
}
