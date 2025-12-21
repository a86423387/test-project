<script setup>
import { ref, provide } from 'vue'
import LoginView from './components/LoginView.vue'
import ForgotPassword from './components/ForgotPassword.vue'
import MenuView from './components/MenuView.vue'
import AdminLayout from './components/AdminLayout.vue'
import useAuth from './composables/useAuth'

const { isLoggedIn } = useAuth()
const showLoginView = ref(false)
const showForgotPassword = ref(false)
const isBackendMode = ref(false)

const menuItems = ref([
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

provide('menuItems', menuItems)

function enterBackendMode() {
  if (!isLoggedIn.value) {
    showLoginView.value = true
    return
  }
  isBackendMode.value = true
}

function onLoginViewSuccess() {
  showLoginView.value = false
  isBackendMode.value = true
}

function onForgotPassword() {
  showLoginView.value = false
  showForgotPassword.value = true
}

function onBackToLogin() {
  showForgotPassword.value = false
  showLoginView.value = true
}

function onBackToMenu() {
  showLoginView.value = false
  showForgotPassword.value = false
}

function onLogout() {
  isBackendMode.value = false
}
</script>

<template>
  <!-- 後台管理系統 -->
  <AdminLayout v-if="isLoggedIn && isBackendMode" @exit="onLogout" />
  
  <!-- 忘記密碼頁面 -->
  <ForgotPassword v-else-if="showForgotPassword" @back="onBackToLogin" />
  
  <!-- 高質感登入頁面 -->
  <LoginView 
    v-else-if="showLoginView" 
    @success="onLoginViewSuccess"
    @forgot-password="onForgotPassword"
    @back="onBackToMenu"
  />

  <!-- 前台點餐系統 -->
  <div v-else class="app">
    <header class="header">
      <h1>🍽️ POS 點餐系統</h1>
      <nav class="nav">
        <button class="nav-btn backend" @click="enterBackendMode">
          🖥️ {{ isLoggedIn ? '進入後台' : '後台登入' }}
        </button>
      </nav>
    </header>

    <main class="main">
      <MenuView />
    </main>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
  background: #FFF8F0;
  min-height: 100vh;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: linear-gradient(135deg, #FF6B35 0%, #FFB800 100%);
  backdrop-filter: blur(10px);
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 20px rgba(255, 107, 53, 0.3);
}

.header h1 {
  color: white;
  font-size: 28px;
  font-weight: 800;
  text-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.nav {
  display: flex;
  gap: 12px;
}

.nav-btn {
  padding: 10px 24px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 15px;
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.nav-btn.active {
  background: white;
  color: #FF6B35;
  border-color: white;
  box-shadow: 0 4px 12px rgba(255, 255, 255, 0.4);
}

.nav-btn.backend {
  background: linear-gradient(135deg, #1A2332 0%, #3498DB 100%);
  border-color: rgba(52, 152, 219, 0.6);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}

.nav-btn.backend:hover {
  background: linear-gradient(135deg, #2C3E50 0%, #5DADE2 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(52, 152, 219, 0.4);
}

.main {
  flex: 1;
}
</style>
