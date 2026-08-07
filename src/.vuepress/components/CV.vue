<template>
    <section class="cv-shell">
        <!-- Header -->
        <header class="cv-header">
            <div class="cv-header-info">
                <h1 class="cv-name">{{ contact.name }}</h1>
                <div class="cv-contact">
                    <span class="cv-contact-item">
                        <FontIcon :icon="'fa-solid fa-phone'" />
                        {{ contact.phone }}
                    </span>
                    <a class="cv-contact-item" :href="`mailto:${contact.email}`">
                        <FontIcon :icon="'fa-solid fa-envelope'" />
                        {{ contact.email }}
                    </a>
                    <a class="cv-contact-item" :href="contact.github" target="_blank" rel="noopener">
                        <FontIcon :icon="'fa-brands fa-github'" />
                        GitHub
                    </a>
                </div>
            </div>
            <div class="cv-header-actions">
                <div class="cv-lang-switch" role="group" aria-label="Language">
                    <a
                        :class="['cv-lang-btn', { active: lang === 'en' }]"
                        :href="withBase('/cv/')"
                        :aria-current="lang === 'en' ? 'page' : undefined"
                    >
                        EN
                    </a>
                    <a
                        :class="['cv-lang-btn', { active: lang === 'zh' }]"
                        :href="withBase('/cv/zh/')"
                        :aria-current="lang === 'zh' ? 'page' : undefined"
                    >
                        中文
                    </a>
                </div>
                <a class="cv-download" :href="withBase(t.pdf)" :download="t.downloadName">
                    <FontIcon :icon="'fa-solid fa-download'" />
                    {{ t.download }}
                </a>
            </div>
        </header>

        <!-- Education -->
        <section class="cv-section">
            <h2 class="cv-section-title">
                <FontIcon :icon="'fa-solid fa-graduation-cap'" />
                {{ t.education }}
            </h2>
            <div v-for="edu in education" :key="edu.school" class="cv-entry">
                <div class="cv-entry-head">
                    <span class="cv-entry-title">{{ edu.school }}</span>
                    <span class="cv-entry-date">{{ edu.start }} – {{ edu.end }}</span>
                </div>
                <div class="cv-entry-meta">
                    {{ edu.degree }}<template v-if="edu.location"> · {{ edu.location }}</template>
                </div>
            </div>
        </section>

        <!-- Project / Internship Experience -->
        <section v-for="section in experienceSections" :key="section.title" class="cv-section">
            <h2 class="cv-section-title">
                <FontIcon :icon="section.icon" />
                {{ section.title }}
            </h2>
            <div v-for="entry in section.entries" :key="entry.title" class="cv-entry">
                <div class="cv-entry-head">
                    <span class="cv-entry-title">
                        {{ entry.title }}<template v-if="entry.org"> — {{ entry.org }}</template>
                    </span>
                    <span class="cv-entry-date">{{ entry.start }} – {{ entry.end }}</span>
                </div>
                <div v-for="block in entry.blocks" :key="block.label" class="cv-block">
                    <div class="cv-block-label">{{ block.label }}</div>
                    <ul v-if="block.links && block.links.length" class="cv-links">
                        <li v-for="link in block.links" :key="link.url">
                            <a :href="link.url" target="_blank" rel="noopener">{{ link.label }}</a>
                        </li>
                    </ul>
                    <ul v-if="block.items.length" class="cv-list">
                        <li v-for="(item, index) in block.items" :key="index">{{ item }}</li>
                    </ul>
                </div>
            </div>
        </section>

        <!-- Honors and Awards -->
        <section class="cv-section">
            <h2 class="cv-section-title">
                <FontIcon :icon="'fa-solid fa-trophy'" />
                {{ t.honors }}
            </h2>
            <div v-for="honor in honors" :key="honor.title" class="cv-entry">
                <div class="cv-entry-head">
                    <span class="cv-entry-title">{{ honor.title }}</span>
                    <span class="cv-entry-date">{{ honor.year }}</span>
                </div>
            </div>
        </section>

        <!-- Technical Skills -->
        <section class="cv-section">
            <h2 class="cv-section-title">
                <FontIcon :icon="'fa-solid fa-gears'" />
                {{ t.skills }}
            </h2>
            <div v-for="skill in skills" :key="skill.category" class="cv-skill">
                <strong>{{ skill.category }}:</strong>
                {{ skill.items }}
            </div>
        </section>

        <!-- Additional -->
        <section v-if="extra.length" class="cv-section">
            <h2 class="cv-section-title">
                <FontIcon :icon="'fa-solid fa-circle-info'" />
                {{ t.extra }}
            </h2>
            <div v-for="item in extra" :key="item.label" class="cv-extra">
                <strong>{{ item.label }}:</strong>
                <a v-if="item.link" :href="item.link" target="_blank" rel="noopener">{{ item.value }}</a>
                <template v-else>{{ item.value }}</template>
            </div>
        </section>
    </section>
</template>

<script setup>
import { computed } from "vue";
import { withBase } from "@vuepress/client";
import {
    cvContact,
    cvEducation,
    cvProjects,
    cvInternships,
    cvHonors,
    cvSkills,
} from "../data/cv";
import {
    cvZhContact,
    cvZhEducation,
    cvZhProjects,
    cvZhInternships,
    cvZhHonors,
    cvZhSkills,
    cvZhExtra,
} from "../data/cv-zh";

