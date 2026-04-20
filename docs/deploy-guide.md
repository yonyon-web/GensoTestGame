# GitHub Pages デプロイ手順

このキットで作ったゲームを GitHub Pages で公開する手順。

---

## 前提

- GitHub アカウントがある
- リポジトリが GitHub にプッシュ済み
- `npm run build` が成功する

---

## 手順

### 1. ビルドする

```bash
npm run build
```

`dist/` フォルダにビルド済みファイルが生成される。

### 2. GitHub Actions を設定する

リポジトリに `.github/workflows/deploy.yml` を作成:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - run: npm install
      - run: npm run build

      - uses: actions/configure-pages@v4

      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

      - id: deployment
        uses: actions/deploy-pages@v4
```

### 3. GitHub の設定

1. リポジトリの **Settings** → **Pages**
2. **Source** を `GitHub Actions` に設定

### 4. プッシュして自動デプロイ

```bash
git add .
git commit -m "deploy"
git push origin main
```

Actions が自動実行され、数分後に公開URLが発行される。

---

## 公開URLの形式

```
https://{GitHubユーザー名}.github.io/{リポジトリ名}/
```

例: `https://yamada.github.io/my-genso-battle/`

---

## vite.config.ts の base 設定

サブディレクトリにデプロイする場合（通常のGitHub Pages）、
`vite.config.ts` に `base` を追加:

```typescript
export default defineConfig({
  base: '/your-repo-name/',  // ← リポジトリ名を入れる
  build: { ... }
});
```

---

## ゲームをポータルに登録する

デプロイが完了したら、キット内で `/submit-portal` を実行すると
genso-games-portal への PR を自動作成できる（Claude Code で使用）。
