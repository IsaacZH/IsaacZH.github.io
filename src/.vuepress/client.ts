import { defineClientConfig } from "@vuepress/client";
import ThumbnailGallery from "./components/ThumbnailGallery.vue";
import CV from "./components/CV.vue";

export default defineClientConfig({
  enhance({ app }) {
    app.component("ThumbnailGallery", ThumbnailGallery);
    app.component("CV", CV);
  },
});

