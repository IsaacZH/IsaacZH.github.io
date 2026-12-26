<template>
    <section class="gallery-shell">
        <div v-if="albums.length > 1" class="albums" aria-label="Albums">
            <button
                v-for="album in albums"
                :key="album.id"
                type="button"
                :class="['album-card', { active: selectedAlbum === album.id }]"
                :aria-pressed="selectedAlbum === album.id"
                @click="selectAlbum(album.id)"
            >
                <img :src="url(album.coverSrc)" :alt="album.title" loading="lazy" decoding="async" />
                <span class="album-shade" />
                <span class="album-text">
                    <span class="album-title">{{ album.title }}</span>
                    <span class="album-meta">{{ album.count }} {{ album.count === 1 ? "photo" : "photos" }}<template v-if="album.years.length"> · {{ yearRange(album.years) }}</template></span>
                </span>
            </button>
        </div>

        <div v-if="currentAlbum" class="album-header">
            <button type="button" class="back-link" @click="selectAlbum(null)">← All photos</button>
            <h2>{{ currentAlbum.title }}</h2>
            <p v-if="currentAlbum.description">{{ currentAlbum.description }}</p>
        </div>

        <div class="toolbar">
            <div v-if="tagFilters.length" class="categories" role="tablist" aria-label="Image tags">
                <button
                    :class="['category-button', { active: selectedTags.length === 0 }]"
                    role="tab"
                    :aria-selected="selectedTags.length === 0"
                    @click="clearTagFilters"
                >
                    All
                </button>
                <button
                    v-for="option in visibleTagOptions"
                    :key="option.tag"
                    :class="['category-button', { active: selectedTags.includes(option.tag) }]"
                    role="tab"
                    :aria-selected="selectedTags.includes(option.tag)"
                    @click="toggleTag(option.tag)"
                >
                    {{ option.tag }}
                    <span class="tag-count">{{ option.count }}</span>
                </button>

                <button
                    v-if="tagFilters.length > maxVisibleTags"
                    class="category-button ghost"
                    role="tab"
                    :aria-selected="tagsExpanded"
                    @click="tagsExpanded = !tagsExpanded"
                >
                    {{ tagsExpanded ? 'Less' : `More (${tagFilters.length - maxVisibleTags})` }}
                </button>
            </div>

            <div class="controls">
                <input
                    v-model.trim="searchQuery"
                    type="search"
                    class="search-input"
                    placeholder="Search by title, tag, or facet"
                    aria-label="Search images"
                />
                <select v-model="selectedYear" class="sort-select" aria-label="Filter by year">
                    <option value="All">All years</option>
                    <option v-for="year in yearFilters" :key="year" :value="String(year)">
                        {{ year }}
                    </option>
                </select>
                <select v-model="selectedMedium" class="sort-select" aria-label="Filter by medium">
                    <option value="all">All medium</option>
                    <option value="digital">Digital</option>
                    <option value="film">Film</option>
                </select>
                <select v-model="selectedTone" class="sort-select" aria-label="Filter by tone">
                    <option value="all">Color &amp; B&amp;W</option>
                    <option value="color">Color</option>
                    <option value="bw">B&amp;W</option>
                </select>
                <select v-model="sortBy" class="sort-select" aria-label="Sort images">
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                    <option value="title">Title</option>
                </select>
            </div>
        </div>

        <div class="result-meta">
            <span>{{ filteredItems.length }} photos</span>
            <span v-if="searchQuery">for "{{ searchQuery }}"</span>
            <span v-if="selectedTags.length">tags {{ selectedTags.join(', ') }}</span>
            <span v-if="selectedYear !== 'All'">year {{ selectedYear }}</span>
            <span v-if="selectedMedium !== 'all'">{{ selectedMedium }}</span>
            <span v-if="selectedTone !== 'all'">{{ selectedTone === 'bw' ? 'B&amp;W' : 'Color' }}</span>
        </div>

        <div ref="gridEl" class="gallery-grid" :style="{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }">
            <div v-for="(column, columnIndex) in columns" :key="columnIndex" class="gallery-column">
                <button
                    v-for="entry in column"
                    :key="entry.item.id"
                    class="gallery-item"
                    type="button"
                    :style="{ aspectRatio: `${entry.ratio}` }"
                    @click="openPreview(entry.index)"
                >
                    <img
                        :src="url(entry.item.thumbnailSrc || entry.item.src)"
                        :alt="entry.item.alt"
                        loading="lazy"
                        decoding="async"
                        @load="rememberRatio(entry.item.id, $event)"
                    />
                </button>
            </div>
        </div>

        <div v-if="hasMore" class="load-more-wrap">
            <button type="button" class="load-more" @click.stop.prevent="loadMore">Load more</button>
        </div>
    </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import PhotoSwipeLightbox from "photoswipe/lightbox";
