<template>
    <section class="photo-strip">
        <div :class="['strip-track', { ready }]">
            <a
                v-for="item in photos"
                :key="item.id"
                class="strip-photo"
                :href="withBase(`/gallery/?album=${item.album}`)"
                :title="albumTitle(item.album)"
                :style="{ aspectRatio: ratioOf(item) }"
            >
                <img :src="url(item.thumbnailSrc || item.src)" :alt="item.alt" loading="lazy" decoding="async" />
            </a>
        </div>
        <a class="strip-more" :href="withBase('/gallery/')">See all {{ total }} photos in {{ albumCount }} albums →</a>
    </section>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { withBase } from "vuepress/client";
import { galleryAlbums, galleryItems } from "../data/gallery-data";

const props = defineProps({
    count: { type: Number, default: 10 },
});

const url = (path) => (path && path.startsWith("/") ? withBase(path) : path);
const total = galleryItems.length;
const albumCount = galleryAlbums.length;

// A random mix on every visit: shuffle each album, then take one photo from
// each album in turn so the row never shows only one style.
function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function mixedPick(count) {
    const groups = shuffle(galleryAlbums.map((album) => shuffle(galleryItems.filter((item) => item.album === album.id))));
    const picked = [];
    while (picked.length < count && groups.some((group) => group.length)) {
        for (const group of groups) {
            if (group.length && picked.length < count) {
                picked.push(group.shift());
            }
        }
    }
    return picked;
}

// The built page shows the first photos; the random mix replaces them once the page loads.
const photos = ref(galleryItems.slice(0, props.count));
const ready = ref(false);

onMounted(() => {
    photos.value = mixedPick(props.count);
    ready.value = true;
});

function ratioOf(item) {
    const ratio = item.width && item.height ? item.width / item.height : 3 / 2;
    return String(Math.min(Math.max(ratio, 0.6), 1.8));
}

function albumTitle(id) {
    return galleryAlbums.find((album) => album.id === id)?.title || "";
}
</script>

<style scoped>
.photo-strip {
    margin: 12px 0 8px;
}

.strip-track {
    display: flex;
    gap: 10px;
    overflow-x: auto;
    padding-bottom: 8px;
    scroll-snap-type: x proximity;
    opacity: 0;
    transition: opacity 0.4s ease;
}

.strip-track.ready {
    opacity: 1;
}

.strip-photo {
    flex: 0 0 auto;
    height: 220px;
    border-radius: 10px;
    overflow: hidden;
    background: rgba(153, 153, 153, 0.15);
    scroll-snap-align: start;
}

.strip-photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.3s ease;
}

.strip-photo:hover img {
    transform: scale(1.04);
}

.strip-more {
    display: inline-block;
    margin-top: 6px;
    font-size: 0.95rem;
}

@media (max-width: 640px) {
    .strip-photo {
        height: 160px;
    }
}
</style>
