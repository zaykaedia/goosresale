import { firebaseConfig, ADMIN_EMAIL } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile } from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, serverTimestamp, query, orderBy } from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js';

const isConfigured = !firebaseConfig.apiKey.includes('PASTE_');
let auth = null, db = null, currentUser = null;

const demoProducts = [
  { id:'demo1', title:'AI Start Pack', category:'prompts', price:'19 USDT', emoji:'🧠', description:'Промты, шаблоны и быстрый старт для AI-контента.' },
  { id:'demo2', title:'TikTok Monetization Kit', category:'tiktok', price:'39 USDT', emoji:'📈', description:'Ниши, сценарии, структура роликов и прогрев аудитории.' },
  { id:'demo3', title:'GOSRESALE Business Map', category:'business', price:'59 USDT', emoji:'💼', description:'План запуска мини-продукта, оффер, лид-магнит, воронка.' }
];
const demoReviews = [
  { name:'Дима', text:'Выглядит дорого, всё понятно, можно быстро запускать продукт.' },
  { name:'Alex', text:'Админка и заявки — самое нужное для первого запуска.' },
  { name:'Nikita', text:'AI вайб сильный, сайт не похож на обычный шаблон.' }
];

const $ = (id) => document.getElementById(id);
const toast = (msg) => { const t=$('toast'); t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),2800); };

if (isConfigured) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  console.warn('Firebase не настроен. Работает демо-режим.');
}

function setupUI(){
  $('burger').onclick = () => $('nav').classList.toggle('open');
  ['openAuth','openAuth2'].forEach(id => $(id)?.addEventListener('click',()=>openModal('authModal')));
  $('openConsult').onclick = () => document.querySelector('#support').scrollIntoView({behavior:'smooth'});
  document.querySelectorAll('[data-close]').forEach(btn => btn.onclick = () => closeModal(btn.dataset.close));
  document.querySelectorAll('.tab').forEach(tab => tab.onclick = () => switchTab(tab.dataset.tab));
  document.querySelectorAll('.chip').forEach(chip => chip.onclick = () => filterProducts(chip.dataset.filter, chip));
  $('buyHero').onclick = () => openOrder({title:'AI Growth Pack', price:'39 USDT'});
  document.addEventListener('mousemove', e => { const glow=document.querySelector('.cursor-glow'); glow.style.left=e.clientX+'px'; glow.style.top=e.clientY+'px'; });
  revealOnScroll(); startTimer();
}

function openModal(id){ $(id).classList.remove('hidden'); }
function closeModal(id){ $(id).classList.add('hidden'); }
function switchTab(tab){
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active', t.dataset.tab===tab));
  $('loginForm').classList.toggle('hidden', tab !== 'login');
  $('registerForm').classList.toggle('hidden', tab !== 'register');
}
function revealOnScroll(){
  const obs = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting) e.target.classList.add('visible'); }), { threshold:.15 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}
function startTimer(){
  const end = Date.now() + 3*24*60*60*1000 + 6*60*60*1000 + 30*60*1000;
  setInterval(()=>{
    const left = Math.max(0, end-Date.now());
    const d = Math.floor(left/86400000);
    const h = Math.floor(left%86400000/3600000);
    const m = Math.floor(left%3600000/60000);
    const s = Math.floor(left%60000/1000);
    const boxes = document.querySelectorAll('#timer b');
    [d,h,m,s].forEach((v,i)=>boxes[i].textContent=String(v).padStart(2,'0'));
  },1000);
}

