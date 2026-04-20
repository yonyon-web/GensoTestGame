/**
 * genso-kit/types.ts
 *
 * 元素騎士NFT 全型定義 — 実APIレスポンス（全4コレクション）に基づく。
 * このファイル自体がAIエージェント向けの仕様書として機能する。
 *
 * コレクション構成:
 *   equipment_v1  Genso_NFT      0xC7a096b4c6610ba3a836070333ff7922b9866a36
 *   equipment_v2  Genso_NFT_v2   0x0a77f356cf1de1727145e66c92254881ac3da34b
 *   block         GENSO.Block    0xbD749767A067751f42bFc547Ad3809845108fa19
 *   item          GensokishiOnline.Items  0xa72815200BA44a2472b24EbE22E453e49904eC33
 */

// ---------------------------------------------------------------------------
// 共通列挙型
// ---------------------------------------------------------------------------

/** コレクション識別子 */
export type GKCollection = 'equipment_v1' | 'equipment_v2' | 'block' | 'item';

/**
 * レアリティ
 * 実データで確認: normal / rare / super_rare
 * 将来の追加に備え string も受け入れる
 */
export type GKRarity = 'normal' | 'rare' | 'super_rare' | (string & {});

/**
 * 装備品種別
 * base_equipment    … ステータスあり（主に戦闘用）
 * cosplay_equipment … 外見重視、ステータスは0の場合が多いが存在する場合もある
 * special_item      … 特殊
 */
export type GKItemType = 'base_equipment' | 'cosplay_equipment' | 'special_item' | (string & {});

// ---------------------------------------------------------------------------
// 全コレクション共通ベース
// ---------------------------------------------------------------------------

/**
 * 全コレクションに共通するフィールド。
 * `raw` には生のAPIレスポンス全フィールド（v1で66個、v2で79個）が入る。
 * genso-kit が正規化していないフィールドはここから取得できる。
 */
export interface GKNftBase {
  /** コントラクト内のトークンID（文字列化済み） */
  tokenId: string;
  /** NFT名 */
  name: string;
  /** 画像URL（取得できない場合は null） */
  imageUrl: string | null;
  /** レアリティ */
  rarity: GKRarity;
  /** どのコレクションか */
  collection: GKCollection;
  /** 生のAPIレスポンス全フィールド（正規化されていない全データへのアクセス用） */
  raw: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// 装備品ステータス（v1/v2 共通）
// ---------------------------------------------------------------------------

/**
 * 装備品ステータス。
 *
 * null はそのまま null で保持する（0 に正規化しない）。
 * null は「未定義/非適用」を意味し、0（効果なし）とは区別する。
 *
 * 実データより確認したフィールド名:
 *   - 基本ステータス: str/vit/agi/int/dex/mnd（agility/dexterity は存在しない）
 *   - 属性耐性: fire/wind/water/earth/holy/dark の「耐性値」（属性相性ではない）
 */
export interface GKStats {
  // --- 基本ステータス ---
  hp: number | null;
  mp: number | null;
  attack: number | null;
  defense: number | null;
  magic_attack: number | null;

  // --- 6種パラメータ（v1/v2 共通フィールド名） ---
  str: number | null;
  vit: number | null;
  agi: number | null;
  int: number | null;
  dex: number | null;
  mnd: number | null;

  // --- 防御系 ---
  guard: number | null;
  guard_effect: number | null;
  def_proficiency: number | null;

  // --- クリティカル系 ---
  physical_cri: number | null;
  physical_cri_multi: number | null;

  // --- 属性耐性値（相性ではなく耐性） ---
  fire_resist: number | null;
  wind_resist: number | null;
  water_resist: number | null;
  earth_resist: number | null;
  holy_resist: number | null;
  dark_resist: number | null;

