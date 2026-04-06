<script setup lang="ts">
import type { Playlist } from "../types";

defineProps<{
  playlists: Playlist[];
  activePlaylistId?: string | null;
  currentTrackUrl?: string | null;
}>();

defineEmits<{
  (e: "create"): void;
  (e: "delete", id: string): void;
  (e: "addCurrent", pId: string): void;
  (e: "play", p: Playlist, index?: number): void;
  (e: "removeTrack", pId: string, index: number): void;
}>();
</script>

<template>
  <div class="playlist-manager">
    <div class="manager-actions">
      <button class="action-btn" @click="$emit('create')">+ NEW PLAYLIST</button>
    </div>
    
    <div class="playlist-list">
      <div v-for="p in playlists" :key="p.id" class="playlist-group">
        <div :class="['playlist-item', { active: activePlaylistId === p.id }]">
          <div class="playlist-info" @click="$emit('play', p)">
            <span class="pl-name">
              <span v-if="activePlaylistId === p.id" class="playing-icon">▶</span>
              {{ p.name }}
            </span>
            <span class="pl-count">{{ p.urls.length }} tracks</span>
          </div>
          <div class="playlist-controls">
            <button v-if="currentTrackUrl" class="mini-btn add" title="Add current track" @click="$emit('addCurrent', p.id)">+</button>
            <button class="mini-btn del" @click="$emit('delete', p.id)">×</button>
          </div>
        </div>
        
        <!-- Track List View/Edit -->
        <div v-if="p.urls.length > 0" class="playlist-tracks">
          <div v-for="(url, idx) in p.urls" :key="idx" class="track-row">
            <span class="track-url" @click="$emit('play', p, idx)">{{ url }}</span>
            <button class="track-del" @click="$emit('removeTrack', p.id, idx)">×</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.playlist-manager {
  display: flex;
  flex-direction: column;
  gap: 15px;
  height: 100%;
  overflow: hidden;
}

.manager-actions .action-btn {
  width: 100%;
  background: var(--secondary);
  color: #fff;
  border: none;
  padding: 8px;
  font-weight: 800;
  cursor: pointer;
  font-size: 11px;
}

.playlist-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.playlist-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 8px 12px;
}

.playlist-item.active {
  background: rgba(102, 247, 255, 0.1);
  border-color: var(--primary);
}

.playlist-info {
  flex: 1;
  cursor: pointer;
  display: flex;
  flex-direction: column;
}

.pl-name {
  font-weight: 700;
  color: var(--primary);
  display: flex;
  align-items: center;
  gap: 6px;
}

.playing-icon {
  font-size: 10px;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0% { opacity: 0.3; }
  50% { opacity: 1; }
  100% { opacity: 0.3; }
}

.pl-count {
  font-size: 10px;
  opacity: 0.6;
}

.playlist-tracks {
  padding: 0 10px 10px 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: rgba(0, 0, 0, 0.2);
}

.track-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 9px;
  color: rgba(255, 255, 255, 0.5);
}

.track-url {
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.track-url:hover { color: var(--primary); text-decoration: underline; }

.track-del {
  background: none;
  border: none;
  color: #ff667e;
  cursor: pointer;
  padding: 0 4px;
}

.playlist-controls {
  display: flex;
  gap: 8px;
}

.mini-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: #fff;
  width: 24px;
  height: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.mini-btn.add { color: var(--primary); }
.mini-btn.del { color: #ff667e; }

.mini-btn:hover { background: rgba(255, 255, 255, 0.2); }
</style>
