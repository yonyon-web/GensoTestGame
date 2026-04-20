/**
 * NFTビューワー — メインスクリプト
 *
 * 最もシンプルなサンプル。
 * genso-kit の MockAdapter を使って所持NFT一覧をカード表示する。
 *
 * このファイルを AIと一緒に改造して:
 *   - ウォレット接続（MetaMask）でリアルデータを表示
 *   - カード選択 → バトルへ遷移
 *   - コレクション別フィルタ強化
 *   などが作れる。
 */

import { GKNftClient } from '../../genso-kit/nft';
import { MockAdapter } from '../../genso-kit/adapters/mock';
import type { GKNft, GKEquipment } from '../../genso-kit/types';

// ---------------------------------------------------------------------------
// 初期化
// ---------------------------------------------------------------------------

const client = new GKNftClient(new MockAdapter());
let allNfts: GKNft[] = [];
let currentFilter = 'all';

async function init() {
  const status = document.getElementById('status')!;

  try {
    allNfts = await client.getAllNfts();
    status.remove();
    renderGrid(allNfts);
    setupFilters();
    setupModal();
  } catch (e) {
    status.textContent = 'NFTの読み込みに失敗しました。';
    console.error(e);
  }
}

// ---------------------------------------------------------------------------
// グリッド描画
// ---------------------------------------------------------------------------

function renderGrid(nfts: GKNft[]) {
  const grid = document.getElementById('grid')!;
  grid.innerHTML = '';

  if (nfts.length === 0) {
    grid.innerHTML = '<p style="text-align:center;color:#666;padding:40px;">表示できるNFTがありません</p>';
    return;
  }

  for (const nft of nfts) {
    const card = buildCard(nft);
    grid.appendChild(card);
  }
}

function buildCard(nft: GKNft): HTMLElement {
  const div = document.createElement('div');
  div.className = 'card';
  div.dataset.tokenId = nft.tokenId;

  const imageEl = nft.imageUrl
    ? `<img class="card-image" src="${nft.imageUrl}" alt="${nft.name}" loading="lazy" onerror="this.style.display='none';this.nextSibling.style.display='flex'">`
      + `<div class="card-image placeholder" style="display:none">${collectionEmoji(nft)}</div>`
    : `<div class="card-image placeholder">${collectionEmoji(nft)}</div>`;

  const rarityClass = `badge-${nft.rarity}`;
  const colClass = `badge-${nft.collection}`;

  let statsHtml = '';
  if (client.isEquipment(nft)) {
    const e = nft as GKEquipment;
    const topStats = getTopStats(e);
    statsHtml = topStats
      .map(([label, val]) => `<div class="stat-row"><span>${label}</span><span class="stat-value">${val}</span></div>`)
      .join('');
  }

  div.innerHTML = `
    ${imageEl}
    <div class="card-body">
      <div class="card-name" title="${nft.name}">${nft.name}</div>
      <span class="badge ${rarityClass}">${rarityLabel(nft.rarity)}</span>
      <span class="badge ${colClass}">${collectionLabel(nft.collection)}</span>
      ${statsHtml}
    </div>
  `;

  return div;
}

function getTopStats(e: GKEquipment): [string, number][] {
  const s = e.stats;
  const entries: [string, number | null][] = [
    ['ATK', s.attack], ['DEF', s.defense], ['MAG', s.magic_attack],
    ['HP', s.hp], ['STR', s.str], ['INT', s.int],
  ];
  return entries
    .filter((x): x is [string, number] => x[1] !== null && x[1] > 0)
    .slice(0, 3);
}

// ---------------------------------------------------------------------------
// フィルタ
// ---------------------------------------------------------------------------

function setupFilters() {
  const buttons = document.querySelectorAll<HTMLButtonElement>('.filter-btn');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter ?? 'all';
      const filtered = currentFilter === 'all'
        ? allNfts
        : allNfts.filter((n) => n.collection === currentFilter);
      renderGrid(filtered);
    });
  });
}