  // --- 状態異常耐性 ---
  poison_resist: number | null;
  sleep_resist: number | null;
  stun_resist: number | null;
  silence_resist: number | null;
  critical_resist: number | null;
}

// ---------------------------------------------------------------------------
// 装備品（Genso_NFT v1 / v2）
// ---------------------------------------------------------------------------

/**
 * 装備品。武器・防具どちらもこの型で表現される。
 *
 * partsType の確認済み値:
 *   'r_hand'   … 右手装備（武器）
 *   'shoulder' … 肩防具
 *   'body'     … 胴体防具
 *   'leg'      … 脚防具
 *   'head'     … 頭防具
 *   'arm'      … 腕防具
 *   他にも存在する可能性あり
 */
export interface GKEquipment extends GKNftBase {
  collection: 'equipment_v1' | 'equipment_v2';
  /** 装備品種別 */
  itemType: GKItemType;
  /**
   * 装備部位。
   * 実データ例: 'r_hand'（武器確認済）/ 'shoulder' / 'body' / 'leg'
   * 取得できない場合は null
   */
  partsType: string | null;
  /**
   * 対応ジョブ一覧。
   * APIのパイプ区切り文字列を配列に正規化済み。
   * 例: 'FIGHTER|THIEF' → ['FIGHTER', 'THIEF']
   *     'ALL' → ['ALL']
   */
  jobs: string[];
  /** 現在レベル */
  level: number;
  /** 最大レベル（上限解放前） */
  maxLevel: number | null;
  /** 耐久度 0-100（null = 無限耐久またはデータなし） */
  condition: number | null;
  /** 経験値 */
  exp: number;
  /** 装備ステータス */
  stats: GKStats;
  /**
   * 潜在能力名。例: "HP/MPup SR3"
   * ない場合は null
   */
  potentialAbility: string | null;
  /**
   * 潜在能力効果テキスト。例: "HP+220 MP+164"
   * ない場合は null
   */
  potentialEffect: string | null;
  /** ユーザー生成コンテンツ(UGC)かどうか */
  isUgc: boolean;
  /** UGCの場合のクリエイター名（非UGCは null） */
  creatorName: string | null;
}

// ---------------------------------------------------------------------------
// ブロック（GENSO.Block）
// ---------------------------------------------------------------------------

/**
 * マップブロック。
 * ステータスなし。カテゴリで分類される。
 * 主にマップ生成・パズル系ゲームで活用。
 */
export interface GKBlock extends GKNftBase {
  collection: 'block';
  /** ブロックの主カテゴリ。例: 'orange', 'blue', 'green' */
  category01: string;
  /** ブロックのサブカテゴリ。例: 'none', 'door', 'stair' */
  category02: string;
}

// ---------------------------------------------------------------------------
// アイテム（GensokishiOnline.Items）
// ---------------------------------------------------------------------------

/**
 * チケット・消費アイテム等。
 * ステータスなし（attributes: []）。
 * 主にチケット確認・条件分岐などで活用。
 */
export interface GKItem extends GKNftBase {
  collection: 'item';
  /** アイテム種別。例: 'jannavi_ticket' */
  itemType: string;
}

// ---------------------------------------------------------------------------
// 判別共用体
// ---------------------------------------------------------------------------

/**
 * 全NFTの判別共用体。
 * `collection` フィールドで絞り込める:
 *
 * ```typescript
 * const equipment = nfts.filter(
 *   (n): n is GKEquipment =>
 *     n.collection === 'equipment_v1' || n.collection === 'equipment_v2'
 * );
 * ```
 */
export type GKNft = GKEquipment | GKBlock | GKItem;

// ---------------------------------------------------------------------------
// アダプターインターフェース
// ---------------------------------------------------------------------------

/**
 * NFTデータ取得アダプター。
 *
 * 実装済み:
 *   MockAdapter   … モックデータ（開発・デモ・テスト用）
 *   PolygonAdapter … ethers.js経由でPolygonチェーンから実データ取得
 *
 * 将来:
 *   ApiAdapter   … 元素騎士公式API（実装予定）
 */
export interface GKAdapter {
  /**
   * 全コレクションのNFTを取得する。
   * walletAddress 省略時はモック等の固定データを返す。
   */
  getAllNfts(walletAddress?: string): Promise<GKNft[]>;

  /**
   * 特定コレクションのNFTのみ取得する。
   */
  getNftsByCollection(
    walletAddress: string,
    collection: GKCollection
  ): Promise<GKNft[]>;
}
