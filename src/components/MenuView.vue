<template>
  <div class="menu-view-wrapper">
    <TableSelector 
      v-if="!tableOrder.currentTable" 
      @select="selectTable"
    />
    
    <div v-else class="menu-view">
      <CategorySidebar 
        v-model="activeCategory"
        :categories="categories"
        class="sidebar"
      />
      
      <section class="dishes-section">
        <h2 class="section-title">{{ activeCategory }}</h2>
        <div class="dishes-grid">
          <DishCard
            v-for="item in filteredItems"
            :key="item.id"
            :dish="item"
            :in-cart="isInCart(item.id)"
            @click="openDishModal(item)"
          />
        </div>
      </section>
      
      <OrderSummary
        :table-number="currentTableNumber"
        :items="currentOrderItems"
        :submitting="submitting"
        @change-table="changeTable"
        @remove="removeOrderItem"
        @update-qty="updateOrderQty"
        @submit="submitOrder"
        class="order-summary"
      />
      
      <DishModal
        v-if="selectedDish"
        :dish="selectedDish"
        @close="selectedDish = null"
        @add="addDishToOrder"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject } from 'vue'
import TableSelector from './TableSelector.vue'
import CategorySidebar from './CategorySidebar.vue'
import DishCard from './DishCard.vue'
import OrderSummary from './OrderSummary.vue'
import DishModal from './DishModal.vue'
import useTableOrder from '../composables/useTableOrder'

const items = inject('menuItems')
const tableOrder = useTableOrder()

const activeCategory = ref('全部')
const selectedDish = ref(null)
const submitting = ref(false)

// 確保正確解包 orderItems
const currentOrderItems = computed(() => tableOrder.orderItems.value || [])
const currentTableNumber = computed(() => tableOrder.currentTable.value)

const categories = computed(() => {
  const catSet = new Set()
  items.value.forEach(item => {
    if (item.category) catSet.add(item.category)
  })
  
  const result = [{ id: '全部', name: '全部', icon: '🍴' }]
  catSet.forEach(cat => {
    // 提取 emoji 和文字，例如 "☕ 咖啡" -> icon: "☕", name: "咖啡"
    const match = cat.match(/([\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}])/u)
    const icon = match ? match[0] : '🍽️'
    const name = cat.replace(/([\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}])/gu, '').trim()
    result.push({ id: cat, name: name || cat, icon: icon })
  })
  return result
})

const filteredItems = computed(() => {
  if (activeCategory.value === '全部') {
    return items.value
  }
  return items.value.filter(item => item.category === activeCategory.value)
})

function isInCart(dishId) {
  return tableOrder.orderItems.value.some(item => item.id === dishId)
}

function selectTable(tableNum) {
  tableOrder.selectTable(tableNum)
}

function changeTable() {
  if (tableOrder.orderItems.length > 0) {
    if (confirm('切換桌號將清空當前訂單，確定要繼續嗎？')) {
      tableOrder.clearOrder()
      tableOrder.currentTable.value = null
    }
  } else {
    tableOrder.currentTable.value = null
  }
}

function openDishModal(dish) {
  selectedDish.value = {
    ...dish,
    fullDesc: dish.desc || '美味佳餚，值得品嚐。',
    customizations: [
      {
        id: 'spice',
        label: '辣度',
        type: 'radio',
        options: [
          { value: 'none', label: '不辣' },
          { value: 'mild', label: '微辣', price: 0 },
          { value: 'medium', label: '中辣', price: 0 },
          { value: 'hot', label: '大辣', price: 0 }
        ]
      },
      {
        id: 'addons',
        label: '加料',
        type: 'checkbox',
        options: [
          { value: 'egg', label: '加蛋', price: 10 },
          { value: 'cheese', label: '加起司', price: 15 },
          { value: 'bacon', label: '加培根', price: 20 }
        ]
      }
    ]
  }
}

function addDishToOrder({ dish, customizations, quantity }) {
  tableOrder.addToOrder(dish, customizations, quantity)
}

function removeOrderItem(orderItemId) {
  tableOrder.removeItem(orderItemId)
}

function updateOrderQty(orderItemId, newQty) {
  if (newQty < 1) {
    removeOrderItem(orderItemId)
  } else {
    tableOrder.updateQuantity(orderItemId, newQty)
  }
}

async function submitOrder() {
  submitting.value = true
  try {
    await tableOrder.submitOrder()
    alert('訂單已送出！')
    tableOrder.clearOrder()
    tableOrder.currentTable.value = null
  } catch (err) {
    alert('送出訂單失敗: ' + err.message)
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');

.menu-view-wrapper {
  min-height: 100vh;
  background: #FFF8F0;
}

.menu-view {
  display: flex;
  min-height: 100vh;
  background: #FFF8F0;
  font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
}

.sidebar {
  width: 30%;
  height: 100vh;
  overflow-y: auto;
  position: sticky;
  top: 0;
}

.dishes-section {
  width: 45%;
  padding: 24px;
  overflow-y: auto;
}

.section-title {
  margin: 0 0 24px 0;
  font-size: 32px;
  font-weight: 800;
  color: #5D4E37;
}

.dishes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
  padding-bottom: 40px;
}

.order-summary {
  width: 25%;
  height: 100vh;
  position: sticky;
  top: 0;
  overflow-y: auto;
}
</style>
