# AI Agent 环境配置指南

> **目标读者：** Cursor / Claude / Copilot 等自动化代理，以及需要快速上手的人类开发者。  
> **原则：** 代理不得伪造 API Key；必须由用户提供火山引擎凭证。其余项（数据库、NextAuth 密钥）可由脚本自动生成。

---

## 1. 用户必须提供的内容（仅 2 项）

| 变量 | 说明 | 获取方式 |
|------|------|----------|
| `VOLCENGINE_API_KEY` | 火山引擎 API Key | [火山引擎控制台](https://console.volcengine.com/) → 方舟/模型推理 |
| `VOLCENGINE_MODEL_ID` | 模型接入点 ID（Endpoint ID） | 创建推理接入点后复制 |

可选（有默认值，一般不用改）：

| 变量 | 默认值 |
|------|--------|
| `VOLCENGINE_API_ENDPOINT` | `https://ark.cn-beijing.volces.com/api/v3` |

---

## 2. 代理应执行的标准流程

**工作目录：** 仓库根目录（含 `package.json`、`docker-compose.yml`）。

### 步骤 A — 确认前置条件

- Node.js **≥ 20.9**（`node -v`）
- **Docker Desktop 已运行**（用于自动起 PostgreSQL；若无 Docker，见 §5）
- 已从用户处拿到 `VOLCENGINE_API_KEY` 与 `VOLCENGINE_MODEL_ID`

### 步骤 B — 一键配置（推荐）

将用户提供的 Key **以环境变量传入**（不要写入聊天记录以外的公开位置）：

```bash
chmod +x scripts/setup.sh

export VOLCENGINE_API_KEY="<用户提供>"
export VOLCENGINE_MODEL_ID="<用户提供>"

./scripts/setup.sh
```

或：用户已在仓库根目录创建 `.env` 并只填写上述两项，则直接：

```bash
./scripts/setup.sh
```

脚本会自动完成：

1. 校验 Node 版本  
2. 合并/生成完整 `.env`（含 `DATABASE_URL`、`NEXTAUTH_SECRET`）  
3. `docker compose up -d` 启动 PostgreSQL  
4. `npm install` → `prisma generate` → `migrate deploy` → `seed`  
5. `npm test`（可用 `SKIP_TESTS=1` 跳过）

### 步骤 C — 启动并验证

```bash
npm run dev
```

验证清单：

- [ ] 终端无 Prisma / 数据库连接错误  
- [ ] 浏览器打开 http://localhost:3000  
- [ ] 可完成注册/登录  
- [ ] 进入词表 → 学习单元 → 能加载或生成 AI 例句（依赖火山引擎 Key 有效）

---

## 3. 环境变量完整说明

| 变量 | 谁提供 | 说明 |
|------|--------|------|
| `VOLCENGINE_API_KEY` | **用户** | 必填 |
| `VOLCENGINE_MODEL_ID` | **用户** | 必填 |
| `VOLCENGINE_API_ENDPOINT` | 脚本默认 | 可选覆盖 |
| `DATABASE_URL` | 脚本默认 | Docker 下为 `postgresql://english:english@localhost:5432/english_learning` |
| `NEXTAUTH_SECRET` | 脚本随机生成 | 勿泄露到公开仓库 |
| `NEXTAUTH_URL` | 脚本默认 | 本地 `http://localhost:3000` |

`.env` 已在 `.gitignore` 中，**禁止** `git add .env`。

---

## 4. 脚本参数与环境开关

```bash
./scripts/setup.sh [选项]

选项:
  --skip-seed     跳过词表导入（空库，仅验证能启动）
  --skip-docker   不启动 Docker，需自备 DATABASE_URL
  --skip-tests    跳过 npm test
  -h, --help      帮助

环境变量:
  SKIP_SEED=1
  SKIP_DOCKER=1
  SKIP_TESTS=1
  USE_DOCKER_DB=0          # 使用外部 PostgreSQL
  DATABASE_URL=...         # 外部库连接串
  ENV_FILE=/path/to/.env   # 自定义 env 路径
```

**快速冒烟（不导入 COCA，约 1 分钟）：**

```bash
export VOLCENGINE_API_KEY="..."
export VOLCENGINE_MODEL_ID="..."
SKIP_SEED=1 ./scripts/setup.sh
```

---

## 5. 无 Docker 时的配置

用户已有 PostgreSQL 时：

```bash
export USE_DOCKER_DB=0
export DATABASE_URL="postgresql://USER:PASS@HOST:5432/english_learning"
export VOLCENGINE_API_KEY="..."
export VOLCENGINE_MODEL_ID="..."

./scripts/setup.sh --skip-docker
```

代理需确认：数据库已创建、连接串可连、`migrate deploy` 成功。

---

## 6. 常见失败与处理

| 现象 | 处理 |
|------|------|
| `Node.js >= 20.9` | 安装/切换 Node 20 LTS 或 22 |
| `Docker 未运行` | 启动 Docker Desktop 或 `USE_DOCKER_DB=0` |
| `缺少火山引擎配置` | 向用户索要 Key，勿编造 |
| `port 5432 already in use` | 本机已有 Postgres：改 `docker-compose.yml` 端口或 `USE_DOCKER_DB=0` |
| `Permission denied (publickey)` | 与 Git 无关；检查数据库连接 |
| seed 很慢 | 正常；COCA 7 套词表。急用 `SKIP_SEED=1` |
| 例句 502/429 | 火山引擎配额或 Endpoint ID 错误 |
| `prisma generate` 报错 | 在仓库根目录执行，确保已 `npm install` |

---

## 7. 代理禁止事项

- ❌ 不要将用户 API Key 写入 Git 或 PR 描述  
- ❌ 不要提交 `.env`  
- ❌ 不要跳过 `prisma generate`（`src/generated/prisma` 未入库）  
- ❌ 不要在未配置 `VOLCENGINE_*` 时声称「AI 例句功能已验证」

---

## 8. 相关文件

| 文件 | 作用 |
|------|------|
| `scripts/setup.sh` | 一键配置入口 |
| `docker-compose.yml` | 本地 PostgreSQL |
| `.env.example` | 变量模板 |
| `AGENTS.md` | 根目录 AI 速查入口 |
| `README.md` | 人类可读项目说明 |
