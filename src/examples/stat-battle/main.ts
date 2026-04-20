/**
 * ステータス対戦 — メインスクリプト
 *
 * ゲームルール:
 *   - 戦闘装備品（base_equipment）を2つ選んで対戦
 *   - 各ターン: 攻撃側 = attack - 相手の defense で相手にダメージ
 *   - HPが先に0になった方が負け
 *   - 初期HPは defense * 10（防御型は長生きできる設計）
 *   - 攻撃順は str (STR) の高い方が先攻
 *
 * このファイルをAIと改造することで:
 *   - 魔法攻撃・クリティカル対応
 *   - 属性耐性を使った相性システム
 *   - チーム戦（複数装備の合計ステータスで対戦）
 *   などが作れる。
 */

import { GKNftClient } from '../../genso-kit/nft';
import { MockAdapter } from '../../genso-kit/adapters/mock';
import { GKStorage } from '../../genso-kit/storage';
import type { GKEquipment } from '../../genso-kit/types';

// ---------------------------------------------------------------------------
// 定数・ゲームパラメータ
// ---------------------------------------------------------------------------

const BASE_HP_MULTIPLIER = 10;   // 初期HP = defense * この倍率
const FALLBACK_HP = 100;          // defense が 0/null の場合の初期HP
const MIN_DAMAGE = 1;             // ダメージ最低値

// ---------------------------------------------------------------------------
// 初期化
// ---------------------------------------------------------------------------

const client = new GKNftClient(new MockAdapter());
const storage = new GKStorage('stat-battle');

let battleEquipment: [GKEquipment, GKEquipment] | null = null;
let selectedIds: string[] = [];
let allEquipment: GKEquipment[] = [];

// バトル状態
type BattleState = {
  hpA: number; maxHpA: number;
  hpB: number; maxHpB: number;
  turn: number;
  over: boolean;
  autoTimer?: number;
};
let battleState: BattleState | null = null;

async function init() {
  const list = document.getElementById('equipment-list')!;

  try {
    const all = await client.getAllNfts();
    allEquipment = client.filterEquipment(all, { itemType: 'base_equipment' });

    if (allEquipment.length === 0) {
      list.innerHTML = '<p style="color:#666">戦闘装備品が見つかりません</p>';
      return;
    }

    renderEquipmentList(allEquipment);
    renderScoreboard();

  } catch (e) {
    list.innerHTML = '<p style="color:#f00">データ読み込みエラー</p>';
    console.error(e);
  }
}

// ---------------------------------------------------------------------------
// 装備選択 UI
// ---------------------------------------------------------------------------

function calcPower(e: GKEquipment): number {
  const s = e.stats;
  return (s.attack ?? 0) + (s.defense ?? 0) + (s.str ?? 0) + (s.vit ?? 0);
}

function renderEquipmentList(equipments: GKEquipment[]) {
  const list = document.getElementById('equipment-list')!;
  list.innerHTML = '';

  for (const e of equipments) {
    const card = document.createElement('div');
    card.className = 'equip-card';
    card.dataset.tokenId = e.tokenId;

    const imgSrc = e.imageUrl ?? '';
    const power = calcPower(e);

    card.innerHTML = `
      <img src="${imgSrc}" alt="${e.name}" onerror="this.style.display='none'">
      <div class="name" title="${e.name}">${e.name}</div>
      <div class="power">${power}</div>
      <div class="power-label">戦闘力</div>
    `;

    card.addEventListener('click', () => toggleSelect(e.tokenId));
    list.appendChild(card);
  }

  document.getElementById('start-btn')!.addEventListener('click', startBattle);
}

function toggleSelect(tokenId: string) {
  const card = document.querySelector<HTMLElement>(`.equip-card[data-token-id="${tokenId}"]`);
  if (!card) return;

  if (selectedIds.includes(tokenId)) {
    selectedIds = selectedIds.filter((id) => id !== tokenId);
    card.classList.remove('selected');
  } else if (selectedIds.length < 2) {
    selectedIds.push(tokenId);
    card.classList.add('selected');
  }

  const startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  startBtn.disabled = selectedIds.length !== 2;
}

