# Nebraska 功能说明文档

> 本文档从用户、管理员、设备端和运维视角说明 Nebraska 的主要功能、操作流程、接口能力和典型场景。

## 1. 功能总览

| 模块 | 面向用户 | 核心能力 |
| --- | --- | --- |
| 应用管理 | 管理员 | 创建 / 编辑 / 删除应用，设置名称、描述、product ID |
| 通道管理 | 管理员 | 管理更新通道，绑定当前包，设置颜色和最低版本保护 |
| 包管理 | 管理员 | 创建包、上传包、维护版本、架构、哈希、大小和标签 |
| 分组管理 | 管理员 | 将实例按策略分组，控制发布节奏、窗口、超时和暂停状态 |
| 实例管理 | 管理员 / Viewer | 查看实例版本、状态、最后检查时间、状态历史和 OEM |
| 更新服务 | 设备 / Omaha 客户端 | 提供 update check、download info、event 上报能力 |
| 统计观测 | 管理员 / Viewer | 展示版本分布、状态曲线、发布进度和实例统计 |
| 活动时间线 | 管理员 / Viewer | 追踪配置变更、发布事件、异常和更新过程 |
| Flatcar 同步 | 管理员 / 运维 | 自动发现上游 Flatcar 更新并更新本地通道 |
| 认证授权 | 全部用户 | OIDC、GitHub、noop 模式和 admin/viewer 角色 |
| 分布式部署 | 运维 | `single`、`control`、`edge` 节点角色 |

## 2. 应用管理

### 2.1 功能说明

应用是更新的顶层对象，对应一个 Omaha product ID 或业务应用。一个应用下可以创建多个通道、包和分组。

### 2.2 字段

| 字段 | 说明 |
| --- | --- |
| `name` | 应用显示名称 |
| `description` | 应用描述 |
| `id` | Nebraska 内部 UUID |
| `product_id` | Omaha 协议中的 product ID |
| `created_ts` | 创建时间 |

### 2.3 操作

| 操作 | API |
| --- | --- |
| 分页查询应用 | `GET /api/apps` |
| 创建应用 | `POST /api/apps` |
| 查询应用 | `GET /api/apps/{appIDorProductID}` |
| 更新应用 | `PUT /api/apps/{appIDorProductID}` |
| 删除应用 | `DELETE /api/apps/{appIDorProductID}` |

### 2.4 注意事项

- 删除应用会级联影响其通道、包、分组和相关关系，请先确认所有关联资源。
- 可以使用内部 ID 或 product ID 查询，但接口路径参数语义需要与 OpenAPI 校验一致。
- Flatcar 应用通常保留默认通道命名，便于自动同步。

## 3. 通道管理

### 3.1 功能说明

通道表示一组可以指向特定版本包的发布入口。典型通道包括：

- `stable`
- `beta`
- `alpha`
- `edge`
- `lts-*`

通道本身不决定更新节奏；发布节奏由绑定该通道的分组策略控制。

### 3.2 主要字段

| 字段 | 说明 |
| --- | --- |
| `name` | 通道名称，同一应用内唯一 |
| `color` | UI 显示颜色 |
| `arch` | 通道架构，如 amd64 / arm64 |
| `package` | 当前指向的版本包，可为空 |
| `application_id` | 所属应用 |

### 3.3 操作

| 操作 | API |
| --- | --- |
| 分页查询通道 | `GET /api/apps/{appIDorProductID}/channels` |
| 创建通道 | `POST /api/apps/{appIDorProductID}/channels` |
| 查询通道 | `GET /api/apps/{appIDorProductID}/channels/{channelID}` |
| 更新通道 | `PUT /api/apps/{appIDorProductID}/channels/{channelID}` |
| 删除通道 | `DELETE /api/apps/{appIDorProductID}/channels/{channelID}` |

### 3.4 通道最低版本保护

Nebraska 支持为通道设置最低版本保护，避免设备被降级到不兼容版本。

