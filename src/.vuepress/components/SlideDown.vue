<template>
    <div ref="anchor" class="slide-down-anchor">
        <button type="button" class="slide-down" aria-label="Scroll down" @click="scrollDown">
            <svg v-for="n in 2" :key="n" viewBox="0 0 1024 1024" aria-hidden="true">
                <path d="M512 721.2 172 381.2l60.3-60.3L512 600.6l279.7-279.7 60.3 60.3z" fill="currentColor" />
            </svg>
        </button>
    </div>
</template>

<script setup>
import { ref } from "vue";

const anchor = ref(null);

function scrollDown() {
    const navbar = document.querySelector(".vp-navbar")?.clientHeight || 0;
    const top = (anchor.value?.getBoundingClientRect().top || 0) + window.scrollY - navbar;
    window.scrollTo({ top, behavior: "smooth" });
}
</script>

<style scoped>
.slide-down-anchor {
    position: relative;
    align-self: stretch;
    height: 0;
}

.slide-down {
    position: absolute;
    left: 50%;
    /* sits inside the hero, above the page content padding */
    bottom: calc(1.25rem + var(--home-content-pad, 2.5rem));
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 3.5rem;
    border: 0;
    padding: 0;
    background: transparent;
    color: #fff;
    cursor: pointer;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.5));
    animation: bounce 1.6s ease-in-out infinite;
}

.slide-down svg {
    width: 3rem;
    height: 1.8rem;
}

.slide-down svg + svg {
    margin-top: -0.9rem;
}

@keyframes bounce {
    0%,
    100% {
        transform: translate(-50%, 0);
    }
    50% {
        transform: translate(-50%, 8px);
    }
}

@media (prefers-reduced-motion: reduce) {
    .slide-down {
        animation: none;
    }
}
</style>
