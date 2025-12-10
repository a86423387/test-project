<template>
  <div class="pos">
    <section class="catalog">
      <h2>菜單</h2>
      <div class="admin-panel">
        <h3>新增菜單項目</h3>
        <div class="admin-form">
          <input v-model="newItem.name" placeholder="名稱" />
          <input v-model="newItem.desc" placeholder="描述" />
          <input v-model="newItem.price" type="number" step="0.01" placeholder="價格" />
          <input v-model="newItem.category" placeholder="分類（例如 ☕ 咖啡）" />
          <input type="file" accept="image/*" @change="handleFileChange" />
          <div style="display:flex; gap:8px; align-items:center">
            <button class="btn add" @click="addMenu" :disabled="uploading">{{ uploading ? '新增中…' : '新增' }}</button>
            <button class="btn cancel" @click="newItem.value = { name:'', desc:'', price:'', category:'', imageFile:null }">重設</button>
          </div>
        </div>
      </div>

      <div class="grid">
        <article v-for="item in items" :key="item.id" class="card">
          <div class="img-wrapper">
            <template v-if="item.image">
              <img :src="item.image" :alt="item.name" loading="lazy" @error="imgError" />
            </template>
            <template v-else>
              <div class="no-image">無圖片</div>
            </template>
            <span class="category-badge">{{ item.category }}</span>
          </div>
          <div class="card-body">
            <div class="title">{{ item.name }}</div>
            <div class="desc">{{ item.desc }}</div>
            <div class="meta">
              <span class="price-badge">${{ item.price.toFixed(2) }}</span>
              <button class="btn" @click="addToCart(item)">
                <span>+</span>
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>

    <aside class="cart">
      <h2>🛒 購物車</h2>
      <div v-if="cart.items.length === 0" class="empty">
        <div class="empty-icon">🛍️</div>
        <div class="empty-text">購物車是空的</div>
        <div class="empty-hint">從左側選擇商品開始點餐</div>
      </div>
      <ul>
        <li v-for="ci in cart.items" :key="ci.id" class="cart-item">
          <div class="left">
            <template v-if="ci.image">
              <img :src="ci.image" alt="" loading="lazy" @error="imgError" />
            </template>
            <template v-else>
              <div class="thumb-no-image">—</div>
            </template>
            <div class="info">
              <div class="name">{{ ci.name }}</div>
              <div class="price-small">${{ ci.price.toFixed(2) }}</div>
            </div>
          </div>
          <div class="controls">
            <button class="qty-btn minus" @click="decrement(ci.id)">−</button>
            <div class="qty-number">{{ ci.qty }}</div>
            <button class="qty-btn plus" @click="increment(ci.id)">+</button>
          </div>
          <div class="line-total">${{ (ci.price * ci.qty).toFixed(2) }}</div>
        </li>
      </ul>

      <div class="summary">
        <div class="row"><span>小計</span><span>${{ total.toFixed(2) }}</span></div>
        <div class="row"><span>稅 (5%)</span><span>${{ tax.toFixed(2) }}</span></div>
        <div class="row total"><span>合計</span><span>${{ grandTotal.toFixed(2) }}</span></div>
      </div>

      <button :disabled="cart.items.length===0 || checking" class="checkout" @click="checkout">
        {{ checking ? '處理中…' : '結帳' }}
      </button>
      <div v-if="message" class="message">{{ message }}</div>
    </aside>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import useCart from '../composables/useCart'

const { cart, addItem, removeItem, setQty, increment: cartIncrement, decrement: cartDecrement, clearCart, total } = useCart()

import { ref as vueRef } from 'vue'

const items = vueRef([
  { id: 1, name: '美式咖啡', desc: '淺焙手沖風味', price: 3.5, category: '☕ 咖啡', image: '' },
  { id: 2, name: '拿鐵', desc: '濃郁奶香', price: 4.5, category: '☕ 咖啡', image: '' },
  { id: 3, name: '卡布奇諾', desc: '綿密奶泡', price: 4.25, category: '☕ 咖啡', image: '' },
  { id: 4, name: '可頌', desc: '奶油香酥', price: 2.25, category: '🥐 烘焙', image: '' },
  { id: 5, name: '藍莓鬆餅', desc: '新鮮藍莓', price: 3.75, category: '🥐 烘焙', image: '' },
  { id: 6, name: '三明治', desc: '火腿起司', price: 5.0, category: '🥪 輕食', image: '' },
  { id: 7, name: '水果沙拉', desc: '當季水果', price: 4.0, category: '🥗 沙拉', image: '' },
  { id: 8, name: '柳橙汁', desc: '新鮮現打', price: 2.75, category: '🧃 飲料', image: '' },
  { id: 9, name: '冰美式', desc: '清爽夏日', price: 3.0, category: '☕ 咖啡', image: '' },
  { id: 10, name: '茉莉綠茶', desc: '清香回甘', price: 2.5, category: '🍵 茶飲', image: '' }
])

