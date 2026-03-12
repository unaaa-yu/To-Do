# To Do List App

React Native (Expo) + Node.js (Express) + SQLite。支持按日期管理任务，包含任务新增、删除、编辑、状态切换，以及 Planned / Completed 双分区视图。前端内置日历选择日期与任务编辑弹窗。

## 功能

- 任务新增、删除、完成状态切换
- 点击任务标题可编辑
- Planned / Completed 双分区视图
- 按日期管理任务（前后天切换 + 日历选择）
- 粉色主题 UI

## 运行前端

```bash
npm install
npx expo start
```

## 运行后端（SQLite）

```bash
cd server
npm install
npm start
```

默认地址：`http://localhost:3000`  
API 说明见 `server/README.md`。
