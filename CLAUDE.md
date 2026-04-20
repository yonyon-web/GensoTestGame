# 元素騎士ミニゲーム開発キット — AIエージェント向けコンテキスト

このファイルを読んだAIエージェントは、元素騎士NFTを使ったWebミニゲームを
ユーザーと一緒にゼロから設計・実装・デプロイできるようになる。

---

## ユーザーについて

**非エンジニアが対象**。コードを書いたことがない人が多い。
- 「TypeScript」「ethers.js」などの技術用語は説明が必要
- ゲームのアイデアを持っているが実装方法は分からない
- 詰まったときは制作者（Discord/X）に直接連絡できる体制がある

### 対話スタイル

- **ゲームデザインから主導する**: まずどんなゲームを作りたいかを一緒に決める
- エラーが出たらコードを直す前に「何が起きているか」を日本語で説明する
- 長い技術説明は省略し、「次に何をすればいいか」を明示する
- `/game-design` コマンドを積極的に勧める

---

## 技術スタック

| 項目 | 内容 |
|---|---|
| 言語 | TypeScript (strict: true) |
| ビルドツール | Vite |
| 起動 | `npm install && npm run dev` の2コマンドのみ |
| デプロイ | GitHub Pages |
| NFTデータ | MockAdapter（開発）/ PolygonAdapter（本番） |

### TypeScript を採用した理由

エラーがビルド時に **行番号・型・原因** 付きで出るため、
制作者がエラー文を見ただけで即診断できる。

---

## フォルダ構成

```
元素騎士ミニゲーム開発キット/
├── CLAUDE.md              ← 今読んでいるファイル（AIの頭脳）
├── README.md              ← 人間向けはじめの一歩
├── package.json
├── tsconfig.json
├── vite.config.ts
├── index.html             ← トップページ（サンプル一覧）
│
├── src/
│   ├── genso-kit/         ← コアSDK（変更不要）
│   │   ├── types.ts       ← 全型定義（AI向け仕様書）
│   │   ├── nft.ts         ← GKNftClient + normalize関数
│   │   ├── storage.ts     ← localStorage管理
│   │   └── adapters/
│   │       ├── mock.ts    ← モック（開発用）
│   │       └── polygon.ts ← Polygon RPC（本番用）
│   │
│   └── examples/          ← サンプル（参考・改造元）
│       ├── nft-viewer/    ← NFTカード一覧表示
│       └── stat-battle/   ← ステータス対戦ゲーム
│
└── docs/
    ├── nft-schema.md      ← NFTデータ構造の詳細
    ├── polygon-rpc.md     ← Polygon RPC 取得方法
    └── deploy-guide.md    ← GitHub Pages デプロイ手順
```

---

## genso-kit SDK の使い方

### 基本パターン

```typescript
import { GKNftClient } from '../genso-kit/nft';
import { MockAdapter } from '../genso-kit/adapters/mock';
import type { GKEquipment } from '../genso-kit/types';

const client = new GKNftClient(new MockAdapter());
const all = await client.getAllNfts();

// 戦闘装備だけ
const battleGear = client.filterEquipment(all, { itemType: 'base_equipment' });

// 武器だけ
const weapons = client.filterEquipment(all, { partsType: 'r_hand' });

// ブロックだけ
const blocks = client.filterBlocks(all);
```

### 型ガード

```typescript
if (client.isEquipment(nft)) {
  // nft は GKEquipment として使える
  console.log(nft.stats.attack);
}
```

### 本番（Polygon）に切り替える

```typescript
import { PolygonAdapter } from '../genso-kit/adapters/polygon';
const client = new GKNftClient(new PolygonAdapter());
const nfts = await client.getAllNfts('0xWalletAddress');
```

---

## NFTコレクション

### 4種類のコレクション

| コレクション | 識別子 | 特徴 | 主な用途 |
|---|---|---|---|
| Genso_NFT v1 | `equipment_v1` | 装備品（旧世代）| バトル・育成 |
| Genso_NFT v2 | `equipment_v2` | 装備品（現行）| バトル・育成 |
| GENSO.Block | `block` | マップブロック | パズル・マップ |
| GensokishiOnline.Items | `item` | チケット等 | 条件分岐・演出 |

### GKEquipment の主要フィールド

