import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { useUserStore } from "./user";
import { insertCartAPI, findNewCartListAPI } from "@/apis/cart";
export const useCartStore = defineStore(
  "cart",
  () => {
    const userStore = useUserStore();
    const isLogin = computed(() => userStore.userInfo.token);
    // 1.定义store数据-cartList
    const cartList = ref([]);
    // 2.定义action函数
    const addCart = async (goods) => {
      const { skuId, count } = goods;
      if (isLogin) {
        // 登录之后的加入购物车逻辑
        await insertCartAPI({ skuId, count });
        const res = findNewCartListAPI();
        cartList.value = res.result;
      } else {
        // 反之走本地逻辑
        // 添加购物车操作
        // 已添加过，count+1， 反之push
        const item = cartList.value.find((cartItem) => cartItem.skuId === goods.skuId);
        if (item) {
          // 找到了
          item.count++;
        } else {
          cartList.value.push(goods);
        }
      }
    };
    // 删除购物车
    const delCart = (skuId) => {
      const idx = cartList.value.findIndex((item) => skuId === item.skuId);
      if (idx !== -1) {
        cartList.value.splice(idx, 1);
      }
    };
    // 全选功能
    const allCheck = (selected) => {
      // 就是把cartlist当中的每一项都设置为当前的全选框状态
      cartList.value.forEach((item) => (item.selected = selected));
    };
    // 单选功能性
    const singleCheck = (skuId, selected) => {
      // 通过skuId找到修改的那一项，然后把它的selected修改为传过来的selected
      const item = cartList.value.find((item) => item.skuId === skuId);
      if (item) {
        item.selected = selected;
      }
    };
    // 购物车计算
    // 1.总的数量（所有count总和）
    const allCount = computed(() => cartList.value.reduce((a, c) => a + c.count, 0));
    // 2.总价（count * price）
    const allPrice = computed(() => cartList.value.reduce((a, c) => a + c.count * c.price, 0));
    // 是否全选
    const isAll = computed(() => cartList.value.every((item) => item.selected));
    // 已选择数量
    const selectedCount = computed(() =>
      cartList.value.filter((item) => item.selected).reduce((a, c) => a + c.count, 0),
    );
    // 已选择商品价钱合计
    const selectedPrice = computed(() =>
      cartList.value.filter((item) => item.selected).reduce((a, c) => a + c.count * c.price, 0),
    );
    return {
      cartList,
      allCount,
      allPrice,
      isAll,
      selectedCount,
      selectedPrice,
      addCart,
      delCart,
      singleCheck,
      allCheck,
    };
  },
  {
    persist: true,
  },
);
