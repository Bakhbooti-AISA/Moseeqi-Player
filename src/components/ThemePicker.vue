<script setup lang="ts">
defineProps<{
  themes: { id: string, name: string, primary: string, secondary: string }[];
  currentTheme: string;
}>();

defineEmits<{
  (e: "selectTheme", id: string): void;
}>();
</script>

<template>
  <div class="theme-grid">
    <button
      v-for="t in themes"
      :key="t.id"
      :class="['theme-btn', { active: currentTheme === t.id }]"
      @click="$emit('selectTheme', t.id)"
    >
      <div class="theme-preview" :style="{ background: `linear-gradient(45deg, ${t.primary}, ${t.secondary})` }"></div>
      {{ t.name }}
    </button>
  </div>
</template>

<style scoped>
.theme-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr 1fr;
}

.theme-btn {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid transparent;
  color: #fff;
  cursor: pointer;
  font-family: inherit;
  font-size: 11px;
  transition: all 0.2s;
}

.theme-btn.active {
  border-color: var(--primary);
  background: rgba(102, 247, 255, 0.1);
}

.theme-preview {
  width: 100%;
  aspect-ratio: 16/9;
  border: 1px solid rgba(255, 255, 255, 0.2);
}
</style>