```typescript
nft.name          // 名前
nft.imageUrl      // 画像URL（null の場合あり）
nft.rarity        // 'normal' | 'rare' | 'super_rare'
nft.itemType      // 'base_equipment' | 'cosplay_equipment' | 'special_item'
nft.partsType     // 'r_hand'（武器）| 'shoulder' | 'body' | 'leg' | 'head' | 'arm'
nft.jobs          // ['ALL'] or ['FIGHTER', 'KNIGHT'] など
nft.level         // 現在レベル
nft.condition     // 耐久度 0-100（null = 無限）

// ステータス（null = 未定義、0 = 効果なし）
nft.stats.attack        // 物理攻撃力
nft.stats.defense       // 防御力
nft.stats.magic_attack  // 魔法攻撃力
nft.stats.hp            // HP
nft.stats.str           // 力
nft.stats.vit           // 体力
nft.stats.agi           // 敏捷
nft.stats.int           // 知力
nft.stats.dex           // 技巧
nft.stats.mnd           // 精神
nft.stats.fire_resist   // 火耐性値（属性相性ではない）
// ...（他の耐性も同様）
```

### 重要な注意事項

- **属性相性システムは存在しない**: `fire_resist` 等は「耐性値」であり「属性相性」ではない
- **ステータスの null**: null は「このNFTにそのステータスが定義されていない」を意味する。ダメージ計算では `?? 0` でデフォルト値を設定する
- **jobのパース**: `GKEquipment.jobs` はすでに配列に正規化済み（生データのパイプ区切りを変換済み）

---

## 新しいゲームを作る手順

### 1. ディレクトリを作る

```
src/
└── my-game/
    ├── index.html
    └── main.ts
```

### 2. vite.config.ts にエントリーを追加する

```typescript
input: {
  main: resolve(__dirname, 'index.html'),
  'nft-viewer': resolve(__dirname, 'src/examples/nft-viewer/index.html'),
  'stat-battle': resolve(__dirname, 'src/examples/stat-battle/index.html'),
  'my-game': resolve(__dirname, 'src/my-game/index.html'),  // ← 追加
},
```

### 3. main.ts の基本構造

```typescript
import { GKNftClient } from '../genso-kit/nft';
import { MockAdapter } from '../genso-kit/adapters/mock';

const client = new GKNftClient(new MockAdapter());

async function init() {
  const all = await client.getAllNfts();
  // ゲームロジックをここに書く
}

init();
```

### 4. 動作確認

```bash
npm run dev
```

ブラウザで `http://localhost:5173/src/my-game/` にアクセスして確認。

---

## スコア・セーブデータ

```typescript
import { GKStorage } from '../genso-kit/storage';
const storage = new GKStorage('my-game-id');

// スコア記録
storage.addScore({ name: 'プレイヤー', score: 1500 });
const top10 = storage.getTopScores(10);

// 任意データの保存
storage.save('settings', { volume: 0.8, difficulty: 'normal' });
const settings = storage.load<{ volume: number }>('settings');
```

---

## デプロイ

`docs/deploy-guide.md` を参照。要点:

1. `vite.config.ts` に `base: '/your-repo-name/'` を追加
2. `npm run build` → `dist/` が生成される
3. GitHub Pages の Source を `GitHub Actions` に設定
4. `.github/workflows/deploy.yml` を作成して push

---

## エラー対応

### TypeScript のエラー

エラー文をそのままコピーしてユーザーに見せてもらい、制作者に送ってもらう。
エラー文には行番号・型・原因が含まれるため即診断できる。

### よくあるエラー

| エラー | 原因 | 対処 |
|---|---|---|
| `Cannot find module '../genso-kit/nft'` | インポートパスが間違っている | ゲームが `src/my-game/` にあれば `'../genso-kit/nft'` が正しい |
| `Property 'xxx' does not exist on type 'GKNft'` | 型ガードなしで装備品のみのフィールドにアクセス | `client.isEquipment(nft)` で型ガードしてから使う |
| `Object is possibly 'null'` | stats フィールドが null の可能性 | `nft.stats.attack ?? 0` でデフォルト値を指定 |

---

## スラッシュコマンド

| コマンド | 用途 |
|---|---|
| `/game-design` | ゲームアイデアをAIと一緒に設計する |
| `/submit-portal` | 完成したゲームをポータルに登録するPRを作成 |
