import "./base.css";
import "@fontsource-variable/manrope";
import "./style.css";
import "./home.css";
import "./pages.css";
import "./glass.css";
import type { Theme } from "vitepress";
import CustomLayout from "./CustomLayout.vue";
import NCard from "./NCard.vue";
import NCardRow from "./NCardRow.vue";

export default {
  Layout: CustomLayout,
  enhanceApp({ app }) {
    app.component("NCard", NCard);
    app.component("NCardRow", NCardRow);
  },
} satisfies Theme;
