"use client";

const KEY = "silicon-dawn-visitor-id";

/** 浏览器本地访客标识：用于社区一人一票与评论署名，不收集个人信息 */
export function getVisitorId(): string {
  if (typeof window === "undefined") return "server";
  let id = window.localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(KEY, id);
  }
  return id;
}