async function loadProducts(){
  let products = demoProducts;
  if (db) {
    try {
      const snap = await getDocs(query(collection(db,'products'), orderBy('createdAt','desc')));
      products = snap.docs.map(d => ({ id:d.id, ...d.data() }));
      if (!products.length) products = demoProducts;
    } catch(e){ console.error(e); toast('Firestore не дал загрузить товары, показан demo'); }
  }
  window.allProducts = products;
  renderProducts(products);
  $('statProducts').textContent = products.length;
}
function renderProducts(products){
  $('productsGrid').innerHTML = products.map(p => `
    <article class="product-card reveal visible" data-category="${p.category || 'all'}">
      <div class="product-image">${p.emoji || '⚡'}</div>
      <span class="tag">${p.category || 'ai'}</span>
      <h3>${p.title}</h3>
      <p class="muted">${p.description || ''}</p>
      <div class="price">${p.price || 'free'}</div>
      <button class="btn primary full" data-buy="${p.id}">Купить</button>
    </article>
  `).join('');
  document.querySelectorAll('[data-buy]').forEach(btn => btn.onclick = () => openOrder(products.find(p => p.id === btn.dataset.buy)));
}
function filterProducts(filter, active){
  document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active')); active.classList.add('active');
  const products = filter === 'all' ? window.allProducts : window.allProducts.filter(p => p.category === filter);
  renderProducts(products);
}
function openOrder(product){
  window.selectedProduct = product;
  $('orderProductName').textContent = `${product.title} · ${product.price || ''}`;
  openModal('orderModal');
}

async function loadReviews(){
  let reviews = demoReviews;
  if(db){
    try{
      const snap = await getDocs(query(collection(db,'reviews'), orderBy('createdAt','desc')));
      reviews = snap.docs.map(d=>d.data());
      if(!reviews.length) reviews = demoReviews;
    }catch(e){ console.error(e); }
  }
  $('reviewsGrid').innerHTML = reviews.map(r=>`<article class="review-card"><h3>${r.name}</h3><p>“${r.text}”</p></article>`).join('');
  $('statReviews').textContent = reviews.length;
}

function setupForms(){
  $('registerForm').onsubmit = async (e) => {
    e.preventDefault();
    if(!auth) return toast('Сначала вставь Firebase ключи в firebase-config.js');
    try{
      const cred = await createUserWithEmailAndPassword(auth, $('regEmail').value, $('regPassword').value);
      await updateProfile(cred.user, { displayName: $('regName').value });
      closeModal('authModal'); toast('Аккаунт создан');
    }catch(err){ toast(err.message); }
  };
  $('loginForm').onsubmit = async (e) => {
    e.preventDefault();
    if(!auth) return toast('Сначала вставь Firebase ключи в firebase-config.js');
    try{ await signInWithEmailAndPassword(auth, $('loginEmail').value, $('loginPassword').value); closeModal('authModal'); toast('Вход выполнен'); }
    catch(err){ toast('Ошибка входа: '+err.message); }
  };
  $('reviewForm').onsubmit = async (e) => {
    e.preventDefault();
    if(!currentUser) return openModal('authModal');
    if(!db) return toast('Firebase не настроен');
    await addDoc(collection(db,'reviews'), { name:$('reviewName').value, text:$('reviewText').value, userId:currentUser.uid, createdAt:serverTimestamp() });
    e.target.reset(); toast('Отзыв опубликован'); loadReviews();
  };
  $('supportForm').onsubmit = async (e) => {
    e.preventDefault();
    if(!db) return toast('Firebase не настроен');
    await addDoc(collection(db,'support'), { name:$('supportName').value, contact:$('supportContact').value, message:$('supportMessage').value, createdAt:serverTimestamp(), status:'new' });
    e.target.reset(); toast('Заявка отправлена');
  };
  $('orderForm').onsubmit = async (e) => {
    e.preventDefault();
    if(!db) return toast('Firebase не настроен');
    await addDoc(collection(db,'orders'), { product:window.selectedProduct?.title || 'AI product', price:window.selectedProduct?.price || '', name:$('orderName').value, contact:$('orderContact').value, payment:$('orderPayment').value, userId:currentUser?.uid || null, createdAt:serverTimestamp(), status:'new' });
    e.target.reset(); closeModal('orderModal'); toast('Заявка на покупку отправлена');
  };
}

function setupAuthWatcher(){
  if(!auth){ $('statUsers').textContent = 'demo'; return; }
  onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    $('openAuth').textContent = user ? 'Выйти' : 'Войти';
    $('openAuth').onclick = user ? async()=>{ await signOut(auth); toast('Ты вышел'); } : ()=>openModal('authModal');
    const isAdmin = user?.email === ADMIN_EMAIL;
    $('adminLink').classList.toggle('hidden', !isAdmin);
    $('statUsers').textContent = user ? 'online' : '0';
  });
}

setupUI(); setupForms(); setupAuthWatcher(); loadProducts(); loadReviews();