import { withBase } from "vuepress/client";
import "photoswipe/style.css";
import { galleryAlbums, galleryConfig, galleryItems } from "../data/gallery-data";

const items = galleryItems;
const url = (path) => (path && path.startsWith("/") ? withBase(path) : path);
const albums = galleryAlbums;
const albumIds = new Set(albums.map((album) => album.id));

const selectedAlbum = ref(null);
const currentAlbum = computed(() => albums.find((album) => album.id === selectedAlbum.value) || null);

const gridEl = ref(null);
const columnCount = ref(3);
const thumbRatioById = ref({});
let resizeObserver = null;

const selectedTags = ref([]);
const selectedYear = ref("All");
const selectedMedium = ref("all");
const selectedTone = ref("all");
const searchQuery = ref("");
const sortBy = ref("newest");
const pageSize = galleryConfig.defaultPageSize;
const visibleCount = ref(pageSize);
const maxVisibleTags = 12;
const tagsExpanded = ref(false);

const HASH_PREFIX = "#/gallery/";

const lightbox = ref(null);
const pendingOpenIndex = ref(null);
const imageSizeById = ref({});

const itemsInAlbum = computed(() =>
    selectedAlbum.value ? items.filter((item) => item.album === selectedAlbum.value) : items
);

const tagFilters = computed(() => {
    const tagCountMap = new Map();
    for (const item of itemsInAlbum.value) {
        for (const tag of item.tags) {
            // Albums already have their own cards, so their names are not repeated as tags.
            if (albumIds.has(tag)) {
                continue;
            }
            tagCountMap.set(tag, (tagCountMap.get(tag) || 0) + 1);
        }
    }

    return Array.from(tagCountMap.entries())
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
});

const visibleTagOptions = computed(() => {
    if (tagsExpanded.value) {
        return tagFilters.value;
    }
    return tagFilters.value.slice(0, maxVisibleTags);
});

const yearFilters = computed(() => {
    const values = new Set(itemsInAlbum.value.map((item) => item.requiredMeta.year));
    return Array.from(values).sort((a, b) => b - a);
});

const filteredItems = computed(() => {
    const query = searchQuery.value.toLowerCase();

    const flattenFacets = (facets) => {
        if (!facets || typeof facets !== "object") {
            return "";
        }

        return Object.entries(facets)
            .flatMap(([group, values]) => [group, ...(Array.isArray(values) ? values : String(values).split(","))])
            .join(" ")
            .toLowerCase();
    };

    let list = itemsInAlbum.value.filter((item) => {
        const byTag =
            selectedTags.value.length === 0 || selectedTags.value.some((tag) => item.tags.includes(tag));
        const byYear = selectedYear.value === "All" || String(item.requiredMeta.year) === selectedYear.value;
        const byMedium = selectedMedium.value === "all" || item.requiredMeta.medium === selectedMedium.value;
        const byTone = selectedTone.value === "all" || (item.requiredMeta.tone || "color") === selectedTone.value;

        if (!query) {
            return byTag && byYear && byMedium && byTone;
        }

        const searchable = [
            item.alt,
            item.requiredMeta.year,
            item.requiredMeta.medium,
            item.tags.join(" "),
            flattenFacets(item.facets),
        ]
            .join(" ")
            .toLowerCase();

        return byTag && byYear && byMedium && byTone && searchable.includes(query);
    });

    list = [...list].sort((a, b) => {
        if (sortBy.value === "title") {
            return a.alt.localeCompare(b.alt);
        }

        const aTime = new Date(a.createdAt).getTime();
        const bTime = new Date(b.createdAt).getTime();

        if (sortBy.value === "oldest") {
            return aTime - bTime;
        }

        return bTime - aTime;
    });

    return list;
});

