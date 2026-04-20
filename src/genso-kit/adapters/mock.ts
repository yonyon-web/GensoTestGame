/**
 * genso-kit/adapters/mock.ts
 *
 * 開発・デモ・テスト用モックアダプター。
 * 実APIレスポンス（全4コレクション）のデータ構造に忠実なサンプルを返す。
 *
 * 使い方:
 *   import { MockAdapter } from '../../genso-kit/adapters/mock';
 *   const client = new GKNftClient(new MockAdapter());
 */

import type {
  GKAdapter,
  GKCollection,
  GKEquipment,
  GKBlock,
  GKItem,
  GKNft,
  GKStats,
} from '../types';

// ---------------------------------------------------------------------------
// ユーティリティ
// ---------------------------------------------------------------------------

/** ステータスのデフォルト値（全フィールド null） */
function emptyStats(): GKStats {
  return {
    hp: null, mp: null, attack: null, defense: null, magic_attack: null,
    str: null, vit: null, agi: null, int: null, dex: null, mnd: null,
    guard: null, guard_effect: null, def_proficiency: null,
    physical_cri: null, physical_cri_multi: null,
    fire_resist: null, wind_resist: null, water_resist: null,
    earth_resist: null, holy_resist: null, dark_resist: null,
    poison_resist: null, sleep_resist: null, stun_resist: null,
    silence_resist: null, critical_resist: null,
  };
}

// ---------------------------------------------------------------------------
// equipment_v1 サンプル（Genso_NFT 旧世代）
// ---------------------------------------------------------------------------

/** Alpha Puyon — 肩防具 (v1 rare) */
const shoulderArmorV1: GKEquipment = {
  collection: 'equipment_v1',
  tokenId: '100000000089221',
  name: 'Alpha Puyon',
  imageUrl: 'https://api01.genso.game/api/image/100000000089221',
  rarity: 'rare',
  itemType: 'base_equipment',
  partsType: 'shoulder',
  jobs: ['ALL'],
  level: 0,
  maxLevel: 20,
  condition: null,
  exp: 120,
  stats: {
    ...emptyStats(),
    defense: 120,
    agi: 40,
    dex: 20,
  },
  potentialAbility: null,
  potentialEffect: null,
  isUgc: false,
  creatorName: null,
  raw: {
    token_id: '100000000089221',
    name: 'Alpha Puyon',
    rarity: 'rare',
    item_type: 'base_equipment',
    parts: 'shoulder',
    hp: 0, mp: 0, attack: 0, magic_attack: 0, defense: 120, agility: 40, dexterity: 20,
    level: 0, level_limit: 20, max_level: 30, material_exp: 120,
  },
};

/** Flame Sword — 右手武器 (v1 super_rare) */
const swordV1: GKEquipment = {
  collection: 'equipment_v1',
  tokenId: '100000000170955',
  name: 'Flame Sword',
  imageUrl: 'https://api01.genso.game/api/image/100000000170955',
  rarity: 'super_rare',
  itemType: 'base_equipment',
  partsType: 'r_hand',
  jobs: ['FIGHTER', 'KNIGHT'],
  level: 5,
  maxLevel: 20,
  condition: null,
  exp: 850,
  stats: {
    ...emptyStats(),
    attack: 240,
    str: 45,
    fire_resist: 15,
  },
  potentialAbility: 'ATKup SR2',
  potentialEffect: 'ATK+180',
  isUgc: false,
  creatorName: null,
  raw: {
    token_id: '100000000170955',
    name: 'Flame Sword',
    rarity: 'super_rare',
    item_type: 'base_equipment',
    parts: 'r_hand',
    job: 'FIGHTER|KNIGHT',
    hp: 0, mp: 0, attack: 240, magic_attack: 0, defense: 0, agility: 0, dexterity: 0,
    str: 45, fire_resist: 15,
    level: 5, level_limit: 20, max_level: 30, material_exp: 850,
    potential_ability: 'ATKup SR2', potential_effect: 'ATK+180',
  },
};

/** Iron Helm — 頭防具 (v1 normal) */
const helmV1: GKEquipment = {
  collection: 'equipment_v1',
  tokenId: '100000000398171',
  name: 'Iron Helm',
  imageUrl: 'https://api01.genso.game/api/image/100000000398171',
  rarity: 'normal',
  itemType: 'base_equipment',
  partsType: 'head',
  jobs: ['ALL'],
  level: 0,
  maxLevel: 20,
  condition: null,
  exp: 0,
  stats: {
    ...emptyStats(),
    defense: 60,
    hp: 50,
    vit: 10,
  },
  potentialAbility: null,
  potentialEffect: null,
  isUgc: false,
  creatorName: null,
  raw: {
    token_id: '100000000398171',
    name: 'Iron Helm',
    rarity: 'normal',
    item_type: 'base_equipment',
    parts: 'head',
    hp: 50, mp: 0, attack: 0, magic_attack: 0, defense: 60, agility: 0, dexterity: 0,
    vit: 10,
    level: 0, level_limit: 20, max_level: 30, material_exp: 0,
  },
};

