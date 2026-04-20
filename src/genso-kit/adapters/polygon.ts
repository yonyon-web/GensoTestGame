/**
 * genso-kit/adapters/polygon.ts
 *
 * Polygon チェーン経由でウォレットの NFT 一覧を取得するアダプター。
 * ethers.js v6 を使用。
 *
 * 仕組み:
 *   1. balanceOf(walletAddress) でトークン数を取得
 *   2. tokenOfOwnerByIndex(walletAddress, index) でトークンIDを列挙
 *   3. tokenURI(tokenId) でメタデータURLを取得
 *   4. メタデータAPIを呼んで生データを取得
 *   5. normalize 関数で GKNft 型に変換
 *
 * 使い方:
 * ```typescript
 * import { GKNftClient } from '../../genso-kit/nft';
 * import { PolygonAdapter } from '../../genso-kit/adapters/polygon';
 *
 * const client = new GKNftClient(new PolygonAdapter());
 * const nfts = await client.getAllNfts('0xYourWalletAddress');
 * ```
 */

import { ethers } from 'ethers';
import type { GKAdapter, GKCollection, GKNft } from '../types';
import {
  normalizeEquipment,
  normalizeBlock,
  normalizeItem,
} from '../nft';

// ---------------------------------------------------------------------------
// コントラクト設定
// ---------------------------------------------------------------------------

/** Polygon RPC エンドポイント（公開エンドポイント、制限あり） */
const POLYGON_RPC = 'https://polygon-rpc.com';

/** ERC721 Enumerable の最小ABI */
const ERC721_ENUMERABLE_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)',
  'function tokenURI(uint256 tokenId) view returns (string)',
] as const;

/** 各コレクションのコントラクト情報 */
interface ContractConfig {
  address: string;
  collection: GKCollection;
  /** メタデータAPIのURLテンプレート（{id} をトークンIDに置換） */
  metadataUrl: (tokenId: string) => string;
}

const CONTRACTS: ContractConfig[] = [
  {
    address: '0xC7a096b4c6610ba3a836070333ff7922b9866a36',
    collection: 'equipment_v1',
    metadataUrl: (id) => `https://api01.genso.game/api/metadata/${id}`,
  },
  {
    address: '0x0a77f356cf1de1727145e66c92254881ac3da34b',
    collection: 'equipment_v2',
    metadataUrl: (id) => `https://api01.genso.game/api/genso_v2_metadata/${id}`,
  },
  {
    address: '0xbD749767A067751f42bFc547Ad3809845108fa19',
    collection: 'block',
    metadataUrl: (id) => `https://api-market.genso.game/api/metadata/blocks/${id}`,
  },
  {
    address: '0xa72815200BA44a2472b24EbE22E453e49904eC33',
    collection: 'item',
    metadataUrl: (id) => `https://api-consumption.genso.game/game/consumption/${id}`,
  },
];

// ---------------------------------------------------------------------------
// PolygonAdapter
// ---------------------------------------------------------------------------

export class PolygonAdapter implements GKAdapter {
  private provider: ethers.JsonRpcProvider;

  constructor(rpcUrl: string = POLYGON_RPC) {
    this.provider = new ethers.JsonRpcProvider(rpcUrl);
  }

  async getAllNfts(walletAddress?: string): Promise<GKNft[]> {
    if (!walletAddress) {
      console.warn('[PolygonAdapter] walletAddress が指定されていません。空配列を返します。');
      return [];
    }
    const results = await Promise.allSettled(
      CONTRACTS.map((config) => this.fetchCollection(walletAddress, config))
    );
    return results
      .filter((r): r is PromiseFulfilledResult<GKNft[]> => r.status === 'fulfilled')
      .flatMap((r) => r.value);
  }

  async getNftsByCollection(
    walletAddress: string,
    collection: GKCollection
  ): Promise<GKNft[]> {
    const config = CONTRACTS.find((c) => c.collection === collection);
    if (!config) return [];
    return this.fetchCollection(walletAddress, config);
  }

  // -------------------------------------------------------------------------
  // 内部処理
  // -------------------------------------------------------------------------

  private async fetchCollection(
    walletAddress: string,
    config: ContractConfig
  ): Promise<GKNft[]> {
    const contract = new ethers.Contract(
      config.address,
      ERC721_ENUMERABLE_ABI,
      this.provider
    );

    const balance: bigint = await contract['balanceOf'](walletAddress);
    const count = Number(balance);
    if (count === 0) return [];

    // tokenOfOwnerByIndex を並列実行してトークンIDを取得
    const tokenIds = await Promise.all(
      Array.from({ length: count }, (_, i) =>
        contract['tokenOfOwnerByIndex'](walletAddress, i).then(
          (id: bigint) => id.toString()
        )
      )
    );

    // メタデータAPIを並列で叩いてNFTデータを取得
    const nfts = await Promise.allSettled(
      tokenIds.map((tokenId) => this.fetchNft(tokenId, config))
    );

    return nfts
      .filter((r): r is PromiseFulfilledResult<GKNft> => r.status === 'fulfilled')
      .map((r) => r.value);
  }

  private async fetchNft(tokenId: string, config: ContractConfig): Promise<GKNft> {
    const url = config.metadataUrl(tokenId);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`[PolygonAdapter] メタデータ取得失敗: ${url} → ${res.status}`);
    }
    const raw = (await res.json()) as Record<string, unknown>;

    switch (config.collection) {
      case 'equipment_v1':
        return normalizeEquipment('equipment_v1', tokenId, raw);
      case 'equipment_v2':
        return normalizeEquipment('equipment_v2', tokenId, raw);
      case 'block':
        return normalizeBlock(tokenId, raw);
      case 'item':
        return normalizeItem(tokenId, raw);
    }
  }
}
