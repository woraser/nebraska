# Nebraska 架构文档

> 本文档描述当前仓库中前后端系统的运行架构、模块职责、数据流、认证授权、数据库模型和部署拓扑。

## 1. 总体架构

```mermaid
flowchart LR
  subgraph Clients
    U[管理员 / Viewer<br>浏览器]
    O[Omaha 客户端<br>Flatcar 或其他应用]
    S[GitHub Webhook]
  end

  subgraph NebraskaServer["Nebraska 服务"]
    FE[前端静态资源<br>React SPA]
    UIAPI[UI / Admin API]
    OMAHA[Omaha Update API]
    AUTH[认证与授权]
    SVC[Runtime API / Admin API]
    SYNC[Flatcar Syncer]
    PKG[Package Handler]
  end

  DB[(PostgreSQL)]
  FS[(本地 / 挂载卷<br>软件包文件)]
  UP[上游 Flatcar 更新服务]
  IDP[OIDC Provider / GitHub]

  U --> FE
  U --> UIAPI
  UIAPI --> AUTH
  AUTH --> IDP
  O --> OMAHA
  S --> UIAPI
  OMAHA --> SVC
  UIAPI --> SVC
  SVC --> DB
  SYNC --> UP
  SYNC --> SVC
  SVC --> DB
  PKG --> FS
  UIAPI --> PKG
  FE --> UIAPI
```

Nebraska 同时承担两类请求：

- **管理平面**：管理员通过 React SPA 调用 `/api/*`，维护应用、通道、包、分组和策略。
- **数据 / 更新平面**：设备或应用通过 `/v1/update` 发送 Omaha 请求，获取更新响应并上报安装状态。

## 2. 前端架构

### 2.1 技术选型

- React 19 + TypeScript + Vite 8。
- Ant Design 作为组件基础，配合自研兼容层和主题。
- React Router 管理嵌套路由。
- Redux Toolkit 管理全局状态。
- Formik + Yup 处理表单，i18next 处理国际化，Recharts 展示统计曲线。
- Playwright 覆盖浏览器端到端和 OIDC 流程，Storybook 覆盖组件场景。

### 2.2 运行方式

- 开发模式下 Vite 启动在 `http://localhost:3000`。
- `/api` 与 `/config` 被代理到 `VITE_NEBRASKA_BACKEND_URL`。
- 生产构建输出到 `frontend/dist`，默认由 Go 后端作为静态资源提供。
- SPA 核心路由：

| 路由 | 页面 |
| --- | --- |
| `/` 或 `/apps` | 应用列表 |
| `/apps/:appID` | 应用详情，包含通道、包、分组等标签页 |
| `/apps/:appID/groups/:groupID` | 分组详情、发布策略、版本分布与时间线 |
| `/apps/:appID/groups/:groupID/instances` | 实例列表 |
| `/apps/:appID/groups/:groupID/instances/:instanceID` | 实例详情 |
| `/auth/callback` | 认证回调 |
| `/auth/error` | 认证错误 |
| `/404` | 未匹配页面 |

### 2.3 前端模块

| 模块 | 职责 |
| --- | --- |
| `src/api/API.ts` | 统一封装后端 HTTP 调用、鉴权 Header、错误处理 |
| `src/api/apiDataTypes.ts` | 与 OpenAPI 契约对应的数据模型 |
| `src/components/` | Applications、Channels、Groups、Packages、Instances、Activity 页面组件 |
| `src/components/layouts/` | 嵌套路由布局与数据获取骨架 |
| `src/stores/redux/` | UI 状态与业务状态 |
| `src/i18n/` | 多语言资源与解析配置 |
| `src/compat/` | Ant Design / MUI / Formik 兼容封装 |
| `src/icons/`、`src/img/` | 生成的静态图标资源 |

## 3. 后端架构

### 3.1 分层结构