const visibleItems = computed(() => filteredItems.value.slice(0, visibleCount.value));
const hasMore = computed(() => visibleItems.value.length < filteredItems.value.length);

function ratioOf(item) {
    const remembered = thumbRatioById.value[item.id];
    if (remembered) {
        return remembered;
    }
    return item.width && item.height ? item.width / item.height : 3 / 2;
}

// Masonry: place each photo, in order, in the shortest column.
const columns = computed(() => {
    const count = columnCount.value;
    const output = Array.from({ length: count }, () => []);
    const heights = new Array(count).fill(0);

    visibleItems.value.forEach((item, index) => {
        const ratio = ratioOf(item);
        let target = 0;
        for (let i = 1; i < count; i += 1) {
            if (heights[i] < heights[target] - 0.01) {
                target = i;
            }
        }
        output[target].push({ item, index, ratio });
        heights[target] += 1 / ratio;
    });

    return output;
});

function updateColumnCount() {
    const width = gridEl.value?.clientWidth || (typeof window !== "undefined" ? window.innerWidth : 1100);
    columnCount.value = width >= 900 ? 3 : width >= 560 ? 2 : 1;
}

function yearRange(years) {
    if (!years.length) {
        return "";
    }
    const first = years[0];
    const last = years[years.length - 1];
    return first === last ? String(first) : `${first}–${last}`;
}

function readAlbumFromUrl() {
    if (typeof window === "undefined") {
        return null;
    }
    const value = new URLSearchParams(window.location.search).get("album");
    return value && albumIds.has(value) ? value : null;
}

function selectAlbum(id) {
    const next = selectedAlbum.value === id ? null : id;
    selectedAlbum.value = next;
    selectedTags.value = [];
    selectedYear.value = "All";

    if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (next) {
            url.searchParams.set("album", next);
        } else {
            url.searchParams.delete("album");
        }
        url.hash = "";
        window.history.replaceState(null, "", url.toString());
    }
}

watch([selectedAlbum, selectedTags, selectedYear, selectedMedium, selectedTone, searchQuery, sortBy], () => {
    visibleCount.value = pageSize;
    tryRestoreFromHash();
});

function toggleTag(tag) {
    if (selectedTags.value.includes(tag)) {
        selectedTags.value = selectedTags.value.filter((item) => item !== tag);
        return;
    }

    selectedTags.value = [...selectedTags.value, tag];
}

function clearTagFilters() {
    selectedTags.value = [];
}

watch(visibleItems, () => {
    if (pendingOpenIndex.value !== null && pendingOpenIndex.value < visibleItems.value.length) {
        nextTick(() => {
            openPreview(pendingOpenIndex.value);
            pendingOpenIndex.value = null;
        });
    }
});

function parseHashIndex() {
    if (typeof window === "undefined") {
        return null;
    }

    if (!window.location.hash.startsWith(HASH_PREFIX)) {
        return null;
    }

    const value = Number.parseInt(window.location.hash.slice(HASH_PREFIX.length), 10);
    if (Number.isNaN(value) || value < 0) {
        return null;
    }
    return value;
}