// ---------------------------------------------------------------------------
// バトル開始
// ---------------------------------------------------------------------------

function startBattle() {
  const [idA, idB] = selectedIds;
  const eA = allEquipment.find((e) => e.tokenId === idA);
  const eB = allEquipment.find((e) => e.tokenId === idB);
  if (!eA || !eB) return;

  battleEquipment = [eA, eB];

  // UI 切り替え
  document.getElementById('select-phase')!.style.display = 'none';
  const bp = document.getElementById('battle-phase')!;
  bp.style.display = 'block';

  // ファイター初期化
  setupFighter('a', eA);
  setupFighter('b', eB);

  const hpA = Math.max((eA.stats.defense ?? 0) * BASE_HP_MULTIPLIER, FALLBACK_HP);
  const hpB = Math.max((eB.stats.defense ?? 0) * BASE_HP_MULTIPLIER, FALLBACK_HP);

  battleState = { hpA, maxHpA: hpA, hpB, maxHpB: hpB, turn: 0, over: false };

  updateHpBar('a', hpA, hpA);
  updateHpBar('b', hpB, hpB);

  // 先攻判定
  const strA = eA.stats.str ?? 0;
  const strB = eB.stats.str ?? 0;
  const firstStr = strA >= strB ? eA.name : eB.name;

  clearLog();
  addLog(`⚔️ バトル開始！`, 'system');
  addLog(`🏃 ${firstStr} が先攻！（STR: ${strA} vs ${strB}）`, 'system');

  document.getElementById('attack-btn')!.addEventListener('click', onAttack);
  document.getElementById('auto-btn')!.addEventListener('click', onAuto);
  document.getElementById('retry-btn')!.addEventListener('click', retry);
}

function setupFighter(side: 'a' | 'b', e: GKEquipment) {
  (document.getElementById(`img-${side}`) as HTMLImageElement).src = e.imageUrl ?? '';
  document.getElementById(`name-${side}`)!.textContent = e.name;
  document.getElementById(`fighter-${side}`)!.className = 'fighter';
}

// ---------------------------------------------------------------------------
// バトルロジック
// ---------------------------------------------------------------------------

function onAttack() {
  if (!battleState || battleState.over || !battleEquipment) return;
  executeTurn();
}

function onAuto() {
  if (!battleState || battleState.over) return;
  const btn = document.getElementById('auto-btn') as HTMLButtonElement;
  btn.disabled = true;
  document.getElementById('attack-btn')!.setAttribute('disabled', '');

  battleState.autoTimer = window.setInterval(() => {
    if (!battleState || battleState.over) {
      clearInterval(battleState?.autoTimer);
      return;
    }
    executeTurn();
  }, 600);
}

function executeTurn() {
  if (!battleState || !battleEquipment) return;
  const [eA, eB] = battleEquipment;
  const state = battleState;

  state.turn++;
  const isATurn = state.turn % 2 === 1;
  const attacker = isATurn ? eA : eB;
  const defender = isATurn ? eB : eA;
  const defSide: 'a' | 'b' = isATurn ? 'b' : 'a';

  const atkVal = attacker.stats.attack ?? 0;
  const defVal = defender.stats.defense ?? 0;
  const damage = Math.max(atkVal - Math.floor(defVal / 2), MIN_DAMAGE);

  if (isATurn) {
    state.hpB = Math.max(state.hpB - damage, 0);
    updateHpBar('b', state.hpB, state.maxHpB);
  } else {
    state.hpA = Math.max(state.hpA - damage, 0);
    updateHpBar('a', state.hpA, state.maxHpA);
  }

  addLog(`${attacker.name} → ${defender.name}: ${damage} ダメージ！`, 'damage');

  // 勝敗判定
  const hpDef = defSide === 'b' ? state.hpB : state.hpA;
  if (hpDef <= 0) {
    endBattle(attacker, defender);
  }
}

