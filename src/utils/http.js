import axios from "axios";
import "element-plus/theme-chalk/el-message.css";
import { ElMessage } from "element-plus";
import { useUserStore } from "@/stores/userStore";
import router from "@/router";

const httpInstance = axios.create({
  baseURL: "https://pcapi-xiaotuxian-front-devtest.itheima.net",
  timeout: 10000,
});

httpInstance.interceptors.request.use(
  (confing) => {
    // 1.从pinia里获取token数据
    const userStore = useUserStore();
    // 2.根据后端有求，拼接token数据
    const token = userStore.userInfo.token;
    if (token) {
      confing.headers.Authorization = `Bearer ${token}`;
    }
    return confing;
  },
  (e) => Promise.reject(e),
);

// axios响应式拦截器
httpInstance.interceptors.response.use(
  (res) => res.data,
  (e) => {
    const userStore = useUserStore();
    // 统一错误提示
    ElMessage({
      type: "warning",
      message: e.response.data.message,
    });
    // 401token实效处理逻辑
    // 1.清除本地用户数据
    if (e.response.status === 401) {
      userStore.clearUserInfo();
      router.push("/login");
    }
    // 2.跳转到登录页
    return Promise.reject(e);
  },
);

export default httpInstance;