const locale = {
    en: {
        education: "Education",
        projects: "Project Experience",
        internships: "Internship Experience",
        honors: "Honors and Awards",
        skills: "Technical Skills",
        extra: "Additional",
        download: "Download PDF",
        pdf: "/Isaac_CV_EN__2026_.pdf",
        downloadName: "Isaac_CV_EN__2026_.pdf",
    },
    zh: {
        education: "教育经历",
        projects: "项目经历",
        internships: "实习经历",
        honors: "获奖情况",
        skills: "专业技能",
        extra: "其他",
        download: "下载 PDF",
        pdf: "/Isaac_CV_CN__2026_.pdf",
        downloadName: "Isaac_CV_CN__2026_.pdf",
    },
};

const props = defineProps({
    lang: {
        type: String,
        default: "en",
        validator: (value) => value === "en" || value === "zh",
    },
});

const lang = computed(() => (props.lang === "zh" ? "zh" : "en"));
const t = computed(() => locale[lang.value]);
const isZh = computed(() => lang.value === "zh");

const contact = computed(() => (isZh.value ? cvZhContact : cvContact));
const education = computed(() => (isZh.value ? cvZhEducation : cvEducation));
const projects = computed(() => (isZh.value ? cvZhProjects : cvProjects));
const internships = computed(() => (isZh.value ? cvZhInternships : cvInternships));
const honors = computed(() => (isZh.value ? cvZhHonors : cvHonors));
const skills = computed(() => (isZh.value ? cvZhSkills : cvSkills));
const extra = computed(() => (isZh.value ? cvZhExtra : []));

const experienceSections = computed(() => [
    { title: t.value.projects, icon: "fa-solid fa-suitcase", entries: projects.value },
    { title: t.value.internships, icon: "fa-solid fa-suitcase", entries: internships.value },
]);
</script>

<style scoped>
.cv-shell {
    width: min(860px, 100%);
    margin: 0 auto;
    color: var(--text-color);
    font-size: 15px;
    line-height: 1.6;
}

/* Header */
.cv-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 28px;
}

.cv-name {
    font-size: 2.1rem;
    line-height: 1.2;
    margin: 0 0 10px;
}

.cv-contact {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
    color: var(--text-color-light);
    font-size: 14px;
}

.cv-contact-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: inherit;
    text-decoration: none;
}

.cv-contact-item a:hover {
    color: var(--theme-color);
}

.cv-header-actions {
    display: flex;
    align-items: center;
    gap: 12px;
}

.cv-lang-switch {
    display: inline-flex;
    border: 1px solid var(--border-color);
    border-radius: 999px;
    overflow: hidden;
}

.cv-lang-btn {
    border: 0;
    background: transparent;
    color: var(--text-color-light);
    padding: 9px 14px;
    font-size: 13.5px;
    line-height: 1;
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    transition: background-color 0.2s ease, color 0.2s ease;
}

.cv-lang-btn.active {
    background-color: var(--bg-color-secondary);
    color: var(--theme-color);
    font-weight: 600;
}

.cv-download {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 18px;
    border: 1px solid var(--border-color);
    border-radius: 999px;
    color: var(--theme-color);
    text-decoration: none;
    font-size: 14px;
    white-space: nowrap;
    transition: border-color 0.2s ease, background-color 0.2s ease;
}

.cv-download:hover {
    border-color: var(--theme-color);
    background-color: var(--bg-color-secondary);
}

/* Sections */
.cv-section {
    margin-bottom: 30px;
}

.cv-section-title {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.15rem;
    margin: 0 0 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border-color);
    color: var(--theme-color);
}

/* Entries */
.cv-entry {
    margin-bottom: 18px;
}

.cv-entry-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 4px;
}

.cv-entry-title {
    font-weight: 700;
}

.cv-entry-date {
    color: var(--text-color-lighter);
    font-size: 13.5px;
    white-space: nowrap;
}

.cv-entry-meta {
    color: var(--text-color-light);
    font-size: 14px;
}

/* Experience blocks */
.cv-block {
    margin: 10px 0 0 4px;
}

.cv-block-label {
    font-weight: 600;
    font-size: 14px;
    color: var(--text-color-light);
    margin-bottom: 6px;
}

.cv-list,
.cv-links {
    margin: 0 0 6px;
    padding-left: 22px;
}

.cv-list li,
.cv-links li {
    margin-bottom: 5px;
}

.cv-links a {
    color: var(--theme-color);
    text-decoration: none;
}

.cv-links a:hover {
    text-decoration: underline;
}

/* Skills & Extra */
.cv-skill,
.cv-extra {
    margin-bottom: 8px;
}

.cv-skill strong,
.cv-extra strong {
    color: var(--theme-color);
}

.cv-extra a {
    color: var(--theme-color);
    text-decoration: none;
}

.cv-extra a:hover {
    text-decoration: underline;
}

@media (max-width: 640px) {
    .cv-header {
        flex-direction: column;
        align-items: stretch;
    }

    .cv-header-actions {
        justify-content: space-between;
    }
}
</style>