function endBattle(winner: GKEquipment, loser: GKEquipment) {
  if (!battleState) return;
  battleState.over = true;

  if (battleState.autoTimer) clearInterval(battleState.autoTimer);

  document.getElementById('attack-btn')!.setAttribute('disabled', '');
  document.getElementById('auto-btn')!.setAttribute('disabled', '');
  document.getElementById('retry-btn')!.style.display = 'inline-block';

  const isWinnerA = winner === battleEquipment?.[0];
  document.getElementById('fighter-a')!.classList.add(isWinnerA ? 'winner' : 'loser');
  document.getElementById('fighter-b')!.classList.add(isWinnerA ? 'loser' : 'winner');

  addLog(`🏆 ${winner.name} の勝利！（${loser.name} 敗北）`, 'result');

  // スコア保存
  const score = calcPower(winner);
  storage.addScore({ name: winner.name, score });
  renderScoreboard();
}

function retry() {
  // 選択フェーズに戻る
  selectedIds = [];
  document.querySelectorAll<HTMLElement>('.equip-card.selected')
    .forEach((c) => c.classList.remove('selected'));
  (document.getElementById('start-btn') as HTMLButtonElement).disabled = true;

  document.getElementById('battle-phase')!.style.display = 'none';
  document.getElementById('retry-btn')!.style.display = 'none';
  document.getElementById('select-phase')!.style.display = 'block';

  // ボタンのイベントリスナーをリセット（再付与を防ぐ）
  const attackBtn = document.getElementById('attack-btn')!;
  const autoBtn = document.getElementById('auto-btn')!;
  attackBtn.replaceWith(attackBtn.cloneNode(true));
  autoBtn.replaceWith(autoBtn.cloneNode(true));
  document.getElementById('attack-btn')!.removeAttribute('disabled');
  document.getElementById('auto-btn')!.removeAttribute('disabled');
  document.getElementById('attack-btn')!.addEventListener('click', onAttack);
  document.getElementById('auto-btn')!.addEventListener('click', onAuto);
}

// ---------------------------------------------------------------------------
// HP バー
// ---------------------------------------------------------------------------

function updateHpBar(side: 'a' | 'b', current: number, max: number) {
  const pct = max > 0 ? (current / max) * 100 : 0;
  document.getElementById(`hp-fill-${side}`)!.style.width = `${pct}%`;
  document.getElementById(`hp-text-${side}`)!.textContent = `HP: ${current} / ${max}`;
}

// ---------------------------------------------------------------------------
// バトルログ
// ---------------------------------------------------------------------------

function addLog(text: string, type: 'damage' | 'heal' | 'system' | 'result' = 'system') {
  const log = document.getElementById('battle-log')!;
  const line = document.createElement('div');
  line.className = `log-line ${type}`;
  line.textContent = text;
  log.appendChild(line);
  log.scrollTop = log.scrollHeight;
}

function clearLog() {
  document.getElementById('battle-log')!.innerHTML = '';
}

// ---------------------------------------------------------------------------
// スコアボード
// ---------------------------------------------------------------------------

function renderScoreboard() {
  const scores = storage.getTopScores(5);
  if (scores.length === 0) return;

  const board = document.getElementById('scoreboard')!;
  board.style.display = 'block';

  const list = document.getElementById('score-list')!;
  list.innerHTML = scores.map((s, i) => `
    <li>
      <span class="score-name">${i + 1}. ${s.name}</span>
      <span class="score-val">${s.score} pt</span>
    </li>
  `).join('');
}

// ---------------------------------------------------------------------------
// 起動
// ---------------------------------------------------------------------------

init();
