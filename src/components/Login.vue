<template>
  <div class="login-overlay">
    <div class="login-card">
      <button class="close-btn" @click="emit('cancel')" title="返回菜單">✕</button>
      <h2>🔐 管理員登入</h2>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label>帳號</label>
          <input v-model="username" type="text" placeholder="請輸入帳號" required />
        </div>
        <div class="form-group">
          <label>密碼</label>
          <input v-model="password" type="password" placeholder="請輸入密碼" required />
        </div>
        <div v-if="error" class="error">{{ error }}</div>
        <button type="submit" class="login-btn">登入</button>
        <button type="button" class="cancel-btn" @click="emit('cancel')">返回菜單</button>
        <div class="hint">提示：帳號 admin / 密碼 admin123</div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import useAuth from '../composables/useAuth'

const emit = defineEmits(['success', 'cancel'])
const { login } = useAuth()

const username = ref('')
const password = ref('')
const error = ref('')

function handleLogin() {
  error.value = ''
  const success = login(username.value, password.value)
  if (success) {
    emit('success')
  } else {
    error.value = '帳號或密碼錯誤'
  }
}
</script>

<style scoped>
.login-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.login-card {
  background: white;
  padding: 40px;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  width: 100%;
  max-width: 400px;
  animation: slideUp 0.4s ease;
  position: relative;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

.login-card h2 {
  margin: 0 0 24px 0;
  font-size: 24px;
  font-weight: 800;
  color: #1e293b;
  text-align: center;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #475569;
  font-size: 14px;
}

.form-group input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  transition: all 0.2s ease;
  font-family: inherit;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.error {
  background: #fee2e2;
  color: #991b1b;
  padding: 10px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
  text-align: center;
}

.login-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.login-btn:active {
  transform: translateY(0);
}

.cancel-btn {
  width: 100%;
  padding: 12px;
  background: #f1f5f9;
  color: #475569;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 8px;
}

.cancel-btn:hover {
  background: #e2e8f0;
  border-color: #cbd5e1;
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f1f5f9;
  color: #64748b;
  border: none;
  cursor: pointer;
  font-size: 18px;
  font-weight: 700;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: #e2e8f0;
  color: #475569;
  transform: rotate(90deg);
}

.hint {
  margin-top: 16px;
  text-align: center;
  font-size: 12px;
  color: #94a3b8;
}
</style>