// admin form state
const newItem = vueRef({ name: '', desc: '', price: '', category: '', imageFile: null })
const uploading = vueRef(false)
function handleFileChange(e) {
  const f = e.target.files && e.target.files[0]
  newItem.value.imageFile = f || null
}

function addMenu() {
  const name = (newItem.value.name || '').trim()
  const price = Number(newItem.value.price)
  if (!name || !price || isNaN(price)) {
    alert('請輸入有效的名稱與價格')
    return
  }
  uploading.value = true
  const id = items.value.length ? Math.max(...items.value.map(i => i.id)) + 1 : 1

  function pushWithImage(dataUrl) {
    items.value.unshift({ id, name, desc: newItem.value.desc || '', price: price, category: newItem.value.category || '', image: dataUrl || '' })
    // reset
    newItem.value = { name: '', desc: '', price: '', category: '', imageFile: null }
    uploading.value = false
  }

  if (newItem.value.imageFile) {
    const reader = new FileReader()
    reader.onload = () => pushWithImage(reader.result)
    reader.onerror = () => pushWithImage('')
    reader.readAsDataURL(newItem.value.imageFile)
  } else {
    pushWithImage('')
  }
}

const message = ref('')
const checking = ref(false)

const taxRate = 0.05
const tax = computed(() => Number((total.value * taxRate).toFixed(2)))
const grandTotal = computed(() => Number((total.value + tax.value).toFixed(2)))

function addToCart(item) {
  addItem(item)
}

function increment(id) {
  cartIncrement(id)
}

function decrement(id) {
  cartDecrement(id)
}

