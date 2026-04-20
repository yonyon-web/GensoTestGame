/**
 * genso-kit/nft.ts
 *
 * GKNftClient — NFTデータ取得の統一インターフェース。
 * アダプターパターンを採用しており、MockAdapter / PolygonAdapter を差し替えて使う。
 *
 * 基本的な使い方:
 * ```typescript
 * import { GKNftClient } from '../../genso-kit/nft';
 * import { MockAdapter } from '../../genso-kit/adapters/mock';
 * import type { GKEquipment } from '../../genso-kit/types';
 *
 * const client = new GKNftClient(new MockAdapter());
 * const all = await client.getAllNfts();
 *
 * // 戦闘装備だけ絞り込む
 * const battleGear = client.filterEquipment(all, { itemType: 'base_equipment' });
 *
 * // ウォレットアドレスを指定してPolygonから取得する場合:
 * // const client = new GKNftClient(new PolygonAdapter());
 * // const nfts = await client.getAllNfts('0xYourWalletAddress');
 * ```
 */

import type {
  GKAdapter,
  GKCollection,
  GKEquipment,
  GKBlock,
  GKItem,
  GKNft,
} from './types';

// ---------------------------------------------------------------------------
// フィルタオプション型
// ---------------------------------------------------------------------------

export interface EquipmentFilterOptions {
  /** 装備品種別で絞り込む */
  itemType?: GKEquipment['itemType'];
  /** 装備部位で絞り込む ('r_hand' / 'shoulder' / 'body' / 'leg' / 'head' / 'arm' etc.) */
  partsType?: string;
  /** 対応ジョブで絞り込む（'ALL' は全ジョブとマッチする） */
  job?: string;
  /** コレクションバージョンで絞り込む */
  collection?: 'equipment_v1' | 'equipment_v2';
}

// ---------------------------------------------------------------------------
// GKNftClient
// ---------------------------------------------------------------------------

/**
 * 元素騎士NFTデータ取得クライアント。
 * アダプターを差し替えることでモック/実データを切り替えられる。
 */
export class GKNftClient {
  constructor(private readonly adapter: GKAdapter) {}

  // -------------------------------------------------------------------------
  // データ取得
  // -------------------------------------------------------------------------

  /** 全コレクションのNFTを取得する */
  async getAllNfts(walletAddress?: string): Promise<GKNft[]> {
    return this.adapter.getAllNfts(walletAddress);
  }

  /** 特定コレクションのNFTを取得する */
  async getNftsByCollection(
    walletAddress: string,
    collection: GKCollection
  ): Promise<GKNft[]> {
    return this.adapter.getNftsByCollection(walletAddress, collection);
  }

  // -------------------------------------------------------------------------
  // 型ガード
  // -------------------------------------------------------------------------

  /** GKEquipment かどうか判定する型ガード */
  isEquipment(nft: GKNft): nft is GKEquipment {
    return nft.collection === 'equipment_v1' || nft.collection === 'equipment_v2';
  }

  /** GKBlock かどうか判定する型ガード */
  isBlock(nft: GKNft): nft is GKBlock {
    return nft.collection === 'block';
  }

  /** GKItem かどうか判定する型ガード */
  isItem(nft: GKNft): nft is GKItem {
    return nft.collection === 'item';
  }

  // -------------------------------------------------------------------------
  // フィルタ（型安全）
  // -------------------------------------------------------------------------

  /**
   * 装備品のみ絞り込む。オプションで詳細条件を指定できる。
   *
   * @example
   * ```typescript
   * // 武器のみ
   * const weapons = client.filterEquipment(all, { partsType: 'r_hand' });
   *
   * // FIGHTERジョブの戦闘装備
   * const fighterGear = client.filterEquipment(all, {
   *   itemType: 'base_equipment',
   *   job: 'FIGHTER',
   * });
   * ```
   */
  filterEquipment(nfts: GKNft[], options: EquipmentFilterOptions = {}): GKEquipment[] {
    return nfts
      .filter((n): n is GKEquipment => this.isEquipment(n))
      .filter((e) => {
        if (options.itemType && e.itemType !== options.itemType) return false;
        if (options.partsType && e.partsType !== options.partsType) return false;
        if (options.collection && e.collection !== options.collection) return false;
        if (options.job) {
          const hasAll = e.jobs.includes('ALL');
          const hasJob = e.jobs.includes(options.job);
          if (!hasAll && !hasJob) return false;
        }
        return true;
      });
  }

  /** ブロックのみ絞り込む */
  filterBlocks(nfts: GKNft[]): GKBlock[] {
    return nfts.filter((n): n is GKBlock => this.isBlock(n));
  }

