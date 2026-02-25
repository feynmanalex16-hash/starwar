# 星际先锋 (Star Pioneer)

一个基于 React + Vite + Tailwind CSS 开发的星际射击游戏。

## 部署到 Vercel 指南

由于当前环境限制，我无法直接为您操作 GitHub 和 Vercel 界面，但您可以按照以下步骤轻松完成部署：

### 1. 同步到 GitHub
1. 在 GitHub 上创建一个新的仓库（Repository）。
2. 在您的本地终端（或如果您下载了代码到本地）执行以下命令：
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <您的仓库URL>
   git push -u origin main
   ```

### 2. 部署到 Vercel
1. 登录 [Vercel 官网](https://vercel.com/)。
2. 点击 **"Add New"** -> **"Project"**。
3. 导入您刚刚创建的 GitHub 仓库。
4. Vercel 会自动识别这是一个 Vite 项目。
5. 点击 **"Deploy"**。
6. 部署完成后，您的游戏就可以通过 Vercel 提供的 URL 在线运行了！

## 项目说明
- **技术栈**: React 19, Vite, Tailwind CSS, Motion (Framer Motion), Lucide React.
- **特性**: 
  - 三种可选初始武器（激光、重炮、导弹）。
  - 独特的武器大招系统。
  - 实时合成的背景音乐。
  - 成就系统与关卡升级。
