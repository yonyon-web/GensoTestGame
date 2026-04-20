# Polygon RPC 経由の NFT 取得

ethers.js v6 を使って Polygon チェーンからウォレットの NFT を取得する方法。

---

## PolygonAdapter を使う（推奨）

```typescript
import { GKNftClient } from '../genso-kit/nft';
import { PolygonAdapter } from '../genso-kit/adapters/polygon';

const client = new GKNftClient(new PolygonAdapter());

// ウォレットアドレスを指定して全コレクションを取得
const nfts = await client.getAllNfts('0xYourWalletAddress');
```

## MetaMask でウォレット接続する場合

```typescript
import { BrowserProvider } from 'ethers';
import { GKNftClient } from '../genso-kit/nft';
import { PolygonAdapter } from '../genso-kit/adapters/polygon';

async function connectAndLoad() {
  // MetaMask に接続
  if (!window.ethereum) {
    alert('MetaMask をインストールしてください');
    return;
  }

  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const walletAddress = await signer.getAddress();

  // PolygonAdapter はデフォルトで公開RPCを使う
  const client = new GKNftClient(new PolygonAdapter());
  const nfts = await client.getAllNfts(walletAddress);

  console.log(`${nfts.length} 個のNFTを取得しました`);
}
```

---

## 仕組みの解説

### 1. ERC721 Enumerable でトークンIDを列挙

```typescript
const contract = new ethers.Contract(contractAddress, ABI, provider);

// ウォレットが持つトークン数
const balance = await contract.balanceOf(walletAddress); // bigint

// インデックス指定でトークンIDを取得
const tokenId = await contract.tokenOfOwnerByIndex(walletAddress, 0); // bigint
```

### 2. メタデータAPIでデータを取得

トークンIDを使ってメタデータAPIを叩く:

```typescript
// equipment_v2 の例
const url = `https://api01.genso.game/api/genso_v2_metadata/${tokenId}`;
const response = await fetch(url);
const metadata = await response.json();
```

### 3. コントラクトアドレス一覧

| コレクション | アドレス |
|---|---|
| Genso_NFT v1 | `0xC7a096b4c6610ba3a836070333ff7922b9866a36` |
| Genso_NFT v2 | `0x0a77f356cf1de1727145e66c92254881ac3da34b` |
| GENSO.Block | `0xbD749767A067751f42bFc547Ad3809845108fa19` |
| GensokishiOnline.Items | `0xa72815200BA44a2472b24EbE22E453e49904eC33` |

---

## 注意事項

### RPC レート制限

公開 RPC エンドポイント (`https://polygon-rpc.com`) はレート制限がある。
大量のNFTを持つウォレットや、本番環境では [Alchemy](https://www.alchemy.com/) や [QuickNode](https://www.quicknode.com/) などの有料RPCを使うと安定する。

```typescript
// カスタムRPCを使う場合
const client = new GKNftClient(
  new PolygonAdapter('https://polygon-mainnet.g.alchemy.com/v2/YOUR_KEY')
);
```

### CORS

ブラウザからPolygon RPCを叩く場合はCORSの制限がある。
`polygon-rpc.com` はブラウザから直接呼び出せるが、プライベートRPCはCORS設定が必要な場合がある。

### 開発中はモックを使う

Polygon RPCを叩くたびに時間がかかるため、開発中は `MockAdapter` を使い、
完成後に `PolygonAdapter` に切り替えるワークフローを推奨。

```typescript
const IS_DEV = import.meta.env.DEV; // Vite の環境変数

import { MockAdapter } from '../genso-kit/adapters/mock';
import { PolygonAdapter } from '../genso-kit/adapters/polygon';

const adapter = IS_DEV ? new MockAdapter() : new PolygonAdapter();
const client = new GKNftClient(adapter);
```