// ---------------------------------------------------------------------------
// モーダル（詳細表示）
// ---------------------------------------------------------------------------

function setupModal() {
  const overlay = document.getElementById('modal-overlay')!;
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.getElementById('grid')!.addEventListener('click', (e) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>('.card');
    if (!card) return;
    const tokenId = card.dataset.tokenId;
    const nft = allNfts.find((n) => n.tokenId === tokenId);
    if (nft) openModal(nft);
  });
}

function openModal(nft: GKNft) {
  const content = document.getElementById('modal-content')!;
  content.innerHTML = buildModalHtml(nft);
  document.getElementById('modal-overlay')!.classList.add('open');
  content.querySelector('.close-btn')?.addEventListener('click', closeModal);
}

function closeModal() {
  document.getElementById('modal-overlay')!.classList.remove('open');
}

function buildModalHtml(nft: GKNft): string {
  const image = nft.imageUrl
    ? `<img class="modal-image" src="${nft.imageUrl}" alt="${nft.name}">`
    : `<div class="modal-image placeholder">${collectionEmoji(nft)}</div>`;

  let details = '';

  if (client.isEquipment(nft)) {
    const e = nft;
    const statEntries = Object.entries(e.stats)
      .filter(([, v]) => v !== null && (v as number) > 0) as [string, number][];

    details = `
      <p style="font-size:0.8rem;color:#888;margin-bottom:8px">
        ${collectionLabel(e.collection)} | ${e.itemType} | ${e.partsType ?? '?'} | Lv.${e.level}/${e.maxLevel ?? '?'}
      </p>
      <p style="font-size:0.8rem;color:#888;margin-bottom:12px">ジョブ: ${e.jobs.join(', ')}</p>
      ${statEntries.length > 0 ? `
        <div class="stat-grid">
          ${statEntries.map(([k, v]) => `
            <div class="stat-item">
              <span class="stat-label">${k}</span>
              <span class="stat-num">${v}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
      ${e.potentialAbility ? `<p style="margin-top:10px;font-size:0.8rem;color:#f0b050">潜在: ${e.potentialAbility} (${e.potentialEffect})</p>` : ''}
      ${e.isUgc ? `<p style="margin-top:6px;font-size:0.8rem;color:#c060b0">UGC by ${e.creatorName}</p>` : ''}
    `;
  } else if (client.isBlock(nft)) {
    details = `<p style="color:#888;font-size:0.9rem">${nft.category01} / ${nft.category02}</p>`;
  } else if (client.isItem(nft)) {
    details = `<p style="color:#888;font-size:0.9rem">${nft.itemType}</p>`;
  }

  return `
    <h2>${nft.name}</h2>
    ${image}
    <span class="badge badge-${nft.rarity}">${rarityLabel(nft.rarity)}</span>
    <span class="badge badge-${nft.collection}">${collectionLabel(nft.collection)}</span>
    <div style="margin-top:12px">${details}</div>
    <button class="close-btn">閉じる</button>
  `;
}

// ---------------------------------------------------------------------------
// ラベルユーティリティ
// ---------------------------------------------------------------------------

function collectionLabel(col: string): string {
  const map: Record<string, string> = {
    equipment_v1: '装備v1', equipment_v2: '装備v2', block: 'ブロック', item: 'アイテム',
  };
  return map[col] ?? col;
}

function rarityLabel(rarity: string): string {
  const map: Record<string, string> = {
    normal: 'ノーマル', rare: 'レア', super_rare: 'スーパーレア',
  };
  return map[rarity] ?? rarity;
}

function collectionEmoji(nft: GKNft): string {
  const map: Record<string, string> = {
    equipment_v1: '⚔️', equipment_v2: '🗡️', block: '🧱', item: '🎫',
  };
  return map[nft.collection] ?? '❓';
}

// ---------------------------------------------------------------------------
// 起動
// ---------------------------------------------------------------------------

init();
