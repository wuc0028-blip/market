import { ref, computed, onUnmounted } from "vue";
import dayjs from "dayjs";
// 封装倒计时函数
export const useCountDown = () => {
  // 1.响应式数据
  let timer = null;
  const time = ref(0);
  const formatTime = computed(() => dayjs.unix(time.value).format("mm分ss秒"));
  // 2.开启倒计时函数
  const start = (currentTime) => {
    if (timer !== null) {
      clearInterval(timer);
    }

    // 编写开始倒计时的逻辑
    // 每隔1秒就减一
    time.value = currentTime;
    timer = setInterval(() => {
      time.value--;

      if (time.value <= 0) {
        time.value = 0;
        clearInterval(timer);
        timer = null;
      }
    }, 1000);
  };
  // 组件销毁时，清除定时器
  onUnmounted(() => {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  });
  return {
    formatTime,
    start,
  };
};