```text
backend/cmd/nebraska      服务入口、启动、优雅关闭
backend/cmd/initdb        数据库初始化 / 回滚工具
backend/pkg/config        启动参数、环境变量、配置校验
backend/pkg/server        HTTP server、路由注册、中间件
backend/pkg/handler       UI API、runtime API、internal API 的 HTTP handler
backend/pkg/api           领域服务与数据库访问
backend/pkg/api/runtime   Omaha 更新与实例状态逻辑
backend/pkg/api/admin     应用 / 通道 / 包 / 分组管理逻辑
backend/pkg/api/internal  内部服务
backend/pkg/omaha         Omaha 协议解析与响应封装
backend/pkg/auth          GitHub / OIDC / noop 认证
backend/pkg/middleware    会话、Bearer token、角色与访问控制
backend/pkg/syncer        Flatcar 官方更新同步器
backend/pkg/codegen       由 OpenAPI 生成的 server/client/types/spec
backend/pkg/api/db        SQL 迁移与数据库辅助脚本
```

### 3.2 服务启动流程

1. `cmd/nebraska` 加载命令行参数和环境变量，构建 `config.Config`。
2. 校验实例模式、认证配置、包托管路径和 CA 文件。
3. 使用 `NEBRASKA_DB_URL` 连接 PostgreSQL，执行数据库迁移初始化。
4. 构造数据库访问层、runtime/admin API 和 handler。
5. 根据认证模式注册 GitHub / OIDC / noop 中间件。
6. 注册 OpenAPI 路由、Omaha 路由、静态资源路由、健康检查和 `/packages/` 服务。
7. 若启用 Syncer 且当前节点不是 `edge`，启动 Flatcar 更新同步循环。
8. 暴露 HTTP 服务和 Prometheus 指标，处理系统信号后优雅退出。

### 3.3 请求处理链路

#### 管理 API

```text
React SPA
  -> Vite Proxy / Go 静态服务
  -> /api/*
  -> OpenAPI 校验
  -> 认证中间件
  -> 角色授权
  -> Handler
  -> Admin/Runtime API Service
  -> SQL / PostgreSQL
  -> JSON 响应
```

#### Omaha 更新

```text
Omaha Client
  -> POST /v1/update
  -> OpenAPI / Omaha handler
  -> 解析 update check / download / event 请求
  -> Runtime API
  -> 根据应用、实例、分组、通道和策略计算响应
  -> PostgreSQL 更新实例版本与状态
  -> 返回更新 URL、哈希、大小、deadline 和 action
```

Omaha 请求通常包含：

- 实例 ID / machine ID；
- 应用 ID 或 product ID；
- 当前版本；
- 更新事件，例如 `update detected`、`update downloaded`、`update installed`、`update rebooted`；
- 通道与架构信息。

## 4. 领域模型

### 4.1 对象关系

```mermaid
erDiagram
  TEAM ||--o{ APPLICATION : owns
  APPLICATION ||--o{ CHANNEL : has
  APPLICATION ||--o{ PACKAGE : has
  APPLICATION ||--o{ GROUP : has
  CHANNEL ||--o| PACKAGE : points_to
  GROUP ||--o| CHANNEL : tracks
  INSTANCE ||--o{ INSTANCE_APPLICATION : installs
  APPLICATION ||--o{ INSTANCE_APPLICATION : tracks
  GROUP ||--o{ INSTANCE_APPLICATION : assigns
  INSTANCE ||--o{ INSTANCE_STATUS_HISTORY : records
  INSTANCE ||--o{ EVENT : reports
  APPLICATION ||--o{ ACTIVITY : aggregates
  CHANNEL ||--o{ CHANNEL_PACKAGE_FLOOR : protects
```

### 4.2 关键表

| 表 | 说明 |
| --- | --- |
| `team` | 团队 / 租户边界 |
| `application` | 需要更新的应用或产品，支持应用 ID 与 product ID |
| `channel` | 应用下的更新通道，如 stable、beta、alpha、edge、lts-* |
| `package` | 版本包元数据，包括版本、架构、URL、大小、哈希、标签和 Flatcar action |
| `groups` | 实例分组与发布策略，绑定通道 |
| `instance` | 真实设备或客户端实例 |
| `instance_application` | 实例在某应用下的当前版本、状态、最近检查时间与更新进度 |
| `instance_status_history` | 实例状态历史，用于状态时间线 |
| `event` | Omaha 协议上报的事件 |
| `activity` | 活动时间线 |
| `instance_stats` | 聚合后的实例统计数据 |
| `channel_package_floors` | 通道最低版本保护 |
| `package_channel_blacklist` | 禁止某包进入某些通道 |
| `group_local` | 分布式 / 本地覆盖配置 |

