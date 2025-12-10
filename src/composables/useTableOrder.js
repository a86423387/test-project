import { ref, computed } from 'vue'

const currentTable = ref(null)
const orderItems = ref([])

export default function useTableOrder() {
  const hasTable = computed(() => !!currentTable.value)
  const itemCount = computed(() => orderItems.value.reduce((sum, item) => sum + item.quantity, 0))
  const totalAmount = computed(() => orderItems.value.reduce((sum, item) => sum + (item.price * item.quantity), 0))

  function selectTable(tableNumber) {
    currentTable.value = tableNumber
    orderItems.value = []
  }

  function addToOrder(dish, customizations = {}, quantity = 1) {
    const existingIndex = orderItems.value.findIndex(
      item => item.id === dish.id && JSON.stringify(item.customizations) === JSON.stringify(customizations)
    )

    if (existingIndex >= 0) {
      orderItems.value[existingIndex].quantity += quantity
    } else {
      orderItems.value.push({
        ...dish,
        customizations,
        quantity,
        orderItemId: Date.now() + Math.random()
      })
    }
  }

  function updateQuantity(orderItemId, quantity) {
    const item = orderItems.value.find(i => i.orderItemId === orderItemId)
    if (item) {
      if (quantity <= 0) {
        removeItem(orderItemId)
      } else {
        item.quantity = quantity
      }
    }
  }

  function removeItem(orderItemId) {
    const index = orderItems.value.findIndex(i => i.orderItemId === orderItemId)
    if (index >= 0) {
      orderItems.value.splice(index, 1)
    }
  }

  function clearOrder() {
    orderItems.value = []
  }

  function submitOrder() {
    // 這裡可以串接後端 API
    const order = {
      tableNumber: currentTable.value,
      items: orderItems.value,
      total: totalAmount.value,
      timestamp: new Date().toISOString()
    }
    console.log('提交訂單:', order)
    return order
  }

  function changeTable() {
    currentTable.value = null
    orderItems.value = []
  }

  return {
    currentTable,
    orderItems,
    hasTable,
    itemCount,
    totalAmount,
    selectTable,
    addToOrder,
    updateQuantity,
    removeItem,
    clearOrder,
    submitOrder,
    changeTable
  }
}
