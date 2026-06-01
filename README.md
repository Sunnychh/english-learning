# English Learning

面向中文学习者的移动端英语词汇 H5：词表学习、AI 例句、三轮听写、中译英复习与 SM-2 间隔重复，含 XP 与连续打卡。

## 技术栈

- Next.js 16 · React 19 · TypeScript · Tailwind CSS 4
- Prisma 7 · PostgreSQL · NextAuth.js
- 火山引擎 API（例句生成）· Web Speech API（TTS）

## 本地开发

**要求：** Node.js ≥ 20.9、Docker Desktop（用于自动起数据库，可选）

### 一键配置（推荐）

只需准备火山引擎 **`VOLCENGINE_API_KEY`** 与 **`VOLCENGINE_MODEL_ID`**，其余由脚本生成：

```bash
chmod +x scripts/setup.sh
export VOLCENGINE_API_KEY="你的 Key"
export VOLCENGINE_MODEL_ID="你的 Endpoint ID"
./scripts/setup.sh
npm run dev
```

- **AI 代理**：请先读 [`AGENTS.md`](AGENTS.md) 与 [`docs/AI-SETUP.md`](docs/AI-SETUP.md)
- 快速冒烟（不导入 COCA 词表）：`SKIP_SEED=1 ./scripts/setup.sh`
- 已有 PostgreSQL：`USE_DOCKER_DB=0 DATABASE_URL='...' ./scripts/setup.sh --skip-docker`

### 手动配置

```bash
npm install
cp .env.example .env
# 编辑 .env 后：
npx prisma generate
npx prisma migrate deploy
npx tsx prisma/seed.ts
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

## 脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发服务器 |
| `npm run build` | 生产构建 |
| `npm run start` | 运行生产构建 |
| `npm test` | 单元测试（Jest） |

## 文档

- [产品全景与实现进度](docs/产品全景与实现进度.md)
- [设计文档](docs/plans/)

## 部署说明

应用需 Node 服务端与 PostgreSQL，不适合 GitHub Pages。推荐：**GitHub 托管代码 + Vercel（或 Railway）+ Neon/Supabase 数据库**。环境变量见 `.env.example`。
