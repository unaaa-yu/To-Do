/*
 * Index - app入口，重定向到 To Do List 标签页
 */
import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/todoList" />;
}