| 操作 | API |
| --- | --- |
| 查询保护列表 | `GET /api/channels/{channelID}/floors` |
| 设置保护 | `PUT /api/channels/{channelID}/floors/{packageID}` |
| 移除保护 | `DELETE /api/channels/{channelID}/floors/{packageID}` |

保护记录包括通道 ID、包 ID、原因和创建时间。

## 4. 包管理

### 4.1 功能说明

包描述一个具体版本及 payload 位置。包可以由外部 URL 提供，也可以上传到 Nebraska 本地存储。

### 4.2 主要字段

| 字段 | 说明 |
| --- | --- |
| `version` | 包版本 |
| `type` | 包类型 |
| `arch` | 架构 |
| `url` | 包下载 URL |
| `filename` | 文件名 |
| `size` | 文件大小 |
| `hash` / `sha256` | 包完整性校验信息 |
| `description` | 描述 |
| `labels` | 附加标签 |
| `Flatcar action` | 可选的 postinstall、deadline、metadata 等扩展信息 |

### 4.3 操作

| 操作 | API |
| --- | --- |
| 分页查询包 | `GET /api/apps/{appIDorProductID}/packages` |
| 创建包元数据 | `POST /api/apps/{appIDorProductID}/packages` |
| 查询包 | `GET /api/apps/{appIDorProductID}/packages/{packageID}` |
| 更新包 | `PUT /api/apps/{appIDorProductID}/packages/{packageID}` |
| 删除包 | `DELETE /api/apps/{appIDorProductID}/packages/{packageID}` |
| 上传包 | `POST /api/apps/{appIDorProductID}/packages/upload` |
| 查询包可用的 floor 通道 | `GET /api/apps/{appIDorProductID}/packages/{packageID}/floor-channels` |

### 4.4 上传与托管

- 上传路径由 `-packages-upload-path` 或 `NEBRASKA_PACKAGES_UPLOAD_PATH` 配置。
- 服务端通过 `/packages/` 提供文件访问。
- 多副本部署必须使用共享卷或对象存储，否则上传文件只存在于单个节点。
- 生产环境应校验包来源、文件大小、哈希和访问权限。
- 建议上传完成后先做校验，再绑定到通道。

## 5. 分组管理

### 5.1 功能说明

分组是发布策略的执行单位。一个应用可以有多个分组，每个分组可绑定一个通道，并定义升级节奏。

### 5.2 主要字段

| 字段 | 说明 |
| --- | --- |
| `name` | 分组名称，同一应用内唯一 |
| `description` | 分组描述 |
| `channel` | 分组跟随的通道 |
| `rollout_in_progress` | 是否处于发布中 |
| `policy_updates_enabled` | 是否允许自动更新 |
| `policy_safe_mode` | 是否启用安全模式 |
| `policy_office_hours` | 是否仅工作时间发布 |
| `policy_timezone` | 发布窗口使用的时区 |
| `policy_period_interval` | 策略周期 |
| `policy_max_updates_per_period` | 每个周期最大更新数 |
| `policy_update_timeout` | 更新超时时间 |
| `local_overrides` | 本地覆盖配置 |

### 5.3 操作

| 操作 | API |
| --- | --- |
| 分页查询分组 | `GET /api/apps/{appIDorProductID}/groups` |
| 创建分组 | `POST /api/apps/{appIDorProductID}/groups` |
| 查询分组 | `GET /api/apps/{appIDorProductID}/groups/{groupID}` |
| 更新分组 | `PUT /api/apps/{appIDorProductID}/groups/{groupID}` |
| 删除分组 | `DELETE /api/apps/{appIDorProductID}/groups/{groupID}` |
| 更新本地覆盖 | `PATCH /api/apps/{appIDorProductID}/groups/{groupID}/local_overrides` |

### 5.4 灰度发布建议

