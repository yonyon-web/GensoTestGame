# 元素騎士 NFT データ構造仕様

実APIレスポンスを調査して確認したフィールド一覧。

---

## コレクション一覧

| コレクション | コントラクト | メタデータAPI | 用途 |
|---|---|---|---|
| Genso_NFT (v1) | `0xC7a096b4c6610ba3a836070333ff7922b9866a36` | `https://api01.genso.game/api/metadata/{id}` | 装備品（旧世代） |
| Genso_NFT_v2 | `0x0a77f356cf1de1727145e66c92254881ac3da34b` | `https://api01.genso.game/api/genso_v2_metadata/{id}` | 装備品（現行・属性豊富） |
| GENSO.Block | `0xbD749767A067751f42bFc547Ad3809845108fa19` | `https://api-market.genso.game/api/metadata/blocks/{id}` | マップブロック |
| GensokishiOnline.Items | `0xa72815200BA44a2472b24EbE22E453e49904eC33` | `https://api-consumption.genso.game/game/consumption/{id}` | チケット等 |

---

## Genso_NFT v1 フィールド（確認済み: 66フィールド）

```json
{
  "token_id": "100000000089221",
  "name": "Alpha Puyon",
  "image": "https://...",
  "rarity": "rare",
  "item_type": "base_equipment",
  "parts": "shoulder",
  "job": "ALL",

  "hp": 0,
  "mp": 0,
  "attack": 0,
  "magic_attack": 0,
  "defense": 120,

  "str": 0,
  "vit": 0,
  "agi": 40,
  "int": 0,
  "dex": 20,
  "mnd": 0,

  "guard": 0,
  "guard_effect": 0,
  "def_proficiency": 0,

  "physical_cri": 0,
  "physical_cri_multi": 0,

  "fire_resist": 0,
  "wind_resist": 0,
  "water_resist": 0,
  "earth_resist": 0,
  "holy_resist": 0,
  "dark_resist": 0,

  "poison_resist": 0,
  "sleep_resist": 0,
  "stun_resist": 0,
  "silence_resist": 0,
  "critical_resist": 0,

  "level": 0,
  "level_limit": 20,
  "max_level": 30,
  "material_exp": 120,

  "potential_ability": null,
  "potential_effect": null,
  "potential_activate": 0
}
```

### v1 で確認済みの parts 値

| 値 | 意味 |
|---|---|
| `r_hand` | 右手（武器） |
| `shoulder` | 肩 |
| `body` | 胴体 |
| `leg` | 脚 |
| `head` | 頭 |
| `arm` | 腕 |

---

## Genso_NFT v2 フィールド（確認済み: 79フィールド）

v1 との差分（v2 で追加されたフィールド）:

```json
{
  "parts_type": "leg",   // v1 は "parts"、v2 は "parts_type"
  "condition": 80,       // 耐久度 0-100
  "limit_level": 20,     // v1 は "level_limit"、v2 は "limit_level"

  // UGC 関連（v2 追加）
  "creator_id": "creator_123",
  "ugc_name": "My Armor",
  "ugc_creator_name": "DragonCrafter",

  // 潜在能力（v1 より詳細化）
  "potential_ability": "HP/MPup SR3",
  "potential_effect": "HP+220 MP+164",
  "potential_activate": 1,

  // 追加パラメータ
  "job": "MAGE|PRIEST"   // パイプ区切り複数ジョブ
}
```

---

## GENSO.Block フィールド

```json
{
  "token_id": "230000001002488",
  "name": "Orange Block",
  "image": "https://...",
  "rarity": "normal",
  "category01": "orange",
  "category02": "none"
}
```

### category01 の確認済み値
- `orange`, `blue`, `green`, `stone`, `wood` など（カラー・素材系）

### category02 の確認済み値
- `none`, `door`, `stair`, `slope` など（形状・特殊機能）

---

## GensokishiOnline.Items フィールド

```json
{
  "token_id": "1000000006371499",
  "name": "jan-navi First limited Ticket",
  "image": "https://...",
  "rarity": "normal",
  "itemType": "jannavi_ticket",
  "attributes": []
}
```

---

## 重要な設計メモ

### ステータス名の統一

v1/v2 ともに同じフィールド名を使用:
- 正: `str`, `vit`, `agi`, `int`, `dex`, `mnd`
- 誤（存在しない）: `agility`, `dexterity`

### 属性システム

元素騎士に「属性相性（火→風に強い）」のシステムは**存在しない**。
あるのは「属性耐性値」のみ（`fire_resist`, `water_resist` 等）。
耐性値が高いほど、その属性の攻撃ダメージを軽減する。

### null vs 0

APIレスポンスではステータスが存在しない場合 `0` が返ることが多いが、
genso-kit 内では以下のルールで扱う:
- **null**: そのNFTにそのステータスが存在しない/定義されていない
- **0**: ステータスは存在するが効果がゼロ
- ゲーム側でダメージ計算する際は `?? 0` でデフォルト値を指定する

### job フィールドの正規化

APIの raw フィールドはパイプ区切り文字列:
```
"ALL"              → ['ALL']
"FIGHTER|THIEF"    → ['FIGHTER', 'THIEF']
"MAGE|PRIEST|SAGE" → ['MAGE', 'PRIEST', 'SAGE']
```
`GKEquipment.jobs` は正規化済みの配列。

### item_type / itemType の違い

- `equipment_v1` / `equipment_v2`: `item_type` キー（スネークケース）
- `item`: `itemType` キー（キャメルケース）
- genso-kit では `GKEquipment.itemType`, `GKItem.itemType` に統一済み
