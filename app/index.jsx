/*
 * Index - app entry point, redirects to the To Do List tab
 */
import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/todoList" />;
}