1. 创建测试分组，指向 beta 或 alpha 通道，限制每周期数量。
2. 小规模设备验证后，再扩大分组范围。
3. 生产分组启用安全模式，避免异常版本继续扩散。
4. 发布过程中可暂停分组，更新完成后再恢复。
5. 使用版本分布和状态时间线确认成功率后再切换更多设备。

## 6. 实例管理

### 6.1 功能说明

实例代表发起 Omaha 请求的机器或客户端。实例在首次请求更新时进入系统，并由应用 / 分组关联其当前状态。

### 6.2 展示信息

| 信息 | 说明 |
| --- | --- |
| ID / alias | 实例唯一标识和可读别名 |
| IP | 最近可见 IP |
| version | 当前安装版本 |
| status | 当前实例状态 |
| last check | 最近检查更新时间 |
| update granted time | 最近授予更新时间 |
| update in progress | 是否正在更新 |
| OEM | 实例 OEM 信息 |
| status history | 状态变化历史 |

### 6.3 操作

| 操作 | API |
| --- | --- |
| 查询分组实例 | `GET /api/apps/{appIDorProductID}/groups/{groupID}/instances` |
| 查询实例数量 | `GET /api/apps/{appIDorProductID}/groups/{groupID}/instancescount` |
| 查询实例详情 | `GET /api/apps/{appIDorProductID}/groups/{groupID}/instances/{instanceID}` |
| 查询状态历史 | `GET /api/apps/{appIDorProductID}/groups/{groupID}/instances/{instanceID}/status_history` |
| 更新实例信息 | `PUT /api/instances/{instanceID}` |

## 7. 发布与更新流程

### 7.1 典型发布流程

```mermaid
sequenceDiagram
  participant A as 管理员
  participant N as Nebraska
  participant C as Omaha Client
  participant S as Storage

  A->>N: 创建或上传版本包
  A->>N: 将包绑定到通道
  A->>N: 更新分组策略并开启 rollout
  C->>N: POST /v1/update
  N->>N: 匹配应用、实例、分组、通道和策略
  N->>C: 返回新版本、URL、大小和哈希
  C->>S: 下载 payload
  C->>N: 上报下载 / 安装 / 重启事件
  N->>N: 更新实例状态和版本
  A->>N: 查看进度、失败率和活动时间线
  A->>N: 确认后扩大或结束 rollout
```

### 7.2 客户端上报事件

Omaha 客户端通过 `/v1/update` 上报安装过程事件。Nebraska 会据此更新实例状态与状态历史。常见事件包括：

- 发现更新；
- 开始下载；
- 下载完成；
- 安装完成 / postinstall；
- 重启完成；
- 更新失败或错误码。

## 8. 统计与时间线

### 8.1 分组统计

| 能力 | API |
| --- | --- |
| 版本时间线 | `GET /api/apps/{appIDorProductID}/groups/{groupID}/version_timeline` |
| 状态时间线 | `GET /api/apps/{appIDorProductID}/groups/{groupID}/status_timeline` |
| 实例统计 | `GET /api/apps/{appIDorProductID}/groups/{groupID}/instances_stats` |
| 版本分布 | `GET /api/apps/{appIDorProductID}/groups/{groupID}/version_breakdown` |
| OEM 分布 | `GET /api/apps/{appIDorProductID}/groups/{groupID}/oem_breakdown` |

### 8.2 活动时间线

| 能力 | API |
| --- | --- |
| 分页查询活动 | `GET /api/activity` |

活动记录通常包含时间、严重级别、版本、应用、分组、通道和实例信息，用于快速定位异常发布或配置变更。

## 9. Flatcar 自动同步功能

### 9.1 使用条件

- 启用 `-enable-syncer`。
- 节点不能是 `edge` 模式。
- 服务必须能访问上游 Flatcar 更新地址。
- 如需托管包，必须配置可写包目录和正确的 Nebraska 公网 URL。

### 9.2 功能行为

