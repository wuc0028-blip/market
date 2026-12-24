import request from "@/utils/http";
// 封装购物车相关接口
// 加入购物车封装接口
export const insertCartAPI = ({ skuId, count }) => {
  return request({
    url: "/member/cart",
    method: "POST",
    data: {
      skuId,
      count,
    },
  });
};
// 封装获取最新购物车列表接口
export const findNewCartListAPI = () => {
  return request({
    url: "/member/cart",
  });
};

// 删除购物车
export const delCartAPI = (ids) => {
  return request({
    url: "member/cart",
    method: "DELETE",
    data: {
      ids,
    },
  });
};

// 修改购物车商品
export const updateCartAPI = (skuId, data) => {
  return request({
    url: `/member/cart/${skuId}`,
    method: "PUT",
    data,
  });
};

// 修改购物车全选状态
export const updateCartAllSelectedAPI = (selected) => {
  return request({
    url: "/member/cart/selected",
    method: "PUT",
    data: {
      selected,
    },
  });
};

// 合并购物车
export const mergeCartAPI = (data) => {
  return request({
    url: "/member/cart/merge",
    method: "POST",
    data,
  });
};
