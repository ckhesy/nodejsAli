## 项目简介

Node.js + React 的全栈示例应用：
- 炫酷博客首页（静态展示）
- 用户管理模块（录入/查询/更新/删除），使用 MySQL 存储
- 打包为 Docker 镜像，支持在阿里云部署

技术栈：Express、mysql2、React 18、react-router-dom、Webpack、lil-gui（前端特效）


## 目录结构

```text
nodejsAli/
├─ app.js                    # Express 入口
├─ package.json
├─ webpack.config.js         # 前端构建配置
├─ Dockerfile                # 多阶段构建镜像
├─ .dockerignore
├─ public/                   # 前端打包产物（npm run build 后生成）
└─ src/
   ├─ server/
   │  ├─ db.js              # MySQL 连接池（当前为直连配置）
   │  └─ routes/
   │     └─ users.js        # REST API（用户 CRUD、搜索、分页）
   └─ client/
      ├─ index.html         # 前端模板
      ├─ index.jsx          # React 入口
      ├─ App.jsx            # 路由：首页 /、用户管理 /user
      └─ components/
         ├─ EntryForm.jsx   # 录入表单
         └─ UserTable.jsx   # 查询/分页/编辑/删除
```


## 环境要求

- Node.js 18+（推荐 20+）
- 可访问的 MySQL（已建表）

数据库（当前代码中的直连配置，位于 `src/server/db.js`）：
- host: `mysql2.sqlpub.com`
- port: `3307`
- user: `user_test_1`
- password: `JZu3LpDkYvGSSVQj`
- database: `lxy_test_sql`

表结构（已由你在数据库中执行过，如需备查）：

```sql
CREATE TABLE IF NOT EXISTS user_info (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户唯一ID（主键）',
  user_name VARCHAR(50) NOT NULL COMMENT '用户名称',
  age TINYINT UNSIGNED NOT NULL COMMENT '用户年龄（0-255）',
  email VARCHAR(100) NOT NULL COMMENT '用户邮箱',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '数据录入时间',
  update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '数据更新时间',
  PRIMARY KEY (id),
  UNIQUE INDEX idx_email (email),
  INDEX idx_user_name (user_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户信息表';
```


## 本地运行

```bash
cd /Users/c_kai/Downloads/demo/nodejsAli
npm install
npm run build
npm start
```

访问：
- 博客首页：`http://localhost:3000/`
- 用户管理：`http://localhost:3000/user`


## API 说明

前缀：`/api/users`

- 查询（支持搜索与分页）
  - GET `/api/users?q=keyword&page=1&pageSize=10`
- 查询单条
  - GET `/api/users/:id`
- 录入
  - POST `/api/users`
  - Body（JSON）：`{ "user_name": "张三", "age": 18, "email": "a@b.com" }`
- 更新
  - PUT `/api/users/:id`
  - Body（JSON，任意字段）：`{ "user_name": "...", "age": 20, "email": "..." }`
- 删除
  - DELETE `/api/users/:id`

示例（cURL）：
```bash
# 录入
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"user_name":"张三","age":20,"email":"zhangsan@example.com"}'

# 查询
curl "http://localhost:3000/api/users?q=zhang&page=1&pageSize=10"
```


## Docker 构建与运行

项目已提供多阶段构建的 Dockerfile。

```bash
cd /Users/c_kai/Downloads/demo/nodejsAli
docker build -t nodejs-ali-blog:latest .

# 本地运行
docker run --rm -p 3000:3000 nodejs-ali-blog:latest
# 打开 http://localhost:3000
```


## 推送至阿里云 ACR

1) 在阿里云容器镜像服务 ACR 控制台创建命名空间与仓库  
2) 登录 ACR（示例以杭州为例，替换你的地域/命名空间/仓库名）
```bash
docker login registry.cn-hangzhou.aliyuncs.com
```
3) 本地镜像打 tag 并推送
```bash
docker tag nodejs-ali-blog:latest registry.cn-hangzhou.aliyuncs.com/<命名空间>/<仓库名>:latest
docker push registry.cn-hangzhou.aliyuncs.com/<命名空间>/<仓库名>:latest
```


## 在阿里云 ECS 上部署

```bash
# 登录服务器后
docker login registry.cn-hangzhou.aliyuncs.com
docker pull registry.cn-hangzhou.aliyuncs.com/<命名空间>/<仓库名>:latest
docker run -d --name nodejs-ali-blog -p 80:3000 \
  registry.cn-hangzhou.aliyuncs.com/<命名空间>/<仓库名>:latest
```

在安全组放行 80 端口，对外使用公网 IP 访问。


## 常见问题

- 数据库连不上？检查安全组/白名单/用户名密码。建议在服务器上用 `mysql -h ... -P 3307 -u ... -p` 测试。
- 访问 `/user` 报找不到页面？本项目使用前端路由，后端已配置静态文件兜底。如果自定义了 Nginx/Ingress，请确保将非 API 路由回退到 `index.html`。
- 修改数据库配置：当前在 `src/server/db.js` 是直连写死，你也可以改为读取环境变量（如 `DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME`）并在容器启动时通过 `-e` 注入。


