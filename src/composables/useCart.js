import { reactive, computed } from 'vue'

const cartState = reactive({ items: [] })

export default function useCart() {
  function find(id) {
    return cartState.items.find((i) => i.id === id)
  }

  function addItem(item) {
    const existing = find(item.id)
    if (existing) {
      existing.qty += 1
    } else {
      cartState.items.push({ ...item, qty: 1 })
    }
  }

  function removeItem(id) {
    const idx = cartState.items.findIndex((i) => i.id === id)
    if (idx >= 0) cartState.items.splice(idx, 1)
  }

  function setQty(id, qty) {
    const cur = find(id)
    if (!cur) return
    const q = Math.floor(Number(qty) || 0)
    if (q <= 0) {
      removeItem(id)
    } else {
      cur.qty = q
    }
  }

  function increment(id, step = 1) {
    const cur = find(id)
    if (cur) cur.qty += step
  }

  function decrement(id, step = 1) {
    const cur = find(id)
    if (cur) {
      cur.qty -= step
      if (cur.qty <= 0) removeItem(id)
    }
  }

  function clearCart() {
    cartState.items.length = 0
  }

  const total = computed(() => cartState.items.reduce((s, i) => s + i.price * i.qty, 0))

  return { cart: cartState, addItem, removeItem, setQty, increment, decrement, clearCart, total }
}
