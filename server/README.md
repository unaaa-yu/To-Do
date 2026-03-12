# To Do List 服务端

Node.js + Express，提供任务增删改查 REST API。

## 安装与运行

```bash
cd server
npm install
npm start
```

默认端口 `3000`，可通过环境变量 `PORT` 修改。

## API 说明

| 方法   | 路径                               | 说明           |
|--------|------------------------------------|----------------|
| GET    | /api/tasks?date=YYYY-MM-DD         | 获取某天任务   |
| POST   | /api/tasks                         | 新增任务，body: `{ title, id?, completed?, date }` |
| PATCH  | /api/tasks/:id?date=YYYY-MM-DD     | 更新任务，body: `{ title?, completed? }`    |
| DELETE | /api/tasks/:id?date=YYYY-MM-DD     | 删除任务       |

任务结构：`{ id: string, title: string, completed: boolean }`。

## 存储

当前使用 SQLite（文件 `server/todo.db`），按日期分组持久化存储。
