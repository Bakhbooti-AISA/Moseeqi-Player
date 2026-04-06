<script setup lang="ts">
import { ref } from "vue";
import type { ResolvedTrack } from "../types";

defineProps<{
  currentTrack: ResolvedTrack | null;
}>();

const showArtwork = ref(true);
</script>

<template>
  <div class="art-frame" :class="{ 'collapsed': !showArtwork }" @click="showArtwork = !showArtwork">
    <template v-if="showArtwork">
      <img
        v-if="currentTrack?.thumbnail"
        :src="currentTrack.thumbnail"
        alt="Track artwork"
        class="artwork"
      />
      <div v-else class="artwork placeholder">
        <div class="placeholder-inner">
          <div class="cassette">♫</div>
          <div class="placeholder-text">NO SIGNAL</div>
        </div>
      </div>
    </template>
    <div v-else class="artwork-collapsed-hint">
      <span>[ CLICK TO RESTORE VISUALS ]</span>
    </div>

    <div class="scanlines"></div>
  </div>
</template>

<style scoped>
.art-frame {
  position: relative;
  aspect-ratio: 2 / 1;
  border: 3px solid #ffe762;
  background: linear-gradient(135deg, #1b1730, #0e0b18);
  overflow: hidden;
  box-shadow: inset 0 0 20px rgba(0, 255, 255, 0.08), 0 0 22px rgba(255, 230, 98, 0.15);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.art-frame.collapsed {
  aspect-ratio: auto;
  height: 24px;
  border-style: dashed;
  opacity: 0.6;
}

.artwork-collapsed-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #66f7ff;
  font-size: 10px;
  letter-spacing: 0.1em;
  font-family: "Courier New", monospace;
}

.art-frame:hover {
  filter: brightness(1.1);
}

.artwork {
  width: 100%;
  height: 100%;
  object-fit: cover;
  image-rendering: auto;
  filter: saturate(1.05) contrast(1.05);
}

.placeholder {
  display: grid;
  place-items: center;
  color: #9efcff;
  text-align: center;
}

.placeholder-inner {
  display: grid;
  gap: 10px;
}

.cassette {
  font-size: 72px;
  text-shadow: 0 0 12px rgba(0, 255, 255, 0.45), 0 0 20px rgba(255, 61, 187, 0.3);
}

.placeholder-text {
  font-size: 13px;
  letter-spacing: 0.18em;
  color: #ffe762;
}

.scanlines {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.06) 0,
    rgba(255, 255, 255, 0.06) 1px,
    transparent 2px,
    transparent 5px
  );
  opacity: 0.24;
}
</style>