- 周期检查 stable、beta、alpha、edge 和 lts-* 通道。
- 发现上游新版本后创建本地 package。
- 自动更新对应通道指向的版本。
- 可选下载并托管 payload。
- 支持 `-syncer-packages-url` 中使用 `{{ARCH}}` 和 `{{VERSION}}` 占位符。

### 9.3 配置示例

```bash
/nebraska/nebraska \
  -enable-syncer \
  -sync-interval=1h \
  -sync-update-url=https://public.update.flatcar-linux.net/v1/update/
```

托管包：

```bash
/nebraska/nebraska \
  -enable-syncer \
  -host-flatcar-packages \
  -flatcar-packages-path=/data/flatcar-packages \
  -nebraska-url=https://nebraska.example.com
```

## 10. 认证与角色功能

### 10.1 用户角色

| 角色 | 权限 |
| --- | --- |
| `admin` | 读取和修改应用、通道、包、分组、实例等资源 |
| `viewer` | 默认只读取资源和统计数据 |
| 未认证用户 | 除登录与健康检查外无法访问受保护 API |

### 10.2 OIDC 功能

- 支持标准 Authorization Code Flow 和 PKCE。
- 支持从 access token claim 或 UserInfo endpoint 提取角色。
- 支持自定义 scopes、角色路径、管理页和登出地址。
- 支持 `aud` 校验和自定义 CA。
- 前端回调路由为 `/auth/callback`，后端回调为 `/login/cb`。

### 10.3 GitHub 功能

- 使用 GitHub OAuth 登录。
- 根据 GitHub 组织团队映射只读或读写权限。
- 支持配置 GitHub Enterprise。
- 支持 webhook secret 校验。

### 10.4 本地开发

`auth-mode=noop` 仅用于开发或演示，生产环境不应开放。

## 11. 分布式与多节点功能

| 模式 | 功能 | 适用场景 |
| --- | --- | --- |
| `single` | 全量能力 | 默认部署 |
| `control` | 管理面、写路径、Syncer | 集中控制节点 |
| `edge` | 面向边缘设备的读取 / Omaha 服务，不接受 admin 写入 | 多区域或边缘部署 |

配置方式：

```bash
-instance-mode=control
```

或：

```bash
NEBRASKA_INSTANCE_MODE=control
```

注意事项：

- `edge` 节点不能启用 `-enable-syncer`。
- admin API 应路由到 control 或 single 节点。
- 多节点必须共享数据库和包存储。
- edge 节点的可用性取决于本地网络与数据库访问策略。

## 12. 前端页面功能

### 12.1 应用列表

- 展示应用和描述。
- 进入应用详情。
- 新建应用。
- 查看全局活动。

### 12.2 应用详情

- 查看应用基本信息。
- 管理通道和包。
- 创建、编辑、删除分组。
- 查看分组发布状态。

### 12.3 分组详情

- 展示当前通道和包。
- 修改发布策略。
- 暂停或恢复 rollout。
- 查看版本分布、状态曲线和实例列表。
- 查看版本时间线和活动。

### 12.4 实例列表 / 实例详情

- 按状态、版本等条件筛选实例。
- 查看实例当前版本与状态。
- 查看状态历史。
- 跟踪更新是否卡在下载、安装或重启阶段。

## 13. 常见使用场景

### 13.1 自定义应用灰度发布

1. 创建应用并填写 product ID。
2. 创建 beta 和 stable 通道。
3. 上传或登记版本包。
4. 创建测试分组并绑定 beta。
5. 限制每周期最大更新数。
6. 将测试实例加入分组。
7. 观察版本分布和错误率。
8. 将验证后的包发布到 stable。

### 13.2 Flatcar 通道同步

1. 启用 Syncer。
2. 保持 Flatcar 默认应用和通道。
3. 配置同步间隔。
4. 如需自建包源，启用托管并挂载持久化目录。
5. 通过 UI 或 API 检查通道是否自动指向新包。