async function checkout() {
  checking.value = true
  message.value = ''
  try {
    const payload = { items: cart.items, subtotal: total.value, tax: tax.value, total: grandTotal.value, ts: Date.now() }
    const resp = await fetch('https://httpbin.org/post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    await resp.json()
    message.value = '結帳成功，已送出訂單。'
    clearCart()
  } catch (err) {
    message.value = '結帳失敗: ' + err.message
  } finally {
    checking.value = false
  }
}

function imgError(e) {
  try {
    e.target.src = 'https://via.placeholder.com/400x300?text=No+Image'
    e.target.classList.add('img-broken')
  } catch (err) {
    // ignore
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');

:root {
  --bg: #f8fafc;
  --card: #ffffff;
  --muted: #64748b;
  --accent: #0ea5e9;
  --accent-dark: #0284c7;
  --success: #10b981;
  --danger: #ef4444;
}

* { box-sizing: border-box; }

.pos { 
  display: flex; 
  gap: 24px; 
  padding: 20px; 
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh; 
  font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
}

.catalog { flex: 1; }
.catalog h2 { 
  margin: 0 0 16px 0; 
  color: white; 
  font-size: 28px; 
  font-weight: 800;
  text-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); 
  gap: 16px;
}

.card { 
  background: var(--card); 
  border-radius: 16px; 
  box-shadow: 0 4px 20px rgba(0,0,0,0.08); 
  overflow: hidden; 
  display: flex; 
  flex-direction: column; 
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
}

.card:hover { 
  transform: translateY(-8px) scale(1.02); 
  box-shadow: 0 12px 40px rgba(0,0,0,0.15);
}

.img-wrapper { 
  position: relative; 
  overflow: hidden;
}

.card img { 
  width: 100%; 
  height: 160px; 
  object-fit: cover; 
  background: linear-gradient(90deg, #f1f5f9, #fff);
  transition: transform 0.3s ease;
}

.card:hover img { 
  transform: scale(1.1);
}

.category-badge { 
  position: absolute; 
  top: 10px; 
  left: 10px; 
  background: rgba(255,255,255,0.95); 
  backdrop-filter: blur(10px);
  padding: 4px 10px; 
  border-radius: 20px; 
  font-size: 12px; 
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.card-body { 
  padding: 14px; 
  display: flex; 
  flex-direction: column; 
  gap: 8px; 
  flex: 1;
}

.title { 
  font-weight: 700; 
  font-size: 16px;
  color: #1e293b;
}

.desc { 
  color: var(--muted); 
  font-size: 13px; 
  line-height: 1.4;
}

.meta { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  margin-top: auto; 
  padding-top: 8px;
}

.price-badge { 
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white; 
  padding: 8px 14px; 
  border-radius: 12px; 
  font-weight: 800; 
  font-size: 16px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn { 
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white; 
  border: none; 
  width: 36px;
  height: 36px;
  border-radius: 50%; 
  font-size: 20px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  transition: all 0.2s ease;
}

.btn:hover { 
  transform: scale(1.1) rotate(90deg);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

.btn:active {
  transform: scale(0.95);
}

.img-broken { opacity: 0.85; filter: grayscale(0.2); }

.cart { 
  width: 400px; 
  background: var(--card); 
  padding: 20px; 
  border-radius: 20px; 
  box-shadow: 0 8px 32px rgba(0,0,0,0.12);
  display: flex;
  flex-direction: column;
}

.cart h2 { 
  margin: 0 0 16px 0; 
  font-size: 24px;
  font-weight: 800;
  color: #1e293b;
}

.cart ul { 
  list-style: none; 
  padding: 0; 
  margin: 0; 
  max-height: 50vh; 
  overflow-y: auto;
  overflow-x: hidden;
}

.cart ul::-webkit-scrollbar { width: 6px; }
.cart ul::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 10px; }
.cart ul::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }

.cart-item { 
  display: flex; 
  align-items: center; 
  gap: 10px; 
  padding: 12px 0; 
  border-bottom: 1px solid #f1f5f9;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from { opacity: 0; transform: translateX(-20px); }
  to { opacity: 1; transform: translateX(0); }
}

.cart-item img { 
  width: 60px; 
  height: 50px; 
  object-fit: cover; 
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.left { 
  display: flex; 
  gap: 10px; 
  align-items: center; 
  flex: 1;
}

.info .name { 
  font-weight: 700; 
  font-size: 14px;
  color: #1e293b;
}

.info .price-small { 
  color: var(--muted); 
  font-size: 12px;
}

.controls { 
  display: flex; 
  align-items: center; 
  gap: 8px;
}

.qty-btn { 
  width: 32px; 
  height: 32px; 
  border-radius: 50%; 
  border: none;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qty-btn.plus { 
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
}

.qty-btn.plus:hover { 
  transform: scale(1.15);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.qty-btn.minus { 
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
}

.qty-btn.minus:hover { 
  transform: scale(1.15);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
}

.qty-btn:active { transform: scale(0.9); }

.qty-number { 
  min-width: 28px; 
  text-align: center; 
  font-weight: 700;
  font-size: 16px;
  color: #1e293b;
}

.line-total { 
  margin-left: auto; 
  font-weight: 800; 
  font-size: 16px;
  color: #1e293b;
}

.summary { 
  margin-top: 16px; 
  border-top: 2px solid #e2e8f0; 
  padding-top: 16px;
}

.row { 
  display: flex; 
  justify-content: space-between; 
  margin-bottom: 10px;
  font-size: 14px;
}

.row span:first-child { color: var(--muted); }
.row span:last-child { font-weight: 700; color: #1e293b; }

.total { 
  font-weight: 800; 
  font-size: 18px;
  padding-top: 8px;
  border-top: 1px solid #e2e8f0;
}

.total span { color: #1e293b; }

.checkout { 
  width: 100%; 
  padding: 14px; 
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white; 
  border: none; 
  border-radius: 12px; 
  font-weight: 800; 
  font-size: 16px;
  margin-top: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
  position: relative;
  overflow: hidden;
}

.checkout::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255,255,255,0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}

.checkout:hover::before {
  width: 300px;
  height: 300px;
}

.checkout:hover { 
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.checkout:active { 
  transform: translateY(0);
}

.checkout[disabled] { 
  opacity: 0.6; 
  cursor: not-allowed;
  transform: none;
}

.message { 
  margin-top: 12px; 
  padding: 10px;
  background: #d1fae5;
  color: #065f46; 
  border-radius: 8px;
  text-align: center;
  font-weight: 600;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.empty { 
  text-align: center; 
  padding: 40px 20px;
}

.empty-icon { 
  font-size: 64px; 
  margin-bottom: 16px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.empty-text { 
  color: #64748b; 
  font-weight: 600;
  font-size: 16px;
  margin-bottom: 8px;
}

.empty-hint { 
  color: #94a3b8; 
  font-size: 13px;
}

@media (max-width:900px) {
  .pos { flex-direction:column }
  .cart { width:100% }
}
</style>
