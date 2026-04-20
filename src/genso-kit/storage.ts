/**
 * genso-kit/storage.ts
 *
 * localStorage を使ったスコア・セーブデータ管理。
 * ゲームごとにキーを分離するため、名前空間プレフィックスを使う。
 *
 * 使い方:
 * ```typescript
 * import { GKStorage } from '../../genso-kit/storage';
 *
 * const storage = new GKStorage('my-battle-game');
 *
 * // スコアランキング
 * storage.addScore({ name: 'プレイヤー1', score: 1500 });
 * const top10 = storage.getTopScores(10);
 *
 * // セーブデータ（任意の構造）
 * storage.save('player', { level: 3, wins: 12 });
 * const player = storage.load<{ level: number; wins: number }>('player');
 * ```
 */

// ---------------------------------------------------------------------------
// 型定義
// ---------------------------------------------------------------------------

export interface GKScoreEntry {
  name: string;
  score: number;
  /** 記録日時（ISO 8601） */
  timestamp: string;
  /** ゲーム側が自由に使える追加データ */
  extra?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// GKStorage
// ---------------------------------------------------------------------------

export class GKStorage {
  private readonly prefix: string;

  /**
   * @param gameId ゲームごとに一意なID（例: 'stat-battle', 'my-puzzle'）
   *               他のゲームとキーが衝突しないよう名前空間を分ける。
   */
  constructor(gameId: string) {
    this.prefix = `gk:${gameId}:`;
  }

  // -------------------------------------------------------------------------
  // スコア管理
  // -------------------------------------------------------------------------

  /** スコアを追加する */
  addScore(entry: Omit<GKScoreEntry, 'timestamp'>): void {
    const scores = this.loadScores();
    scores.push({ ...entry, timestamp: new Date().toISOString() });
    this.saveRaw('scores', scores);
  }

  /**
   * スコアランキングを取得する（降順）。
   * @param limit 最大件数（デフォルト: 10）
   */
  getTopScores(limit = 10): GKScoreEntry[] {
    return this.loadScores()
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  /** 全スコアを削除する */
  clearScores(): void {
    this.removeRaw('scores');
  }

  // -------------------------------------------------------------------------
  // 汎用セーブ/ロード
  // -------------------------------------------------------------------------

  /**
   * 任意のデータを保存する。
   * @param key   セーブスロットのキー（例: 'player', 'settings'）
   * @param value 保存するデータ（JSON シリアライズ可能なもの）
   */
  save<T>(key: string, value: T): void {
    this.saveRaw(key, value);
  }

  /**
   * 保存したデータを読み込む。
   * @returns データが存在しない場合は null
   */
  load<T>(key: string): T | null {
    return this.loadRaw<T>(key);
  }

  /** 指定キーのデータを削除する */
  remove(key: string): void {
    this.removeRaw(key);
  }

  /** このゲームの全セーブデータを削除する */
  clearAll(): void {
    const keysToDelete: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(this.prefix)) {
        keysToDelete.push(k);
      }
    }
    keysToDelete.forEach((k) => localStorage.removeItem(k));
  }

  // -------------------------------------------------------------------------
  // 内部処理
  // -------------------------------------------------------------------------

  private fullKey(key: string): string {
    return this.prefix + key;
  }

  private saveRaw(key: string, value: unknown): void {
    try {
      localStorage.setItem(this.fullKey(key), JSON.stringify(value));
    } catch (e) {
      console.error('[GKStorage] 保存に失敗しました:', e);
    }
  }

  private loadRaw<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(this.fullKey(key));
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  private removeRaw(key: string): void {
    localStorage.removeItem(this.fullKey(key));
  }

  private loadScores(): GKScoreEntry[] {
    return this.loadRaw<GKScoreEntry[]>('scores') ?? [];
  }
}
