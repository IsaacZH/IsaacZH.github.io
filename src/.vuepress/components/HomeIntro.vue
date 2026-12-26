<template>
    <section class="home-intro">
        <img v-if="avatar" class="home-avatar" :src="avatar" alt="Isaac" />
        <div class="home-hello">
            <p class="home-welcome">👋 Hi, I'm</p>
            <h2 class="home-name">Isaac</h2>
            <div class="home-medias">
                <a
                    v-for="media in medias"
                    :key="media.name"
                    class="home-media"
                    :href="media.url"
                    :title="media.name"
                    :aria-label="media.name"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <i :class="media.icon" aria-hidden="true" />
                </a>
            </div>
        </div>
    </section>
</template>

<script setup>
import { computed } from "vue";
import { usePageFrontmatter, withBase } from "vuepress/client";

const frontmatter = usePageFrontmatter();
const avatar = computed(() => {
    const value = frontmatter.value.avatar;
    return value && value.startsWith("/") ? withBase(value) : value;
});
const medias = computed(() => frontmatter.value.medias || []);
</script>

<style scoped>
.home-intro {
    align-self: stretch;
    display: flex;
    align-items: center;
    gap: 1.5rem;
    margin: 0.5rem 0 0;
}

.home-avatar {
    flex: none;
    width: 112px;
    height: 112px;
    border-radius: 50%;
    object-fit: cover;
    background: #fff;
    border: 3px solid var(--border-color, #eaecef);
}

.home-welcome {
    margin: 0;
    color: var(--theme-color);
    font-weight: 600;
}

.home-name {
    margin: 0.1rem 0 0.6rem;
    padding: 0;
    border: 0;
    font-size: 2.4rem;
    line-height: 1.1;
}

.home-medias {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}

.home-media {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.4rem;
    height: 2.4rem;
    border-radius: 50%;
    background: var(--theme-color);
    color: #fff !important;
    font-size: 1.05rem;
    transition: transform 0.2s ease, opacity 0.2s ease;
}

.home-media:hover {
    transform: translateY(-2px);
    opacity: 0.9;
}

.home-media::after {
    display: none !important;
}

@media (max-width: 560px) {
    .home-intro {
        flex-direction: column;
        text-align: center;
        gap: 0.9rem;
    }

    .home-medias {
        justify-content: center;
    }
}
</style>
