<div align="center">

![open-prompt Logo](https://img.shields.io/badge/open--prompt-确定性提示词工程-blue?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAyTDIgN2wxMCA1IDEwLTUtMTAtNXoiPjwvcGF0aD48cGF0aCBkPSJNMiAxN2wxMCA1IDEwLTVNNyA4bDggOHY4Ij48L3BhdGg+PC9zdmc+)

# open-prompt

### **提示词工程不再是魔法，而是确定性工程**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com/ai-zen-future/open-prompt)
[![codecov](https://codecov.io/gh/ai-zen-future/open-prompt/branch/main/graph/badge.svg)](https://codecov.io/gh/ai-zen-future/open-prompt)

**将提示词工程从艺术转化为科学的四层架构系统**

[English](README.md) | [中文](README.zh-CN.md)

[核心特性](#-核心特性) • [快速开始](#-快速开始) • [系统架构](#-系统架构) • [文档](#-文档) • [贡献](#-贡献指南)

</div>

---

## 📖 项目概述

**open-prompt** 将基于直觉的提示词工程转化为**确定性、系统化的流程**。通过分解用户意图并应用经过验证的认知结构框架，系统能够生成针对不同 LLM 提供商优化的生产级提示词。

<img width="1200" height="654" alt="image" src="https://github.com/user-attachments/assets/075ef161-b244-4ce1-8dc3-a31a1e2e1f94" />
<img width="1200" height="654" alt="image" src="https://github.com/user-attachments/assets/3faa1bc8-bc64-4aa1-8c12-6203baec6b57" />


### 🎯 为什么选择 open-prompt？

| 传统方法          | open-prompt               |
| ----------------- | ------------------------- |
| ❌ 试错法         | ✅ **系统性分解**         |
| ❌ 千篇一律       | ✅ **多变体生成**         |
| ❌ 非结构化提示词 | ✅ **PromptIR™ 中间格式** |
| ❌ 特定提供商     | ✅ **多提供商优化**       |
| ❌ 手动调整       | ✅ **自动框架选择**       |

---

## ✨ 核心特性

### 🧠 四层架构

- **第一层 - 意图分类器**：多意图检测与置信度评分
- **第二层 - 结构框架选择器**：将意图映射到最优认知框架（CoT、MECE、SCQA 等）
- **第三层 - PromptIR 生成器**：创建结构化中间表示
- **第四层 - 最终提示词构造器**：提供商优化输出（GPT、Claude、通用）

### 🎨 提供商优化输出

- **通用风格**：提供商无关，平衡方案（默认）
- **GPT 风格**：针对 OpenAI GPT 优化（命令式，编号列表）
- **Claude 风格**：针对 Anthropic Claude 优化（协作式，自然流畅）
- **格式支持**：单字符串或消息数组，兼容 API
- **多语言**：自动检测中文、日文、韩文、英文

### 📦 PromptIR™ - 结构化中间表示

每个提示词都表示为包含以下内容的结构化对象：

- 角色、目标、上下文、约束、流程、输出
- 结构框架与模板
- 可选的工具和终止条件

### 🔌 LLM 无关设计

- 统一接口支持 OpenAI、Anthropic、Qwen 等多个提供商
- 简单的提供商集成
- 内置监控和性能追踪

### 💻 交互式 Web 界面

- **可视化工作流**：逐步可视化提示词生成过程。
- **阶段控制**：意图分类、框架选择和 PromptIR 的详细视图。
- **实时预览**：实时查看配置更改如何影响输出。
- **一键复制**：轻松将生成的提示词复制到剪贴板。

---

## 📊 应用场景

- **内容策略**：SEO 评估、EEAT 分析、内容优化
- **技术文档**：API 文档、技术指南、教程
- **商务沟通**：报告、演示、战略计划
- **问题解决**：调试、系统设计、架构决策
- **数据分析**：通过复杂数据集进行结构化推理

---

## 🏗️ 系统架构

```
┌─────────────────────────────────────────────────────────────────────┐
│                        用户输入                                      │
│  "生成一个基于 SEO EEAT 来评测文章的 Prompt"                        │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│  第一层：意图分类器 (LAYER 1: INTENT CLASSIFIER)                    │
│  • 多意图检测，带置信度评分                                         │
│  • 每个意图：推理过程 + 建议方向                                    │
│  输出: [SEO 内容评估 (95%), 质量评估 (88%)]                        │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│  第二层：结构框架选择器 (LAYER 2: STRUCTURE FRAMEWORK SELECTOR)     │
│  • 将意图映射到最优思维框架                                         │
│  • 从 CoT、MECE、SCQA、ToT、ReAct 中选择或创建自定义框架           │
│  输出: [CoT (0.92), MECE (0.87)]                                   │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│  第三层：PromptIR 生成器 (LAYER 3: PROMPT IR GENERATOR)             │
│  • 创建笛卡尔积：意图 × 框架                                         │
│  • 为每个组合生成结构化 PromptIR                                    │
│  输出: 每个用户输入生成 2-6 个 PromptIR 变体                       │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│  第四层：最终提示词构造器 (LAYER 4: FINAL PROMPT CONSTRUCTOR)       │
│  • 将 PromptIR 转换为精炼的、即用型提示词                           │
│  • 风格模式：通用 | GPT | Claude                                   │
│  输出: 可部署的生产级提示词                                         │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      最终提示词输出                                  │
│  针对目标提供商优化，具有适当的结构和语言                           │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 快速开始

### 前置要求

- Node.js >= 18.0.0
- pnpm（推荐）或 npm

### 安装

```bash
# 克隆仓库
git clone https://github.com/ai-zen-future/open-prompt.git
cd open-prompt

# 安装依赖
pnpm install

# 构建所有包
pnpm build

# 启动网站
pnpm dev
```

### 基本用法

```typescript
import { OpenAIProvider } from "@open-prompt/core";
import {
  IntentClassifier,
  StructureFrameworkSelector,
  PromptIRGenerator,
  FinalPromptConstructor,
} from "@open-prompt/core";

// 初始化 LLM 客户端
const llmClient = new OpenAIProvider({
  apiKey: process.env.OPENAI_API_KEY,
  model: "gpt-4o-mini",
});

// 初始化四层架构
const intentClassifier = new IntentClassifier(llmClient, "gpt-4o-mini");
const frameworkSelector = new StructureFrameworkSelector(
  llmClient,
  "gpt-4o-mini",
);
const promptIRGenerator = new PromptIRGenerator(llmClient, "gpt-4o-mini");
const finalConstructor = new FinalPromptConstructor(llmClient, "gpt-4o-mini");

// 生成优化的提示词
const userInput = "生成一个基于 SEO EEAT 来评测文章的 Prompt";

// 第一层：分类意图
const intentResult = await intentClassifier.classify({ userInput });

// 第二层：选择结构框架
const frameworks = await frameworkSelector.select({
  userInput,
  intents: intentResult.categories.flatMap((c) => c.intents),
});

// 第三层：生成 PromptIR
const promptIRResult = await promptIRGenerator.generate({
  userInput,
  intentResult,
  frameworkResult: frameworks,
});

// 第四层：构建最终提示词
const finalPrompt = await finalConstructor.construct({
  promptIR: promptIRResult.combinations[0].promptIR,
  styleMode: "gpt",
  outputFormat: "string",
  originalUserInput: userInput,
});

console.log(finalPrompt.finalPrompt.content);
```

---

## 📚 文档

- [核心架构](./docs/spec/core-capabilities.md) - 详细架构文档
- [API 参考](.todo) - 完整 API 文档
- [结构框架](.todo) - 框架选择指南 [待办]
- [贡献指南](.todo) - 贡献准则 [待办]
- [更新日志](.todo) - 版本历史和变更 [待办]

---

## 🤝 贡献指南

我们欢迎贡献！

**开发流程：**

1. Fork 本仓库
2. 创建您的特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交您的更改 (`git commit -m '添加某个很棒的功能'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

---

## 🗺️ 路线图

- [x] 启动阶段：定义整体架构和核心能力，仅支持编程方式调用
- [x] 用户界面：构建用于提示词生成和实验的 UI（网站）。
- [ ] 代码风格提示词工程：添加提示词版本控制、代码级差异对比和 A/B 测试工作流
- [ ] 提示词小模型：训练专用于提示词生成的微调紧凑模型，优化速度和准确性
- [ ] 集成提示词库/市场：一站式提示词发现平台，聚合而非托管提示词来源

---

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](./LICENSE) 文件

---

## 📮 联系与社区

- **问题反馈**：[GitHub Issues](https://github.com/ai-zen-future/open-prompt/issues)
- **讨论交流**：[GitHub Discussions](https://github.com/ai-zen-future/open-prompt/discussions)

---

<div align="center">

**由 open-prompt 团队用 ❤️ 构建**

[⬆ 返回顶部](#open-prompt)

</div>
