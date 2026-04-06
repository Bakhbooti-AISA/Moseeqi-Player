<script setup lang="ts">
import { getCurrentWindow } from "@tauri-apps/api/window";

const appWindow = getCurrentWindow();
defineEmits(["toggleSettings"]);
</script>

<template>
  <div class="titlebar" data-tauri-drag-region>
    <div class="titlebar-left" data-tauri-drag-region>
      <span class="led"></span>
      <span class="window-title" data-tauri-drag-region>MOSEEQI PLAYER</span>
    </div>
    <div class="window-actions">
      <button class="window-btn settings" title="Settings" @click="$emit('toggleSettings')">⚙</button>
      <button class="window-btn" @click="appWindow.minimize()">_</button>
      <button class="window-btn close" @click="appWindow.close()">×</button>
    </div>
  </div>
</template>

<style scoped>
.titlebar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  background: linear-gradient(90deg, var(--primary), var(--secondary));
  color: #120417;
  border-bottom: 3px solid #160b26;
  font-weight: bold;
  text-shadow: 1px 1px 0 rgba(255, 255, 255, 0.35);
}

.titlebar-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.led {
  width: 10px;
  height: 10px;
  background: #56ff87;
  border-radius: 50%;
  box-shadow: 0 0 8px #56ff87;
}

.window-title {
  letter-spacing: 0.08em;
  font-size: 13px;
}

.window-actions {
  display: flex;
  gap: 6px;
}

.window-btn {
  border: 2px solid #160b26;
  background: var(--accent);
  color: #160b26;
  min-width: 28px;
  height: 24px;
  font-weight: bold;
  cursor: default;
  box-shadow: inset -2px -2px 0 rgba(0, 0, 0, 0.2), inset 2px 2px 0 rgba(255, 255, 255, 0.35);
}

.window-btn.close {
  background: #ff667e;
}

.window-btn.settings {
  background: var(--primary);
  font-size: 14px;
}

.window-btn:hover {
  filter: brightness(1.15);
}
</style>
