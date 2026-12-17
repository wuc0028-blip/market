// 封装banner轮播图相关代码
import { ref, onMounted } from "vue";
import { getBanneAPI } from "@/apis/home";
export function useBanner() {
  const bannerList = ref([]);
  const getBanner = async () => {
    const res = await getBanneAPI({
      distributionSite: "2",
    });
    console.log(res);
    bannerList.value = res.result;
  };
  onMounted(() => getBanner());
  return {
    bannerList,
  };
}
