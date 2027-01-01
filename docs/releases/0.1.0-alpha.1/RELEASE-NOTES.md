# Knotwork 0.1.0-alpha.1

2026-12-31 · 首个公开预览版 · [安装与升级](https://yinpeng.github.io/knotwork-site/guide.html#builds) · [使用指南](https://yinpeng.github.io/knotwork-site/guide.html)

**已安装首发包的用户无需重新安装。** 本次为同一构建补记版本号。运行 `knotwork --version`，看到 `0.1.0-dev` 和提交 `f121aecf55e3` 即可确认是本版。原包名、下载地址和校验值均保留。仅凭 `0.1.0-dev` 无法识别版本。

## 首发功能

- 用 Markdown 维护任务卡，将需求和附件随 Git 提交。为每次交付固定需求版本和代码基线。
- 用独立 Git 工作树实现、评审和修订。可按角色配置 Codex 或 Claude Code。
- 正式评审通过后运行项目配置的验证。可要求人工验收，通过后再集成。
- 在本机 Web 工作台查看任务、交付时间线、评审结论与文件差异，处理暂停、恢复和集成。

## 运行与升级

支持 macOS Apple Silicon 和 Linux x86_64（glibc，需 libgcc_s）。安装 Git 后即可在本机项目使用工作台。调用 Agent 需自行安装、配置并登录相应 CLI，可能产生费用。macOS 包未经 Apple Developer ID 签名和公证。

本次记录版本号不改变程序、数据库或项目配置。早期内部试用版未验证跨版本恢复。更换程序前请结束交付、停止项目中的运行和工作台，备份项目文件及 .knotwork/。保留旧二进制不能保证旧版可读取新版写入的数据。

## 下载核对

请按平台选择下方附件。手动下载时用 SHA256SUMS 核对，并保留随包的许可和第三方声明。软件适用 Authine [二进制预览版使用许可](https://yinpeng.github.io/knotwork-site/PREVIEW.txt)。GitHub 自动生成的源码压缩包仅包含站点快照。

[发布清单](https://yinpeng.github.io/knotwork-site/releases/0.1.0-alpha.1/manifest.json) · [原始发行记录](https://github.com/yinpeng/knotwork-site/releases/tag/v0.1.0-dev.f121aecf55e3)
