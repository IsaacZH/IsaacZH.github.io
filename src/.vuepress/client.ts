import { defineClientConfig } from "@vuepress/client";
import ThumbnailGallery from "./components/ThumbnailGallery.vue";
import PhotoStrip from "./components/PhotoStrip.vue";
import CV from "./components/CV.vue";

export default defineClientConfig({
  enhance({ app }) {
    app.component("ThumbnailGallery", ThumbnailGallery);
    app.component("PhotoStrip", PhotoStrip);
    app.component("CV", CV);
  },
});