### 4.3 状态与策略

- 实例状态用于区分正常、更新中、异常等形态，并保留状态迁移历史。
- 分组策略包含：
  - 是否允许自动更新；
  - 是否启用安全模式；
  - 是否只在工作时间发布；
  - 发布窗口时区与周期；
  - 单个周期最大更新数；
  - 更新超时时间；
  - 是否处于 rollout 中；
  - 本地覆盖配置。
- 通道最低版本保护可阻止旧包或异常回滚被服务给指定通道的实例。

## 5. API 架构

### 5.1 契约与生成

- 契约文件：`backend/api/spec.yaml`。
- 生成命令：`make -C backend codegen`。
- 生成内容位于 `backend/pkg/codegen`：
  - `server.gen.go`：服务端接口与路由绑定；
  - `client.gen.go`：Go 客户端；
  - `types.gen.go`：请求 / 响应模型；
  - `spec.gen.go`：OpenAPI spec。

修改 API 时应先更新 `spec.yaml`，重新生成代码，再实现 handler 与前端调用，避免手写契约漂移。

### 5.2 API 分组

| 分组 | 主要端点 | 用途 |
| --- | --- | --- |
| 认证 | `/login/cb`, `/login/validate_token`, `/login/webhook` | 登录回调、token 校验、GitHub webhook |
| 系统 | `/health`, `/config` | 健康检查、前端配置 |
| Omaha | `/v1/update` | 设备更新检查与事件上报 |
| 应用 | `/api/apps*` | 应用 CRUD |
| 通道 | `/api/apps/{...}/channels*`, `/api/channels/{channelID}/floors*` | 通道 CRUD 和最低版本保护 |
| 包 | `/api/apps/{...}/packages*` | 包 CRUD、手动上传、包标签与黑名单 |
| 分组 | `/api/apps/{...}/groups*` | 分组 CRUD、本地覆盖、时间线、统计 |
| 实例 | `/api/apps/{...}/groups/{...}/instances*`, `/api/instances/{instanceID}` | 实例查询、状态更新、状态历史 |
| 活动 | `/api/activity` | 活动事件分页 |

## 6. 认证与授权

### 6.1 模式

| 模式 | 场景 | 说明 |
| --- | --- | --- |
| `noop` | 本地开发 | 不要求真实登录，不应在生产使用 |
| `github` | GitHub 组织授权 | 使用 GitHub OAuth 与团队授权 |
| `oidc` | 默认模式 | 使用标准 OIDC / JWT，适合 Keycloak、Auth0、Dex 等 |

### 6.2 OIDC 流程

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Nebraska
  participant IDP as OIDC Provider

  B->>N: GET / 或受保护页面
  N->>B: 跳转 IDP
  B->>IDP: 登录并授权
  IDP->>B: redirect /auth/callback
  B->>N: GET /login/cb
  N->>IDP: 校验 token / 发现 JWKS / 可选 UserInfo
  N->>B: 校验角色后进入控制台
  B->>N: API 请求携带 Bearer token
  N->>B: admin 或 viewer 响应
