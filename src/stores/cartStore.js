import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { useUserStore } from "./userStore";
import {
  insertCartAPI,
  findNewCartListAPI,
  delCartAPI,
  updateCartAPI,
  updateCartAllSelectedAPI,
} from "@/apis/cart";
export const useCartStore = defineStore(
  "cart",
  () => {
    const userStore = useUserStore();
    const isLogin = computed(() => userStore.userInfo.token);
    // 1.定义store数据-cartList
    const cartList = ref([]);
    // 获取最新购物车列表action函数
    const updateNewList = async () => {
      const res = await findNewCartListAPI();
      cartList.value = res.result;
    };
    // 2.定义action函数
    const addCart = async (goods) => {
      const { skuId, count } = goods;
      if (isLogin.value) {
        // 登录之后的加入购物车逻辑
        await insertCartAPI({ skuId, count });
        await updateNewList();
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
    const delCart = async (skuId) => {
      if (isLogin.value) {
        // 调用接口，实现购物车删除逻辑
        await delCartAPI([skuId]);
        await updateNewList();
      } else {
        const idx = cartList.value.findIndex((item) => skuId === item.skuId);
        cartList.value.splice(idx, 1);
      }
    };

    // 清除购物车功能
    const clearCart = () => {
      cartList.value = [];
    };
    // 全选功能
    const allCheck = async (selected) => {
      // 就是把cartlist当中的每一项都设置为当前的全选框状态
      cartList.value.forEach((item) => (item.selected = selected));
      if (isLogin.value) {
        await updateCartAllSelectedAPI(selected);
        await updateNewList();
      }
    };
    // 单选功能性
    const singleCheck = async (skuId, selected) => {
      // 通过skuId找到修改的那一项，然后把它的selected修改为传过来的selected
      const item = cartList.value.find((item) => item.skuId === skuId);
      if (item) {
        item.selected = selected;
        if (isLogin.value) {
          await updateCartAPI(skuId, { selected, count: item.count });
          await updateNewList();
        }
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
      clearCart,
      addCart,
      delCart,
      singleCheck,
      allCheck,
      updateNewList,
    };
  },
  {
    persist: true,
  },
);
