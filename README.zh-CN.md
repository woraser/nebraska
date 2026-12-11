# Nebraska 中文说明文档

> 本文档是面向开发与运维团队的中文版项目说明。英文社区文档见 [README.md](README.md)，架构细节见 [架构文档](docs/ARCHITECTURE.zh-CN.md)，功能与操作说明见 [功能说明文档](docs/FEATURES.zh-CN.md)。

## 1. 项目简介

Nebraska 是一个基于 [Omaha 协议](https://github.com/google/omaha/blob/main/doc/ServerProtocolV2.md) 的应用更新管理系统，原用于 [Flatcar Container Linux](https://www.flatcar.org/) 的更新发布，也可用于任何实现了 Omaha 协议的应用。

系统提供三个核心能力：

1. **更新元数据管理**：管理应用、版本包、更新通道和实例分组。
2. **更新服务**：接收 Omaha 客户端请求，按分组策略判断是否授予更新。
3. **发布过程可观测**：记录实例版本、状态、事件、统计曲线和活动时间线。

## 2. 核心特性

- 管理应用、更新通道、软件包、实例分组。
- 支持按分组控制灰度节奏、更新窗口、单周期更新上限和安全模式。
- 支持暂停 / 恢复更新。
- 自动同步 Flatcar 官方通道的新版本。
- 可选择托管 Flatcar 更新包，并支持手动上传自定义包。
- 记录实例状态、状态历史、版本分布、OEM 分布和活动事件。
- 支持 GitHub 登录、OIDC 登录和本地开发用的 `noop` 模式。
- 提供 OpenAPI 驱动的后端接口和代码生成。
- 支持单节点部署，以及 `control` / `edge` 分布式部署模式。

## 3. 技术栈

| 层级 | 技术 |
| --- | --- |
| 后端 | Go 1.27、Echo、go-omaha、goqu、OpenAPI / oapi-codegen、Zerolog、Prometheus |
| 前端 | React 19、TypeScript、Vite 8、Ant Design、Redux Toolkit、React Router、Recharts、i18next |
| 数据库 | PostgreSQL 14+，推荐 PostgreSQL 17 |
| 测试 | Go test、golangci-lint、Vitest、Testing Library、Playwright、Storybook |
| 部署 | Docker、Helm / Kubernetes、Alpine 静态二进制镜像 |

## 4. 目录结构

```text
.
├── README.md                  # 英文项目 README
├── README.zh-CN.md            # 本文件
├── backend/                   # Go 后端、数据库迁移、OpenAPI 规范、测试
│   ├── api/spec.yaml          # HTTP API 契约
│   ├── cmd/nebraska/          # 服务入口
│   ├── cmd/initdb/            # 数据库初始化工具
│   ├── pkg/api/               # 领域服务、数据库访问、runtime/admin/internal API
│   ├── pkg/omaha/             # Omaha 协议处理
│   ├── pkg/syncer/            # Flatcar 官方更新同步器
│   ├── pkg/auth/              # GitHub / OIDC / noop 认证与授权
│   ├── pkg/config/            # 启动配置
│   └── pkg/server/            # HTTP 服务组装与路由
├── frontend/                  # React 管理控制台
│   ├── src/api/               # 后端 API 封装
│   ├── src/components/        # 页面与业务组件
│   ├── src/stores/            # Redux 状态
│   ├── src/i18n/              # 国际化
│   ├── e2e/                   # Playwright 测试
│   └── .storybook/            # 组件文档与测试
├── docs/                      # 架构文档、决策记录、操作指南
├── charts/                    # Helm 配置
├── updater/                   # 更新代理相关代码
├── Dockerfile                 # 前后端一体化镜像构建
└── Makefile                   # 根级构建与联调入口
```

## 5. 本地开发

### 5.1 环境要求

- Go 1.27+
- Node.js 24+ 与 npm
- PostgreSQL 14+，推荐 17
- 如需运行容器测试，安装 Docker / Docker Compose

### 5.2 配置数据库

后端通过 `NEBRASKA_DB_URL` 连接 PostgreSQL。可在 `backend/.env` 中设置：

```bash
NEBRASKA_DB_URL="postgres://postgres:password@127.0.0.1:5432/nebraska?sslmode=disable&connect_timeout=10"
```

初始化数据库：

```bash
make -C backend tools
make -C backend initdb
```

> `initdb` 会删除已有表后重新执行迁移，不要直接用于包含生产数据的数据库。

### 5.3 启动后端

```bash
make -C backend build
make -C backend run
```

本地脚本默认使用 `auth-mode=noop`，前端静态目录指向 `frontend/dist`。可以通过 `backend/.env` 或启动参数调整端口、数据库、认证模式。

### 5.4 启动前端

```bash
cd frontend
npm install
npm run dev
```

Vite 开发服务监听 `http://localhost:3000`，并将 `/api` 和 `/config` 代理到 `VITE_NEBRASKA_BACKEND_URL` 指定的后端。`frontend/.env` 示例：

```bash
VITE_PROJECT_NAME="Nebraska"
VITE_NEBRASKA_BACKEND_URL=http://localhost:8002
```

### 5.5 一键联调

```bash
make run
```

## 6. 常用命令

### 6.1 根目录

```bash
make run               # 同时启动后端和前端
make backend           # 构建后端
make frontend          # 构建前端
make frontend-watch    # 前端开发模式
make image             # 构建容器镜像
```

### 6.2 后端

```bash
make -C backend build              # 构建 bin/nebraska
make -C backend tools              # 构建 initdb
make -C backend initdb             # 初始化数据库
make -C backend check              # 运行 Go 测试
make -C backend code-checks        # 静态检查与代码生成校验
make -C backend codegen            # 根据 OpenAPI 生成 server/spec/client/types
make -C backend check-code-coverage
make -C backend check-backend-with-container
make -C backend check-distributed-with-container
```

### 6.3 前端

```bash
npm run dev                # 开发模式
npm run build              # 类型检查并生成生产包
npm run lint               # ESLint + Prettier 检查
npm run format             # Prettier 格式化
npm run test               # Vitest 单元测试
npm run test:coverage      # 单元测试覆盖率
npm run test:e2e           # Playwright 端到端测试
npm run storybook          # 组件开发环境
npm run i18n               # 提取国际化文案
```

## 7. 关键启动参数

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `-port` | `8000` | HTTP 监听端口 |
| `-auth-mode` | `oidc` | 可选 `noop`、`github`、`oidc` |
| `-http-static-dir` | 自动探测 | 前端静态资源目录 |
| `-http-log` | 关闭 | 打印 HTTP 访问日志 |
| `-debug` | 关闭 | 输出 debug 日志 |
| `-enable-syncer` | 关闭 | 启用 Flatcar 官方更新同步器 |
| `-host-flatcar-packages` | 关闭 | 托管 Flatcar 更新包 |
| `-packages-upload-path` | `$TMPDIR/nebraska-packages` | 手动上传包存储路径 |
| `-api-endpoint-suffix` | 空 | 为 Omaha 更新端点增加隐藏后缀 |
| `-instance-mode` | `single` | 可选 `single`、`control`、`edge` |
| `-ca-file` | 空 | 信任额外的 PEM CA 证书 |

更多 GitHub / OIDC 参数见 [架构文档](docs/ARCHITECTURE.zh-CN.md#12-认证与授权配置)。

## 8. 主要 HTTP 端点

| 端点 | 方法 | 说明 |
| --- | --- | --- |
| `/health` | GET | 健康检查 |
| `/config` | GET | 前端运行配置 |
| `/login/cb` | GET | 登录回调 |
| `/login/validate_token` | GET | 校验访问令牌 |
| `/login/webhook` | POST | GitHub Webhook |
| `/v1/update` | POST | Omaha 客户端更新协议入口 |
| `/packages/` | GET | 上传包 / Flatcar 托管包静态服务 |
| `/api/apps` | GET / POST | 分页获取应用，创建应用 |
| `/api/apps/{appIDorProductID}` | GET / PUT / DELETE | 查看、更新、删除应用 |
| `/api/apps/{appIDorProductID}/groups` | GET / POST | 分页获取分组，创建分组 |
| `/api/apps/{appIDorProductID}/groups/{groupID}` | GET / PUT / DELETE | 查看、更新、删除分组 |
| `/api/apps/{appIDorProductID}/channels` | GET / POST | 分页获取通道，创建通道 |
| `/api/apps/{appIDorProductID}/channels/{channelID}` | GET / PUT / DELETE | 查看、更新、删除通道 |
| `/api/apps/{appIDorProductID}/packages` | GET / POST | 分页获取软件包，创建软件包 |
| `/api/apps/{appIDorProductID}/packages/upload` | POST | 上传软件包 |
| `/api/apps/{appIDorProductID}/groups/{groupID}/instances` | GET | 查询分组内实例 |
| `/api/apps/{appIDorProductID}/groups/{groupID}/instances/{instanceID}` | GET | 查询实例详情 |
| `/api/activity` | GET | 分页查询活动事件 |
| `/api/channels/{channelID}/floors` | GET / PUT / DELETE | 管理通道最低版本保护 |

完整请求 / 响应模型见 `backend/api/spec.yaml` 或生成的 OpenAPI 类型。

## 9. Docker 部署

### 9.1 构建镜像

```bash
make image DOCKER_CMD=docker
```

镜像内包含：

- `/nebraska/nebraska`：Go 静态二进制；
- `/nebraska/static`：前端构建产物。

### 9.2 运行示例

```bash
docker run --rm -p 8000:8000 \
  -e NEBRASKA_DB_URL='postgres://postgres:password@host.docker.internal:5432/nebraska?sslmode=disable' \
  -v /data/nebraska-packages:/data/packages \
  ghcr.io/flatcar/nebraska:latest \
  /nebraska/nebraska \
  -http-static-dir=/nebraska/static \
  -auth-mode=oidc \
  -port=8000
```

生产环境建议：

- 使用外部 PostgreSQL 和持久化包存储卷；
- 通过 HTTPS / 反向代理对外暴露；
- 不使用 `noop` 认证模式；
- 为 OIDC 配置准确的 `audience`、admin / viewer 角色和自定义 CA；
- 健康检查使用 `/health`；
- 数据库迁移由单一实例或作业执行，避免并发初始化。

## 10. 测试与质量

### 10.1 后端

```bash
make -C backend check
make -C backend code-checks
```

容器化集成测试：

```bash
make -C backend check-backend-with-container
make -C backend check-distributed-with-container
```

### 10.2 前端

```bash
npm run tsc
npm run lint
npm run test
npm run test:coverage
npm run test:e2e
```

OIDC 端到端测试：

```bash
npm run test:oidc
```

## 11. 安全与访问控制

- 管理 API 使用角色访问模型：
  - `admin`：可读写应用、通道、包、分组等资源；
  - `viewer`：默认只读。
- GitHub 模式通过 `gh-rw-teams` / `gh-ro-teams` 授权组织团队。
- OIDC 模式通过 `oidc-admin-roles` / `oidc-viewer-roles` 匹配 token 或 UserInfo 中的角色。
- 上传包时必须校验文件类型、大小、来源与存储路径。
- 客户端可使用 `-api-endpoint-suffix` 隐藏 Omaha 更新端点，但这不是完整的安全边界。
- 敏感配置应通过环境变量或 Secret 注入，不要提交到仓库。

## 12. 文档索引

- [架构文档](docs/ARCHITECTURE.zh-CN.md)
- [功能说明文档](docs/FEATURES.zh-CN.md)
- [架构决策记录](docs/architecture-decisions.md)
- [多步骤更新设计](docs/ARD-001-multi-step-updates.md)
- [OIDC 迁移指南](docs/oidc-migration-guide.md)
- [手动上传包指南](docs/manual-package-upload.md)
- [使用 Navicat 初始化数据库](docs/initdb-navicat.md)
- [贡献指南](CONTRIBUTING.md)
- [安全报告流程](SECURITY.md)
- [行为准则](CODE_OF_CONDUCT.md)

## 13. 许可证

本项目基于 [Apache 2.0](LICENSE) 开源，并 fork 自 [CoreRoller](https://github.com/coreroller/coreroller)。