```

### 6.3 角色解析

- `--oidc-admin-roles`：管理员角色列表。
- `--oidc-viewer-roles`：查看者角色列表。
- `--oidc-roles-path`：token claim 中角色数组的 JSON path，默认 `roles`。
- `--oidc-use-userinfo`：当 access token 不含角色时，从 UserInfo endpoint 获取角色。
- OIDC access token 默认校验 `aud`；如需临时关闭，使用 `--oidc-skip-audience-check`，仅建议迁移期使用。

### 6.4 GitHub 配置

| 参数 | 说明 |
| --- | --- |
| `-gh-client-id` | OAuth client ID |
| `-gh-client-secret` | OAuth client secret |
| `-gh-session-secret` | Cookie 会话签名 key |
| `-gh-session-crypt-key` | Cookie 会话加密 key |
| `-gh-webhook-secret` | Webhook 签名校验 |
| `-gh-rw-teams` | 可读写团队，格式 `org/team` |
| `-gh-ro-teams` | 只读团队 |
| `-gh-enterprise-url` | GitHub Enterprise 地址 |

对应环境变量：

- `NEBRASKA_GITHUB_OAUTH_CLIENT_ID`
- `NEBRASKA_GITHUB_OAUTH_CLIENT_SECRET`
- `NEBRASKA_GITHUB_SESSION_SECRET`
- `NEBRASKA_GITHUB_SESSION_CRYPT_KEY`
- `NEBRASKA_GITHUB_WEBHOOK_SECRET`
- `NEBRASKA_GITHUB_ENTERPRISE_URL`

OIDC client ID 可通过 `NEBRASKA_OIDC_CLIENT_ID` 注入。

## 7. Flatcar Syncer

`backend/pkg/syncer` 负责与上游 Flatcar 更新服务交互。

### 7.1 工作机制

1. 启动时读取 Flatcar 应用及其 stable、beta、alpha、edge、lts-* 通道。
2. 记录每个通道/架构的虚拟 machine ID、boot ID、当前版本和 channel ID。
3. 按配置周期向上游发送 Omaha 请求。
4. 发现新版本后创建 package，并更新对应通道。
5. 若 `host-flatcar-packages` 启用，下载 payload 到本地包目录并改写 URL。
6. 循环运行直到收到停止信号。

### 7.2 相关配置

| 参数 | 说明 |
| --- | --- |
| `-enable-syncer` | 是否启用同步器 |
| `-sync-update-url` | 上游 Flatcar 更新 URL，默认 `https://public.update.flatcar-linux.net/v1/update/` |
| `-sync-interval` | 同步间隔，默认 `1h` |
| `-host-flatcar-packages` | 是否托管包 payload |
| `-flatcar-packages-path` | 托管包存储路径 |
| `-nebraska-url` | 托管包时用于构造公开访问 URL |
| `-syncer-packages-url` | 使用自定义 URL 替代原始包 URL，支持 `{{ARCH}}`、`{{VERSION}}` |

`edge` 节点不能启用 Syncer。

## 8. 分布式部署模式

`instance-mode` 支持三种角色：

| 模式 | 用途 |
| --- | --- |
| `single` | 默认单节点模式，包含完整管理、Omaha、Syncer 能力 |
| `control` | 控制节点，承担管理面和核心写路径，可启用 Syncer |
| `edge` | 边缘节点，面向本地设备提供低延迟读取 / Omaha 服务，不接受 admin 写入 |

分布式设计关注：

- 管理写入集中在 control 节点；
- edge 节点可处理本地数据面请求；
- 本地覆盖和复制删除触发器用于维持必要数据一致性；
- Syncer 只应在 control 或 single 节点运行；
- 需要为每个节点配置健康检查、数据库可达性和共享包存储策略。

## 9. 数据库架构

- 迁移文件：`backend/pkg/api/db/migrations/0001_initial.sql` 至 `0027_add_rollout_policy_indexes.sql`。
- 初始化工具：`backend/cmd/initdb`。
- 本地脚本：`backend/tools/init-db.sh`。
- 初始化会重建表结构，迁移包含索引、统计表、product ID、包文件、包标签、最低版本保护、实例 OEM、活动表拆分、本地分组表和复制删除触发器。

生产建议：

- 单实例执行迁移，或使用幂等迁移作业；
- 不开放数据库公网访问；
- 定期备份；
- 监控连接池、慢查询、锁等待；
- 为实例状态和统计相关表保留足够索引与磁盘 IOPS。

## 10. 包存储与静态服务

### 10.1 包来源

- Syncer 拉取的 Flatcar payload；
- UI / API 手动上传的自定义包；
- 外部 URL 引用的包，不需要 Nebraska 存储文件。

### 10.2 存储路径

| 类型 | 配置 |
| --- | --- |
| 手动上传包 | `-packages-upload-path` 或 `NEBRASKA_PACKAGES_UPLOAD_PATH` |
| Flatcar 托管包 | `-flatcar-packages-path` |
| 静态前端 | `-http-static-dir` |

服务端通过 `/packages/` 提供手动上传包，通过 Flatcar 托管路径提供同步 payload。若部署多副本，必须使用共享存储或对象存储一致性策略，否则不同节点可能返回不同包内容。