// ---------------------------------------------------------------------------
// equipment_v2 サンプル（Genso_NFT_v2 現行）
// ---------------------------------------------------------------------------

/** MOMIJI Pants — 脚防具 (v2 rare) */
const legArmorV2: GKEquipment = {
  collection: 'equipment_v2',
  tokenId: '1000000005994',
  name: 'MOMIJI Pants',
  imageUrl: 'https://api01.genso.game/api/genso_v2_image/1000000005994',
  rarity: 'rare',
  itemType: 'base_equipment',
  partsType: 'leg',
  jobs: ['ALL'],
  level: 1,
  maxLevel: 30,
  condition: 80,
  exp: 0,
  stats: {
    ...emptyStats(),
    defense: 180,
    str: 31,
    int: 31,
    poison_resist: 1,
  },
  potentialAbility: null,
  potentialEffect: null,
  isUgc: false,
  creatorName: null,
  raw: {
    token_id: '1000000005994',
    name: 'MOMIJI Pants',
    rarity: 'rare',
    item_type: 'base_equipment',
    parts_type: 'leg',
    job: 'ALL',
    hp: 0, mp: 0, attack: 0, defense: 180, str: 31, int: 31,
    level: 1, max_level: 30, limit_level: 20, condition: 80, poison_resist: 1,
  },
};

/** Crystal Staff — 右手武器 (v2 super_rare) */
const staffV2: GKEquipment = {
  collection: 'equipment_v2',
  tokenId: '100000000392623',
  name: 'Crystal Staff',
  imageUrl: 'https://api01.genso.game/api/genso_v2_image/100000000392623',
  rarity: 'super_rare',
  itemType: 'base_equipment',
  partsType: 'r_hand',
  jobs: ['MAGE', 'PRIEST'],
  level: 10,
  maxLevel: 30,
  condition: 95,
  exp: 3200,
  stats: {
    ...emptyStats(),
    magic_attack: 320,
    mp: 120,
    int: 65,
    mnd: 40,
    holy_resist: 20,
  },
  potentialAbility: 'HP/MPup SR3',
  potentialEffect: 'HP+220 MP+164',
  isUgc: false,
  creatorName: null,
  raw: {
    token_id: '100000000392623',
    name: 'Crystal Staff',
    rarity: 'super_rare',
    item_type: 'base_equipment',
    parts_type: 'r_hand',
    job: 'MAGE|PRIEST',
    hp: 0, mp: 120, attack: 0, magic_attack: 320, defense: 0,
    str: 0, vit: 0, agi: 0, int: 65, dex: 0, mnd: 40,
    holy_resist: 20,
    level: 10, max_level: 30, limit_level: 20, condition: 95, material_exp: 3200,
    potential_ability: 'HP/MPup SR3', potential_effect: 'HP+220 MP+164', potential_activate: 1,
  },
};

/** Sakura Robe — 胴防具コスプレ装備 (v2 rare) */
const cosplayRobeV2: GKEquipment = {
  collection: 'equipment_v2',
  tokenId: '10000000065815',
  name: 'Sakura Robe',
  imageUrl: 'https://api01.genso.game/api/genso_v2_image/10000000065815',
  rarity: 'rare',
  itemType: 'cosplay_equipment',
  partsType: 'body',
  jobs: ['ALL'],
  level: 1,
  maxLevel: 30,
  condition: 100,
  exp: 0,
  stats: {
    ...emptyStats(),
    defense: 20,
  },
  potentialAbility: null,
  potentialEffect: null,
  isUgc: false,
  creatorName: null,
  raw: {
    token_id: '10000000065815',
    name: 'Sakura Robe',
    rarity: 'rare',
    item_type: 'cosplay_equipment',
    parts_type: 'body',
    job: 'ALL',
    hp: 0, mp: 0, attack: 0, magic_attack: 0, defense: 20,
    level: 1, max_level: 30, condition: 100,
  },
};

/** Dragon Armor — 胴防具 UGC (v2 super_rare) */
const ugcArmorV2: GKEquipment = {
  collection: 'equipment_v2',
  tokenId: '110000000907137',
  name: 'Dragon Armor [UGC]',
  imageUrl: 'https://api01.genso.game/api/genso_v2_image/110000000907137',
  rarity: 'super_rare',
  itemType: 'base_equipment',
  partsType: 'body',
  jobs: ['FIGHTER', 'KNIGHT', 'BERSERKER'],
  level: 15,
  maxLevel: 30,
  condition: 72,
  exp: 8500,
  stats: {
    ...emptyStats(),
    hp: 300,
    defense: 450,
    vit: 80,
    str: 30,
    fire_resist: 25,
    dark_resist: 10,
  },
  potentialAbility: 'DEFup SR4',
  potentialEffect: 'DEF+350',
  isUgc: true,
  creatorName: 'DragonCrafter',
  raw: {
    token_id: '110000000907137',
    name: 'Dragon Armor [UGC]',
    rarity: 'super_rare',
    item_type: 'base_equipment',
    parts_type: 'body',
    job: 'FIGHTER|KNIGHT|BERSERKER',
    hp: 300, mp: 0, attack: 0, magic_attack: 0, defense: 450,
    str: 30, vit: 80, agi: 0, int: 0, dex: 0, mnd: 0,
    fire_resist: 25, dark_resist: 10,
    level: 15, max_level: 30, limit_level: 25, condition: 72, material_exp: 8500,
    potential_ability: 'DEFup SR4', potential_effect: 'DEF+350', potential_activate: 1,
    creator_id: 'creator_123456', ugc_name: 'Dragon Armor', ugc_creator_name: 'DragonCrafter',
  },
};