### 13.3 紧急暂停更新

1. 进入对应分组。
2. 关闭自动更新或暂停 rollout。
3. 观察异常实例和状态时间线。
4. 必要时设置通道最低版本保护。
5. 修复包或策略后恢复发布。

### 13.4 故障排查

| 现象 | 检查点 |
| --- | --- |
| 客户端无更新响应 | 应用 ID / product ID、分组绑定通道、策略是否暂停、实例当前版本 |
| 更新 URL 不可达 | 包 URL、Nebraska 外部 URL、反向代理、包存储是否共享 |
| 更新不推进 | 分组周期上限、office hours、超时、实例事件是否上报 |
| 401 / 403 | token audience、角色 claim、admin/viewer 配置、团队授权 |
| 包下载不一致 | 多副本是否共享 `/packages/` 和 Flatcar 包目录 |
| 数据库连接失败 | `NEBRASKA_DB_URL`、网络、TLS、账号权限 |
| OIDC 回调失败 | redirect URI、issuer、scopes、CA 和 token 类型 |

## 14. 运维检查清单

### 14.1 上线前

- PostgreSQL 版本和备份策略确认。
- `NEBRASKA_DB_URL` 使用最小权限账号。
- HTTPS 和反向代理配置完成。
- 生产认证模式为 OIDC 或 GitHub。
- admin / viewer 角色最小化。
- 包目录持久化且权限受限。
- `/health` 接入负载均衡健康检查。
- 日志、指标和告警接入。

### 14.2 发布前

- 包版本、架构、哈希和大小正确。
- 包 URL 可从目标网络访问。
- 通道指向正确包。
- 分组策略和发布窗口正确。
- 有回滚或暂停方案。
- 首批实例规模可控。

### 14.3 发布中

- 监控实例状态和版本分布。
- 监控更新失败率与错误码。
- 观察下载与安装耗时。
- 保留暂停入口。
- 检查活动时间线。

## 15. API 快速示例

以下示例中的 token、host 和 ID 需要替换为实际值。

### 15.1 创建应用

```bash
curl -X POST 'http://localhost:8000/api/apps' \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: application/json' \
  -d '{"name":"Demo App","description":"Example application"}'
```

### 15.2 创建通道

```bash
curl -X POST 'http://localhost:8000/api/apps/<appID>/channels' \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: application/json' \
  -d '{"name":"stable","color":"#09BAC8","arch":"amd64"}'
```

### 15.3 创建分组

```bash
curl -X POST 'http://localhost:8000/api/apps/<appID>/groups' \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: application/json' \
  -d '{
    "name":"canary",
    "description":"Canary rollout group",
    "channel_id":"<channelID>",
    "policy_updates_enabled":true,
    "policy_safe_mode":true,
    "policy_office_hours":false,
    "policy_timezone":"UTC",
    "policy_period_interval":"1h",
    "policy_max_updates_per_period":5,
    "policy_update_timeout":"3h"
  }'
```

> 具体字段名、必填项和枚举值以 `backend/api/spec.yaml` 为准。

### 15.4 上传包

```bash
curl -X POST 'http://localhost:8000/api/apps/<appID>/packages/upload' \
  -H 'Authorization: Bearer <token>' \
  -F 'file=@/path/to/package.bin'
```

### 15.5 查询活动

```bash
curl 'http://localhost:8000/api/activity?limit=50' \
  -H 'Authorization: Bearer <token>'
```

## 16. 限制与建议

- 不应对生产数据库运行 `initdb`。
- `noop` 认证模式只用于本地开发。
- `-api-endpoint-suffix` 只是隐藏端点，不能替代认证和网络隔离。
- 多副本部署必须解决包文件一致性。
- 大规模实例下应关注数据库索引、统计查询和连接池。
- 手动上传包应结合病毒扫描、哈希校验和来源控制。
- 更新策略需要结合设备网络、重启窗口和业务容忍度设计。
