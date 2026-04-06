<script setup lang="ts">
import { ref, watch, nextTick } from "vue";

const props = defineProps<{
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  volume: number;
  hasTrack: boolean;
}>();

const emit = defineEmits<{
  (e: "togglePlay"): void;
  (e: "skip", s: number): void;
  (e: "seek", s: number): void;
  (e: "volumeChange", v: number): void;
}>();

const isEditingTime = ref(false);
const manualTimeInput = ref("");
const timeInputRef = ref<HTMLInputElement | null>(null);

const progressPercent = (t: number, d: number) => {
  if (!d) return 0;
  return (t / d) * 100;
};

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  const mins = Math.floor(value / 60);
  const secs = Math.floor(value % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function parseTime(input: string): number | null {
  const parts = input.split(":").map((p) => parseFloat(p));
  if (parts.length === 1 && !isNaN(parts[0])) return parts[0];
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return null;
}

function startEditingTime() {
  manualTimeInput.value = formatTime(props.currentTime);
  isEditingTime.value = true;
}

function commitManualTime() {
  const newTime = parseTime(manualTimeInput.value);
  if (newTime !== null) {
    emit("seek", Math.max(0, Math.min(newTime, props.duration)));
  }
  isEditingTime.value = false;
}

watch(isEditingTime, async (isEditing) => {
  if (isEditing) {
    await nextTick();
    timeInputRef.value?.focus();
  }
});
</script>

<template>
  <div class="panel-label">PLAYBACK DECK</div>

  <div class="time-row">
    <template v-if="isEditingTime">
      <input
        ref="timeInputRef"
        v-model="manualTimeInput"
        class="time-edit-input"
        @keydown.enter="commitManualTime"
        @blur="commitManualTime"
      />
    </template>
    <span v-else class="time-display clickable" @click="startEditingTime">
      {{ formatTime(currentTime) }}
    </span>
    <span>{{ formatTime(duration) }}</span>
  </div>

  <div class="progress-shell">
    <div class="progress-grid"></div>
    <div class="progress-fill" :style="{ width: `${progressPercent(currentTime, duration)}%` }"></div>
    <input
      class="seek-slider"
      type="range"
      min="0"
      :max="duration || 0"
      :value="currentTime"
      step="0.1"
      @input="(e) => emit('seek', Number((e.target as HTMLInputElement).value))"
      :disabled="!hasTrack"
    />
  </div>

  <div class="precision-row" v-if="hasTrack">
    <label class="micro-label">NUDGE / PRECISION</label>
    <div class="precision-shell">
      <div class="precision-ticks" :style="{ transform: `translateX(${-(currentTime * 100) % 40}px)` }"></div>
      <input
        class="precision-slider"
        type="range"
        :min="Math.max(0, currentTime - 30)"
        :max="Math.min(duration, currentTime + 30)"
        :value="currentTime"
        step="0.01"
        @input="(e) => emit('seek', Number((e.target as HTMLInputElement).value))"
      />
    </div>
    <div class="precision-labels">
      <span>-30s</span>
      <span>-15s</span>
      <span>0</span>
      <span>+15s</span>
      <span>+30s</span>
    </div>
  </div>


  <div class="button-row">
    <button class="action-btn" @click="emit('skip', -10)" :disabled="!hasTrack"><< REW</button>
    <button class="action-btn play" @click="emit('togglePlay')" :disabled="!hasTrack">
      {{ isPlaying ? "PAUSE" : "PLAY" }}
    </button>
    <button class="action-btn" @click="emit('skip', 10)" :disabled="!hasTrack">FF >></button>
  </div>

  <div class="volume-row">
    <label class="micro-label">VOLUME</label>
    <input
      class="volume-slider"
      type="range"
      min="0"
      max="1"
      step="0.01"
      :value="volume"
      @input="(e) => emit('volumeChange', Number((e.target as HTMLInputElement).value))"
    />
  </div>
</template>

<style scoped>
.panel-label {
  display: inline-block;
  margin-top: 12px;
  margin-bottom: 12px;
  padding: 4px 8px;
  background: var(--secondary);
  color: #19051b;
  font-weight: 800;
  font-size: 12px;
  letter-spacing: 0.08em;
  border: 2px solid var(--accent);
  box-shadow: 2px 2px 0 #19051b;
}

.time-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  color: #8efcff;
  font-family: "Courier New", monospace;
  font-size: 13px;
  height: 20px;
  align-items: center;
}

