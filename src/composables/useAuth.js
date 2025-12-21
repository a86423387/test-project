import { ref, computed } from 'vue'

const currentUser = ref(null)

export default function useAuth() {
  const isLoggedIn = computed(() => !!currentUser.value)
  const isAdmin = computed(() => currentUser.value?.role === 'admin')

  function login(username, password = null) {
    // 如果只傳一個參數，視為已驗證成功
    if (password === null) {
      currentUser.value = { username, role: 'admin' }
      return true
    }
    
    // Simple demo auth - in production use real API
    if (username === 'admin' && password === '12345678') {
      currentUser.value = { username: 'admin', role: 'admin' }
      return true
    }
    return false
  }

  function logout() {
    currentUser.value = null
  }

  return {
    currentUser,
    isLoggedIn,
    isAdmin,
    login,
    logout
  }
}
