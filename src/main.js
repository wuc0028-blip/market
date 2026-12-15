import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";

import { getCategory } from "@/apis/textAPI.js";
import "@/styles/common.scss";
getCategory()
  .then((res) => {
    console.log(res);
  })
  .catch((error) => {
    console.error(error);
  });
const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount("#app");