  /** アイテムのみ絞り込む */
  filterItems(nfts: GKNft[]): GKItem[] {
    return nfts.filter((n): n is GKItem => this.isItem(n));
  }
}

// ---------------------------------------------------------------------------
// 正規化ユーティリティ（アダプター実装者向け）
// ---------------------------------------------------------------------------

/**
 * APIレスポンスから GKEquipment を生成するヘルパー。
 * PolygonAdapter / ApiAdapter での共通処理をまとめる。
 *
 * @param collection  'equipment_v1' か 'equipment_v2'
 * @param tokenId     トークンID（文字列）
 * @param raw         APIから取得した生のメタデータ
 */
export function normalizeEquipment(
  collection: 'equipment_v1' | 'equipment_v2',
  tokenId: string,
  raw: Record<string, unknown>
): GKEquipment {
  const n = (key: string): number | null => {
    const v = raw[key];
    if (v === null || v === undefined) return null;
    const num = Number(v);
    return isNaN(num) ? null : num;
  };

  const str = (key: string): string | null => {
    const v = raw[key];
    return typeof v === 'string' && v !== '' ? v : null;
  };

  // ジョブ文字列をパース（'FIGHTER|THIEF' → ['FIGHTER', 'THIEF']）
  const jobRaw = raw['job'] ?? raw['jobs'];
  const jobs: string[] = typeof jobRaw === 'string' && jobRaw !== ''
    ? jobRaw.split('|').map((j) => j.trim())
    : ['ALL'];

  // partsType: v1 は 'parts'、v2 は 'parts_type'
  const partsType = str('parts_type') ?? str('parts');

  return {
    collection,
    tokenId,
    name: typeof raw['name'] === 'string' ? raw['name'] : tokenId,
    imageUrl: str('image') ?? str('image_url'),
    rarity: typeof raw['rarity'] === 'string' ? raw['rarity'] : 'normal',
    itemType: typeof raw['item_type'] === 'string' ? raw['item_type'] : 'base_equipment',
    partsType,
    jobs,
    level: n('level') ?? 0,
    maxLevel: n('max_level') ?? n('level_limit'),
    condition: n('condition'),
    exp: n('material_exp') ?? 0,
    stats: {
      hp: n('hp'),
      mp: n('mp'),
      attack: n('attack'),
      defense: n('defense'),
      magic_attack: n('magic_attack'),
      str: n('str'),
      vit: n('vit'),
      agi: n('agi'),
      int: n('int'),
      dex: n('dex'),
      mnd: n('mnd'),
      guard: n('guard'),
      guard_effect: n('guard_effect'),
      def_proficiency: n('def_proficiency'),
      physical_cri: n('physical_cri'),
      physical_cri_multi: n('physical_cri_multi'),
      fire_resist: n('fire_resist'),
      wind_resist: n('wind_resist'),
      water_resist: n('water_resist'),
      earth_resist: n('earth_resist'),
      holy_resist: n('holy_resist'),
      dark_resist: n('dark_resist'),
      poison_resist: n('poison_resist'),
      sleep_resist: n('sleep_resist'),
      stun_resist: n('stun_resist'),
      silence_resist: n('silence_resist'),
      critical_resist: n('critical_resist'),
    },
    potentialAbility: str('potential_ability'),
    potentialEffect: str('potential_effect'),
    isUgc: !!(raw['creator_id'] || raw['ugc_name']),
    creatorName: str('ugc_creator_name'),
    raw,
  };
}

/**
 * APIレスポンスから GKBlock を生成するヘルパー。
 */
export function normalizeBlock(
  tokenId: string,
  raw: Record<string, unknown>
): GKBlock {
  const str = (key: string): string => {
    const v = raw[key];
    return typeof v === 'string' ? v : '';
  };

  return {
    collection: 'block',
    tokenId,
    name: typeof raw['name'] === 'string' ? raw['name'] : tokenId,
    imageUrl: typeof raw['image'] === 'string' ? raw['image'] : null,
    rarity: typeof raw['rarity'] === 'string' ? raw['rarity'] : 'normal',
    category01: str('category01'),
    category02: str('category02'),
    raw,
  };
}

/**
 * APIレスポンスから GKItem を生成するヘルパー。
 */
export function normalizeItem(
  tokenId: string,
  raw: Record<string, unknown>
): GKItem {
  return {
    collection: 'item',
    tokenId,
    name: typeof raw['name'] === 'string' ? raw['name'] : tokenId,
    imageUrl: typeof raw['image'] === 'string' ? raw['image'] : null,
    rarity: typeof raw['rarity'] === 'string' ? raw['rarity'] : 'normal',
    itemType: typeof raw['itemType'] === 'string' ? raw['itemType'] : 'unknown',
    raw,
  };
}
