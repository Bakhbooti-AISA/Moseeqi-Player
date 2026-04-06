<script setup lang="ts">
import { ref } from "vue";
import type { Playlist, ResolvedTrack } from "../types";
import ThemePicker from "./ThemePicker.vue";
import PlaylistManager from "./PlaylistManager.vue";

defineProps<{
  show: boolean;
  themes: { id: string, name: string, primary: string, secondary: string }[];
  currentTheme: string;
  playlists: Playlist[];
  activePlaylistId?: string | null;
  currentTrack?: ResolvedTrack | null;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "setTheme", id: string): void;
  (e: "createPlaylist"): void;
  (e: "deletePlaylist", id: string): void;
  (e: "addToPlaylist", pId: string, url: string): void;
  (e: "playPlaylist", p: Playlist, index?: number): void;
  (e: "removeTrack", pId: string, index: number): void;
}>();

const activeTab = ref("themes");
</script>

<template>
  <Transition name="fade">
    <div v-if="show" class="settings-overlay">
      <div class="settings-header">
        <div class="settings-tabs">
          <button
            :class="['tab-btn', { active: activeTab === 'themes' }]"
            @click="activeTab = 'themes'"
          >
            THEMES
          </button>
          <button
            :class="['tab-btn', { active: activeTab === 'playlists' }]"
            @click="activeTab = 'playlists'"
          >
            PLAYLISTS
          </button>
        </div>
        <button class="close-settings" @click="$emit('close')">×</button>
      </div>

      <div class="settings-content">
        <ThemePicker
          v-if="activeTab === 'themes'"
          :themes="themes"
          :currentTheme="currentTheme"
          @selectTheme="$emit('setTheme', $event)"
        />

        <PlaylistManager
          v-if="activeTab === 'playlists'"
          :playlists="playlists"
          :activePlaylistId="activePlaylistId"
          :currentTrackUrl="currentTrack?.originalUrl"
          @create="$emit('createPlaylist')"
          @delete="$emit('deletePlaylist', $event)"
          @addCurrent="$emit('addToPlaylist', $event, currentTrack!.originalUrl)"
          @play="(p, idx) => $emit('playPlaylist', p, idx)"
          @removeTrack="(pId, idx) => $emit('removeTrack', pId, idx)"
        />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.settings-overlay {
  position: absolute;
  inset: 0;
  z-index: 100;
  background: rgba(18, 10, 31, 0.95);
  backdrop-filter: blur(4px);
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--primary);
}

.settings-tabs {
  display: flex;
  gap: 10px;
}

.tab-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.4);
  padding: 10px 5px;
  cursor: pointer;
  font-weight: 800;
  font-family: inherit;
  font-size: 12px;
  border-bottom: 2px solid transparent;
}

.tab-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

.close-settings {
  background: none;
  border: none;
  color: #ff667e;
  font-size: 24px;
  cursor: pointer;
}

.settings-content {
  flex: 1;
  overflow-y: auto;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
