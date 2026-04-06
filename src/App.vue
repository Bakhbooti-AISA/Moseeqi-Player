<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow, LogicalSize } from "@tauri-apps/api/window";
import type { ResolvedTrack } from "./types";

// Components
import TitleBar from "./components/TitleBar.vue";
import UrlResolver from "./components/UrlResolver.vue";
import ArtFrame from "./components/ArtFrame.vue";
import PlayerControls from "./components/PlayerControls.vue";

const appWindow = getCurrentWindow();
const playerRef = ref<HTMLElement | null>(null);
const resolverRef = ref<any>(null);

// Audio State
const loading = ref(false);
const error = ref("");
const audioRef = ref<HTMLAudioElement | null>(null);
const currentTrack = ref<ResolvedTrack | null>(null);
const isPlaying = ref(false);
const currentTime = ref(0);
const duration = ref(0);
const volume = ref(0.8);

const hasTrack = () => !!currentTrack.value?.audioUrl;

// Dynamic Window Resizing
const resizeObserver = new ResizeObserver((entries) => {
  for (let entry of entries) {
    const { height } = entry.contentRect;
    const finalHeight = Math.min(Math.ceil(height) + 4, 900);
    appWindow.setSize(new LogicalSize(320, finalHeight));
  }
});

watch(playerRef, (el) => {
  if (el) resizeObserver.observe(el);
});

onBeforeUnmount(() => {
  resizeObserver.disconnect();
  if (audioRef.value) audioRef.value.pause();
});

// Actions
async function handleResolve(targetUrl: string) {
  loading.value = true;
  error.value = "";

  try {
    const response = await invoke<string>("resolve_track", { url: targetUrl });
    const data: ResolvedTrack = JSON.parse(response);
    currentTrack.value = data;
    currentTime.value = 0;
    duration.value = data.lengthSeconds || 0;

    if (audioRef.value) {
      audioRef.value.src = data.audioUrl;
      audioRef.value.volume = volume.value;
      audioRef.value.load();
    }
  } catch (err) {
    error.value = String(err);
    currentTrack.value = null;
    isPlaying.value = false;
  } finally {
    loading.value = false;
  }
}

function handleSeek(time: number) {
  if (audioRef.value) {
    audioRef.value.currentTime = time;
    currentTime.value = time;
  }
}

function handleVolumeChange(v: number) {
  volume.value = v;
  if (audioRef.value) audioRef.value.volume = v;
}

async function togglePlay() {
  const audio = audioRef.value;
  if (!audio || !hasTrack()) return;
  try {
    if (audio.paused) {
      await audio.play();
      isPlaying.value = true;
    } else {
      audio.pause();
      isPlaying.value = false;
    }
  } catch (err) {
    error.value = String(err);
  }
}

function skip(seconds: number) {
  const audio = audioRef.value;
  if (!audio) return;
  audio.currentTime = Math.max(0, Math.min(audio.currentTime + seconds, duration.value || audio.duration || 0));
}
</script>

<template>
  <div class="player-window" ref="playerRef">
    <TitleBar />

    <div class="left-panel panel">
      <UrlResolver ref="resolverRef" :loading="loading" :error="error" @resolve="handleResolve" />

      <ArtFrame :currentTrack="currentTrack" />

      <div class="meta-box">
        <h1 class="track-title">{{ currentTrack?.title || "Awaiting input..." }}</h1>
        <p class="track-author">
          {{ currentTrack?.author || "Paste a YouTube URL to connect to the stream" }}
        </p>
      </div>

      <PlayerControls
        :currentTime="currentTime"
        :duration="duration"
        :isPlaying="isPlaying"
        :volume="volume"
        :hasTrack="hasTrack()"
        @togglePlay="togglePlay"
        @skip="skip"
        @seek="handleSeek"
        @volumeChange="handleVolumeChange"
      />
    </div>

    <audio
      ref="audioRef"
      preload="metadata"
      @timeupdate="currentTime = audioRef?.currentTime || 0"
      @loadedmetadata="duration = audioRef?.duration || currentTrack?.lengthSeconds || 0"
      @play="isPlaying = true"
      @pause="isPlaying = false"
      @ended="isPlaying = false"
    />
  </div>
</template>

<style scoped>
:global(*) {
  box-sizing: border-box;
}

:global(html, body, #app) {
  margin: 0;
}

:global(body) {
  font-family: "Trebuchet MS", Verdana, Tahoma, sans-serif;
  background: transparent;
  color: #f8f3ff;
  overflow-y: auto;
  overflow-x: hidden;
  margin: 0;
}

/* Custom Lo-Fi Scrollbar */
:global(::-webkit-scrollbar) {
  width: 8px;
}
:global(::-webkit-scrollbar-track) {
  background: rgba(18, 10, 31, 1);
}
:global(::-webkit-scrollbar-thumb) {
  background: #ff3dbb;
  border: 2px solid #120b22;
}
:global(::-webkit-scrollbar-thumb:hover) {
  background: #ff6ec4;
}

.player-window {
  width: 100%;
  border: 2px solid #66f7ff;
  background: linear-gradient(180deg, rgba(18, 10, 31, 1), rgba(9, 9, 17, 1));
  box-shadow: 0 0 0 2px #ff3dbb;
  position: relative;
}

.panel {
  background: linear-gradient(180deg, rgba(24, 17, 37, 0.98), rgba(14, 12, 24, 0.98));
  box-shadow: inset 0 0 0 2px rgba(255, 61, 187, 0.22), 0 0 20px rgba(0, 255, 255, 0.08);
  padding: 14px;
  padding-top: 4px;
  position: relative;
}

.left-panel {
  display: flex;
  flex-direction: column;
}

.meta-box {
  margin-top: 14px;
  padding: 12px;
  border: 2px dashed #ff4db8;
  background: rgba(255, 255, 255, 0.02);
}

.track-title {
  margin: 0;
  color: #fff5a8;
  font-size: clamp(24px, 3vw, 34px);
  line-height: 1.05;
  text-shadow: 0 0 10px rgba(255, 230, 98, 0.18), 2px 2px 0 rgba(0, 0, 0, 0.35);
  word-break: break-word;
}

.track-author {
  margin: 10px 0 0;
  color: #bafcff;
  line-height: 1.5;
}
</style>