# Banana 3 Creator

开源 **Banana 3 创作工作台**：在浏览器里完成 8K 文生图、透明贴纸、参考图、增强修复、直超分与提示词拆层。

**不绑定任何单一供应商。** 你只需填写自己的 **Base URL + API Token**，即可对接各类中转站 / 聚合网关的生图接口，并同时支持：

| 协议 | 用途 | 路径 |
|------|------|------|
| **OpenAI Images（推荐，兼容面最广）** | 多数中转站生图 | `POST {BaseURL}/v1/images/generations` |
| **Google 原生** | Gemini `generateContent` | `POST {BaseURL}/v1beta/models/{model}:generateContent` |

Token 与配置仅保存在本机浏览器 `localStorage`，不会上传到第三方。

---

## 界面预览

### 创作工作台

左右分栏：左侧参数与提示词，右侧成片预览。类型 / 分辨率 / 画幅等均为下拉选择，方便一屏操作。

![创作工作台](docs/screenshots/workbench.jpg)

### 连接设置

自行配置协议、Base URL、Token、模型 ID 与超时。适配各种中转站，也可切到 Google 原生协议。

![连接设置](docs/screenshots/settings.png)

---

## 功能一览

| 类型 | 说明 |
|------|------|
| **文生图** | `prompt` + `image_size`（1K/2K/4K/8K）+ `aspect_ratio` |
| **透明贴纸** | `background: TRANSPARENT` + 建议 `output_format: png` |
| **参考图生** | 上传 / 粘贴参考图 + 提示词 |
| **增强修复** | 图 + 文案提清晰、保构图（不要设 `UPSCALE`） |
| **直超分** | `task: UPSCALE`：只传图，不写提示、不设画幅 |
| **多图层** | 用拆层提示词引导多张输出（不必强开 `SVG_LAYERING`） |

默认模型 ID：`gemini-nano-banana-3`（可在设置中修改）。

---

## 快速开始

```bash
cd banana3-creator
npm install
npm run dev
```

浏览器打开： [http://localhost:5177/](http://localhost:5177/)

---

## 配置教程

### 1. 打开「接口设置」

点击右上角 **接口设置**，填写连接信息。配置只存本机。

### 2. 粘贴配置（可直接复制）

按你的网关二选一。把下面 JSON 里的占位符换成真实值，对应填进设置框即可。

#### A. 中转站 / OpenAI Images（最常见）

```json
{
  "protocol": "openai",
  "baseUrl": "https://YOUR_GATEWAY_HOST",
  "apiKey": "sk-YOUR_TOKEN",
  "model": "gemini-nano-banana-3",
  "timeoutMs": 180000
}
```

- **Base URL**：填网关根地址，**不要**带末尾 `/`，**不要**写 `/v1`
- 实际请求：`{baseUrl}/v1/images/generations`
- Header：`Authorization: Bearer {apiKey}`

#### B. Google 原生协议

```json
{
  "protocol": "google",
  "baseUrl": "https://YOUR_GATEWAY_HOST",
  "apiKey": "sk-YOUR_TOKEN",
  "model": "gemini-nano-banana-3",
  "timeoutMs": 180000
}
```

- 实际请求：`{baseUrl}/v1beta/models/{model}:generateContent`
- 图像参数走 `generationConfig.imageConfig`（`imageSize` / `aspectRatio` / `background` / `task`）
- 参考图以 `inlineData`（Base64，无 `data:` 前缀）传入

### 3. 字段对照（香蕉 3）

| OpenAI Images（中转站） | Google 原生 |
|-------------------------|-------------|
| `image_size` | `generationConfig.imageConfig.imageSize` |
| `aspect_ratio` | `imageConfig.aspectRatio`（`UPSCALE` 时不要传） |
| `background` | `imageConfig.background` |
| `task` | `imageConfig.task`（如 `UPSCALE`） |
| `output_format` | `responseFormat.image.mimeType` |
| `image` / `images` | `parts[].inlineData` |

### 4. 注意事项

1. Banana 3 多为**同步**生图，8K / 超分请把超时调大（默认 180000 ms）。
2. **直超分**：不要填提示词、不要设画幅，必须有输入图。
3. **透明底**：请用 PNG。
4. 不同中转站对扩展字段支持程度可能不同；本工作台按香蕉 3 完整字段组装请求，兼容面以你的网关为准。

---

## 协议兼容说明

- **面向中转站**：默认 OpenAI Images，改 Base URL + Token 即可切换网关，无需改代码。
- **面向 Google 原生**：设置里将协议切到「Google 原生」，自动走 `generateContent`。
- **不内置**任何商业中转域名或密钥；开源、可自托管、可二次开发。

---

## 技术栈

- Vite + React + TypeScript
- Tailwind CSS v4
- Zustand（设置 / 历史）

---

## License

按仓库 License 使用与分发。