.time-display.clickable {
  cursor: pointer;
  padding: 2px 4px;
}

.time-display.clickable:hover {
  background: rgba(142, 252, 255, 0.1);
  text-decoration: underline;
}

.time-edit-input {
  background: transparent;
  border: none;
  border-bottom: 1px solid #ff3dbb;
  color: #ff3dbb;
  font-family: "Courier New", monospace;
  font-size: 13px;
  width: 60px;
  outline: none;
  padding: 0;
}

.progress-shell {
  position: relative;
  height: 28px;
  border: 2px solid #ffe762;
  background: #0b0d13;
  overflow: hidden;
}

.progress-grid {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
  background-size: 12px 12px;
}

.progress-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: linear-gradient(90deg, var(--primary), var(--secondary));
  box-shadow: 0 0 18px rgba(255, 61, 187, 0.25);
}

.seek-slider {
  position: absolute;
  inset: 0;
  width: 100%;
  margin: 0;
  appearance: none;
  background: transparent;
  cursor: pointer;
}

.seek-slider::-webkit-slider-runnable-track {
  height: 100%;
  background: transparent;
}

.seek-slider::-webkit-slider-thumb {
  appearance: none;
  width: 10px;
  height: 24px;
  margin-top: 2px;
  border: 2px solid #19051b;
  background: #ffffff;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.35);
}

.button-row {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 16px;
  flex-wrap: wrap;
}

.action-btn {
  border: 2px solid #ffe762;
  background: linear-gradient(180deg, #1d2940, #131b2d);
  color: #8dfcff;
  padding: 12px 10px;
  flex: 1;
  min-width: 0;
  font-weight: 800;
  letter-spacing: 0.05em;
  cursor: pointer;
  box-shadow: inset 2px 2px 0 rgba(255, 255, 255, 0.08), inset -2px -2px 0 rgba(0, 0, 0, 0.35),
    0 0 10px rgba(0, 255, 255, 0.08);
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.18);
  font-size: 11px;
}

.action-btn.play {
  background: linear-gradient(180deg, #ff4db8, #8f2fff);
  color: #fff6c4;
  flex: 1.5;
}

.action-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.action-btn:not(:disabled):hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
}

.volume-row {
  margin-top: 16px;
  display: grid;
  gap: 8px;
}

.micro-label {
  color: #ffe762;
  font-size: 11px;
  letter-spacing: 0.14em;
}

.volume-slider {
  width: 100%;
  appearance: none;
  height: 14px;
  border: 2px solid var(--primary);
  background: #0b0d13;
}

.volume-slider::-webkit-slider-runnable-track {
  height: 10px;
  background: linear-gradient(90deg, var(--primary), var(--secondary));
}

.volume-slider::-webkit-slider-thumb {
  appearance: none;
  width: 12px;
  height: 22px;
  margin-top: -6px;
  border: 2px solid #19051b;
  background: var(--accent);
}

.precision-row {
  margin-top: 12px;
  display: grid;
  gap: 4px;
}

.precision-shell {
  height: 14px;
  border: 1px solid #ff3dbb;
  background: #08090d;
  position: relative;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.precision-ticks {
  position: absolute;
  top: 0;
  bottom: 0;
  left: -40px;
  right: -40px;
  background-image: linear-gradient(90deg, rgba(102, 247, 255, 0.15) 1px, transparent 1px);
  background-size: 20px 100%;
  pointer-events: none;
}

.precision-slider {
  width: 100%;
  appearance: none;
  background: transparent;
  cursor: crosshair;
  height: 100%;
  margin: 0;
  z-index: 2;
}

.precision-slider::-webkit-slider-runnable-track {
  height: 1px;
  background: rgba(255, 61, 187, 0.4);
}

.precision-slider::-webkit-slider-thumb {
  appearance: none;
  width: 2px;
  height: 12px;
  margin-top: -6px;
  background: #ffffff;
  box-shadow: 0 0 8px #66f7ff;
}

.precision-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 4px;
}

.precision-labels span {
  font-size: 8px;
  color: rgba(142, 252, 255, 0.6);
  font-family: "Courier New", monospace;
}
</style>
