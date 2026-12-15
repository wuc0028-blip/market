import httpInstance from "@/utils/http";
export function getBanneAPI() {
  return httpInstance({
    url: "/home/banner",
  });
}
