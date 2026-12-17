// 封装分类数据业务相关代码
import { getCategoryAPI } from "@/apis/category";
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { onBeforeRouteUpdate } from "vue-router";
export function useCategory() {
  const categoryData = ref({});
  const route = useRoute();
  const geCategory = async (id = route.params.id) => {
    const res = await getCategoryAPI(id);
    categoryData.value = res.result;
  };
  onMounted(() => geCategory());
  onBeforeRouteUpdate((to) => {
    console.log("路由变化");
    geCategory(to.params.id);
  });
  return { categoryData };
}