// ---------------------------------------------------------------------------
// block サンプル（GENSO.Block）
// ---------------------------------------------------------------------------

const orangeBlock: GKBlock = {
  collection: 'block',
  tokenId: '230000001002488',
  name: 'Orange Block',
  imageUrl: 'https://api-market.genso.game/api/image/blocks/230000001002488',
  rarity: 'normal',
  category01: 'orange',
  category02: 'none',
  raw: {
    token_id: '230000001002488',
    name: 'Orange Block',
    rarity: 'normal',
    category01: 'orange',
    category02: 'none',
  },
};

const blueBlock: GKBlock = {
  collection: 'block',
  tokenId: '230000001003100',
  name: 'Blue Block',
  imageUrl: 'https://api-market.genso.game/api/image/blocks/230000001003100',
  rarity: 'normal',
  category01: 'blue',
  category02: 'none',
  raw: {
    token_id: '230000001003100',
    name: 'Blue Block',
    rarity: 'normal',
    category01: 'blue',
    category02: 'none',
  },
};

const doorBlock: GKBlock = {
  collection: 'block',
  tokenId: '230000001005210',
  name: 'Stone Door Block',
  imageUrl: 'https://api-market.genso.game/api/image/blocks/230000001005210',
  rarity: 'rare',
  category01: 'stone',
  category02: 'door',
  raw: {
    token_id: '230000001005210',
    name: 'Stone Door Block',
    rarity: 'rare',
    category01: 'stone',
    category02: 'door',
  },
};

// ---------------------------------------------------------------------------
// item サンプル（GensokishiOnline.Items）
// ---------------------------------------------------------------------------

const jannaviTicket: GKItem = {
  collection: 'item',
  tokenId: '1000000006371499',
  name: 'jan-navi First limited Ticket',
  imageUrl: 'https://api-consumption.genso.game/image/items/1000000006371499',
  rarity: 'normal',
  itemType: 'jannavi_ticket',
  raw: {
    token_id: '1000000006371499',
    name: 'jan-navi First limited Ticket',
    rarity: 'normal',
    itemType: 'jannavi_ticket',
    attributes: [],
  },
};

const premiumTicket: GKItem = {
  collection: 'item',
  tokenId: '1000000007000001',
  name: 'Premium Event Ticket',
  imageUrl: 'https://api-consumption.genso.game/image/items/1000000007000001',
  rarity: 'rare',
  itemType: 'event_ticket',
  raw: {
    token_id: '1000000007000001',
    name: 'Premium Event Ticket',
    rarity: 'rare',
    itemType: 'event_ticket',
    attributes: [],
  },
};

// ---------------------------------------------------------------------------
// モックデータ全体
// ---------------------------------------------------------------------------

const MOCK_NFTS: GKNft[] = [
  // equipment_v1
  shoulderArmorV1,
  swordV1,
  helmV1,
  // equipment_v2
  legArmorV2,
  staffV2,
  cosplayRobeV2,
  ugcArmorV2,
  // block
  orangeBlock,
  blueBlock,
  doorBlock,
  // item
  jannaviTicket,
  premiumTicket,
];

// ---------------------------------------------------------------------------
// MockAdapter
// ---------------------------------------------------------------------------

/**
 * モックアダプター。
 * `walletAddress` に関わらず固定のサンプルデータを返す。
 * 開発中の UI 確認やゲームロジックのテストに使う。
 *
 * @example
 * ```typescript
 * import { GKNftClient } from '../../genso-kit/nft';
 * import { MockAdapter } from '../../genso-kit/adapters/mock';
 *
 * const client = new GKNftClient(new MockAdapter());
 * const all = await client.getAllNfts();
 * ```
 */
export class MockAdapter implements GKAdapter {
  async getAllNfts(_walletAddress?: string): Promise<GKNft[]> {
    return [...MOCK_NFTS];
  }

  async getNftsByCollection(
    _walletAddress: string,
    collection: GKCollection
  ): Promise<GKNft[]> {
    return MOCK_NFTS.filter((n) => n.collection === collection);
  }
}