function syncHash(index) {
    if (typeof window === "undefined") {
        return;
    }
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${HASH_PREFIX}${index}`);
}

function clearHash() {
    if (typeof window === "undefined") {
        return;
    }

    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
}

function toSlide(item) {
    const probedSize = imageSizeById.value[item.id];
    const width = probedSize?.width || item.width || 1600;
    const height = probedSize?.height || item.height || 1067;

    return {
        src: url(item.displaySrc || item.src),
        msrc: url(item.thumbnailSrc || item.src),
        alt: item.alt,
        width,
        height,
        w: width,
        h: height,
    };
}

function rememberRatio(id, event) {
    const target = event?.target;
    if (!(target instanceof HTMLImageElement)) {
        return;
    }

    const width = target.naturalWidth;
    const height = target.naturalHeight;
    if (!width || !height) {
        return;
    }

    const ratio = width / height;
    const known = thumbRatioById.value[id];
    if (known && Math.abs(known - ratio) < 0.01) {
        return;
    }

    thumbRatioById.value = {
        ...thumbRatioById.value,
        [id]: ratio,
    };
}

function ensureImageSize(item) {
    // Local photos already carry their measured size.
    if (item.displaySrc || imageSizeById.value[item.id]) {
        return Promise.resolve();
    }

    return new Promise((resolve) => {
        if (typeof window === "undefined") {
            resolve(undefined);
            return;
        }

        const probe = new Image();
        probe.onload = () => {
            imageSizeById.value = {
                ...imageSizeById.value,
                [item.id]: {
                    width: probe.naturalWidth || item.width || 1600,
                    height: probe.naturalHeight || item.height || 1067,
                },
            };
            resolve(undefined);
        };
        probe.onerror = () => resolve(undefined);
        probe.src = url(item.displaySrc || item.src);
    });
}

function initLightbox() {
    const instance = new PhotoSwipeLightbox({
        pswpModule: () => import("photoswipe"),
        wheelToZoom: true,
        imageClickAction: "zoom",
        tapAction: "zoom",
        doubleTapAction: "zoom",
        clickToCloseNonZoomable: false,
        initialZoomLevel: "fit",
        secondaryZoomLevel: 2,
        maxZoomLevel: 4,
    });

    instance.on("change", () => {
        const curr = instance.pswp?.currIndex;
        if (typeof curr === "number") {
            syncHash(curr);
        }
    });

    instance.on("close", () => {
        clearHash();
    });

    instance.init();
    lightbox.value = instance;
}

function handleHashChange() {
    const parsed = parseHashIndex();
    if (parsed === null) {
        return;
    }

    if (parsed < visibleItems.value.length) {
        openPreview(parsed);
        return;
    }

    pendingOpenIndex.value = parsed;
}

function tryRestoreFromHash() {
    const parsed = parseHashIndex();
    if (parsed === null) {
        pendingOpenIndex.value = null;
        return;
    }

    pendingOpenIndex.value = parsed;
}

onMounted(() => {
    selectedAlbum.value = readAlbumFromUrl();
    updateColumnCount();
    if (typeof ResizeObserver !== "undefined" && gridEl.value) {
        resizeObserver = new ResizeObserver(updateColumnCount);
        resizeObserver.observe(gridEl.value);
    }

    initLightbox();
    tryRestoreFromHash();

    if (typeof window !== "undefined") {
        window.addEventListener("hashchange", handleHashChange);
    }

    if (pendingOpenIndex.value !== null) {
        nextTick(() => {
            handleHashChange();
        });
    }
});

onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    lightbox.value?.destroy();

    if (typeof window !== "undefined") {
        window.removeEventListener("hashchange", handleHashChange);
    }
});

function loadMore() {
    visibleCount.value += pageSize;
}

async function openPreview(index) {
    if (!lightbox.value) {
        return;
    }

    const targetItem = visibleItems.value[index];
    if (targetItem) {
        await ensureImageSize(targetItem);
    }

    const dataSource = visibleItems.value.map(toSlide);
    if (dataSource.length === 0 || index >= dataSource.length) {
        return;
    }

    syncHash(index);
    lightbox.value.loadAndOpen(index, dataSource);
}
</script>

<style scoped>
.gallery-shell {
    width: min(1100px, 100%);
    margin: 0 auto;
}

.toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 14px;
}

.categories {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

.category-button {
    position: relative;
    border: 1px solid transparent;
    border-radius: 999px;
    padding: 7px 14px;
    background: rgba(255, 255, 255, 0.03);
    color: #999999;
    cursor: pointer;
    transition: border-color 0.2s ease, transform 0.2s ease;
}

.category-button:hover {
    border-color: rgba(153, 153, 153, 0.45);
    transform: translateY(-1px);
}

.category-button.active {
    border-color: rgba(153, 153, 153, 0.8);
}

.category-button.ghost {
    opacity: 0.9;
}

.tag-count {
    margin-left: 6px;
    font-size: 11px;
    opacity: 0.75;
}

.controls {
    display: flex;
    align-items: center;
    gap: 10px;
}

.search-input,
.sort-select {
    border-radius: 8px;
    border: 1px solid rgba(153, 153, 153, 0.35);
    background: rgba(255, 255, 255, 0.03);
    color: inherit;
    padding: 8px 10px;
}

.search-input {
    min-width: 240px;
}

.result-meta {
    color: #8d8d8d;
    margin-bottom: 16px;
    display: flex;
    gap: 8px;
    font-size: 14px;
}

.albums {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 14px;
    margin-bottom: 22px;
}

.album-card {
    position: relative;
    aspect-ratio: 4 / 3;
    border: 2px solid transparent;
    border-radius: 14px;
    padding: 0;
    overflow: hidden;
    cursor: pointer;
    background: rgba(153, 153, 153, 0.15);
    transition: transform 0.2s ease, border-color 0.2s ease;
}

.album-card img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.35s ease;
}

.album-card:hover {
    transform: translateY(-2px);
}

.album-card:hover img {
    transform: scale(1.04);
}

.album-card.active {
    border-color: var(--theme-color, #096dd9);
}

.album-shade {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0) 60%);
}

.album-text {
    position: absolute;
    left: 14px;
    right: 14px;
    bottom: 12px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    color: #fff;
    text-align: left;
}

.album-title {
    font-size: 1.15rem;
    font-weight: 600;
}

.album-meta {
    font-size: 0.85rem;
    opacity: 0.85;
}

.album-header {
    margin: 4px 0 18px;
}

.album-header h2 {
    margin: 6px 0 4px;
    border: 0;
    padding: 0;
}

.album-header p {
    margin: 0;
    color: #8d8d8d;
}

.back-link {
    border: 0;
    background: none;
    padding: 0;
    color: var(--theme-color, #096dd9);
    cursor: pointer;
    font-size: 0.95rem;
}

.gallery-grid {
    display: grid;
    gap: 14px;
    align-items: start;
}

.gallery-column {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
}

.gallery-item {
    position: relative;
    width: 100%;
    border: 0;
    background: rgba(153, 153, 153, 0.15);
    padding: 0;
    margin: 0;
    border-radius: 10px;
    overflow: hidden;
    cursor: zoom-in;
}

.gallery-item img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.25s ease;
}

.gallery-item:hover img {
    transform: scale(1.02);
}


.load-more-wrap {
    display: flex;
    justify-content: center;
    margin-top: 10px;
}

.load-more {
    border: 1px solid rgba(153, 153, 153, 0.45);
    background: transparent;
    color: inherit;
    border-radius: 999px;
    padding: 8px 16px;
    cursor: pointer;
}

@media (max-width: 960px) {
    .controls {
        width: 100%;
    }

    .search-input {
        min-width: 0;
        flex: 1;
    }
}

@media (max-width: 640px) {
    .albums {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
    }

    .controls {
        flex-wrap: wrap;
        gap: 8px;
    }

    .search-input {
        flex: 1 1 100%;
    }

    .sort-select {
        flex: 1 1 calc(50% - 4px);
        min-width: 0;
    }
}
</style>
