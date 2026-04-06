<script setup lang="ts">
import { ref, watch, nextTick } from "vue";

defineProps<{
  loading: boolean;
  error: string;
}>();

const emit = defineEmits<{
  (e: "resolve", url: string): void;
}>();

const url = ref("");
const showUrlInput = ref(false);
const urlInputRef = ref<HTMLInputElement | null>(null);

watch(showUrlInput, async (isShowing) => {
  if (isShowing) {
    await nextTick();
    urlInputRef.value?.focus();
  }
});

function handleResolve() {
  if (url.value.trim()) {
    emit("resolve", url.value.trim());
  }
}

defineExpose({
  close: () => (showUrlInput.value = false),
});
</script>

<template>
  <div class="panel-label clickable" @click="showUrlInput = !showUrlInput">
    {{ showUrlInput ? "CLOSE RESOLVER ×" : "NOW PLAYING ▾" }}
  </div>

  <div v-if="showUrlInput" class="url-dropdown meta-box">
    <div class="url-stack">
      <label class="micro-label">CONNECT TO STREAM</label>
      <input
        v-model="url"
        type="text"
        class="url-input"
        placeholder="Paste YouTube URL..."
        @keydown.enter="handleResolve"
        ref="urlInputRef"
      />

      <button class="action-btn primary" @click="handleResolve" :disabled="loading">
        {{ loading ? "DECODING..." : "LOAD STREAM" }}
      </button>
    </div>
    <div v-if="error" class="error-box">
      ERROR:// {{ error }}
    </div>
  </div>
</template>

<style scoped>
.panel-label {
  display: inline-block;
  margin-top: 12px;
  margin-bottom: 12px;
  padding: 4px 8px;
  background: #ff3dbb;
  color: #19051b;
  font-weight: 800;
  font-size: 12px;
  letter-spacing: 0.08em;
  border: 2px solid #ffd95a;
  box-shadow: 2px 2px 0 #19051b;
}

.panel-label.clickable {
  cursor: pointer;
  transition: transform 0.1s, box-shadow 0.1s;
}

.panel-label.clickable:hover {
  filter: brightness(1.1);
  transform: translate(-1px, -1px);
  box-shadow: 3px 3px 0 #19051b;
}

.panel-label.clickable:active {
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0 #19051b;
}

.meta-box {
  margin-top: 14px;
  padding: 12px;
  border: 2px dashed #ff4db8;
  background: rgba(255, 255, 255, 0.02);
}

.url-dropdown {
  margin-bottom: 18px;
  border-style: solid;
  border-color: #ffd95a;
  animation: slideDown 0.2s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.url-stack {
  display: grid;
  gap: 10px;
}

.micro-label {
  color: #ffe762;
  font-size: 11px;
  letter-spacing: 0.14em;
}

.url-input {
  width: 100%;
  padding: 14px 12px;
  background: #0b0d13;
  color: #8dfcff;
  border: 2px solid #66f7ff;
  outline: none;
  box-shadow: inset 0 0 0 2px rgba(255, 61, 187, 0.2), 0 0 12px rgba(0, 255, 255, 0.08);
  font-family: "Courier New", monospace;
  font-size: 14px;
}

.url-input::placeholder {
  color: #6db9bc;
}

.action-btn {
  border: 2px solid #ffe762;
  background: linear-gradient(180deg, #1d2940, #131b2d);
  color: #8dfcff;
  padding: 12px 10px;
  font-weight: 800;
  letter-spacing: 0.05em;
  cursor: pointer;
  box-shadow: inset 2px 2px 0 rgba(255, 255, 255, 0.08), inset -2px -2px 0 rgba(0, 0, 0, 0.35),
    0 0 10px rgba(0, 255, 255, 0.08);
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.18);
  font-size: 13px;
}

.action-btn.primary {
  background: linear-gradient(180deg, #ff4db8, #8f2fff);
  color: #fff6c4;
}

.error-box {
  margin-top: 12px;
  padding: 10px;
  border: 2px solid #ff667e;
  background: rgba(255, 58, 92, 0.08);
  color: #ff95a7;
  font-family: "Courier New", monospace;
  font-size: 13px;
}
</style>