## 11. 可观测性

- `/health` 提供服务健康状态。
- `-http-log` 打开 HTTP 请求日志。
- `-debug` 打开详细日志。
- Prometheus 指标用于服务监控。
- 数据库中的活动表、事件表、实例状态历史和统计表提供业务可观测性。
- 建议监控：
  - HTTP 5xx / 4xx / p95 延迟；
  - `/v1/update` QPS 与失败率；
  - 数据库连接池和慢查询；
  - 包下载失败率；
  - Syncer 周期执行耗时；
  - 更新授予数量、安装成功率、回滚 / 异常状态数量。

## 12. 部署拓扑

### 12.1 单节点

```mermaid
flowchart TD
  U[User] --> LB[HTTPS LB]
  D[Omaha Client] --> LB
  LB --> N[Nebraska Container]
  N --> PG[(PostgreSQL)]
  N --> V[(Package Volume)]
```

### 12.2 多副本 / 分布式

```mermaid
flowchart TD
  User --> LB1[Admin LB]
  Client --> LB2[Omaha / Edge LB]
  LB1 --> Control[Control Node(s)]
  LB2 --> Edge[Edge Node(s)]
  Control --> PG[(PostgreSQL)]
  Edge --> PG
  Control --> Shared[(Shared Package Storage)]
  Edge --> Shared
  Control --> Upstream[Flatcar Update Service]
```

注意事项：

- admin 写流量应只路由到 `control` 节点；
- Omaha 高并发流量可路由到 `edge` 或只读能力节点；
- 多副本共享同一 PostgreSQL；
- 包目录必须一致，或统一使用对象存储；
- 每个实例可使用 `NEBRASKA_INSTANCE_MODE` 或 `-instance-mode` 设置角色。

## 13. 关键风险与设计约束

| 风险 | 控制方式 |
| --- | --- |
| 更新风暴 | 分组周期最大更新数、安全模式、暂停发布 |
| 不可用版本导致设备失联 | 通道最低版本保护、灰度、版本状态检查 |
| 多节点包不一致 | 共享存储、对象存储或统一上传路径 |
| token / session 泄露 | HTTPS、安全 Cookie、最小角色、短有效期 |
| 数据库单点 | 高可用 PostgreSQL、备份、恢复演练 |
| 误删生产数据 | 禁止对生产库执行 `initdb`，迁移前备份 |
| Omaha 端点滥用 | 反向代理限流、隐藏端点后缀、网络隔离 |

## 14. 扩展指南

### 14.1 新增管理 API

1. 修改 `backend/api/spec.yaml`；
2. 执行 `make -C backend codegen`；
3. 在 `pkg/handler/*` 实现 handler；
4. 在 `pkg/api/*` 实现领域逻辑与 SQL；
5. 补充 Go 测试；
6. 在 `frontend/src/api/API.ts` 与数据模型中新增调用；
7. 在前端组件 / 页面中接入；
8. 更新 OpenAPI 文档与功能说明。

### 14.2 新增页面

1. 在 `frontend/src/components/` 建立业务组件；
2. 在 `src/components/Main.tsx` 注册嵌套路由；
3. 通过 `APIContext` 或 `API` 类访问后端；
4. 使用 i18next 提取文案；
5. 补充 Vitest / Playwright / Storybook 场景。

### 14.3 数据库迁移

1. 在 `backend/pkg/api/db/migrations/` 添加下一个编号的 `.sql`；
2. 使用 `-- +migrate Up` 和 `-- +migrate Down`；
3. 保证迁移幂等、可回滚、不破坏现有数据；
4. 更新初始化文档和受影响 API。

## 15. 参考资料

- [Omaha Server Protocol V2](https://github.com/google/omaha/blob/main/doc/ServerProtocolV2.md)
- [go-omaha](https://github.com/flatcar/go-omaha)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [OIDC Core](https://openid.net/specs/openid-connect-core-1_0.html)
- [RFC 9068: JWT Access Tokens](https://www.rfc-editor.org/rfc/rfc9068)
- [PostgreSQL 文档](https://www.postgresql.org/docs/)
- [React Router 文档](https://reactrouter.com/)
- [Vite 文档](https://vite.dev/)
