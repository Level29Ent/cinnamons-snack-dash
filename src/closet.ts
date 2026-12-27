export type Category = 'hat' | 'outfit' | 'toy' | 'theme';
export interface Item {
  id: string;
  category: Category;
  name: string;
  cost: number;
  color: string;
}
export const ITEMS: readonly Item[] = [
  { id: 'chef', category: 'hat', name: 'Chef Hat', cost: 15, color: '#ffe7b8' },
  { id: 'party', category: 'hat', name: 'Party Cone', cost: 25, color: '#ffd5e5' },
  { id: 'pirate', category: 'hat', name: 'Pirate Bandana', cost: 35, color: '#d9e8ff' },
  { id: 'crown', category: 'hat', name: 'Crown', cost: 50, color: '#fff0a8' },
  { id: 'bunny', category: 'hat', name: 'Bunny Ears', cost: 65, color: '#f1ddff' },
  { id: 'space', category: 'hat', name: 'Space Helmet', cost: 80, color: '#cdeff5' },
  { id: 'bowtie', category: 'outfit', name: 'Red Bowtie', cost: 15, color: '#ffd9d5' },
  { id: 'cape', category: 'outfit', name: 'Superhero Cape', cost: 25, color: '#e6dcff' },
  { id: 'scarf', category: 'outfit', name: 'Rainbow Scarf', cost: 35, color: '#d4f5e8' },
  { id: 'bandana', category: 'outfit', name: 'Polka-Dot Bandana', cost: 45, color: '#d5ecff' },
  { id: 'sweater', category: 'outfit', name: 'Polka Sweater', cost: 60, color: '#ffdceb' },
  { id: 'collar', category: 'outfit', name: 'Starry Collar', cost: 75, color: '#e2dcff' },
  { id: 'yarn', category: 'toy', name: 'Yarn Ball', cost: 0, color: '#ffdce8' },
  { id: 'feather', category: 'toy', name: 'Feather Wand', cost: 20, color: '#d5f4ed' },
  { id: 'box', category: 'toy', name: 'Cardboard Box', cost: 30, color: '#ffe6c4' },
  { id: 'mouse', category: 'toy', name: 'Squeaky Mouse', cost: 45, color: '#e9e1fa' },
  { id: 'tree', category: 'toy', name: 'Mini Cat Tree', cost: 65, color: '#d9f0d2' },
  { id: 'kitchen', category: 'theme', name: 'Sunny Kitchen', cost: 0, color: '#fff0bd' },
  { id: 'rainbow', category: 'theme', name: 'Rainbow Playroom', cost: 30, color: '#ffe0ef' },
  { id: 'fort', category: 'theme', name: 'Starry Pillow Fort', cost: 50, color: '#dedbff' },
  { id: 'garden', category: 'theme', name: 'Garden Patio', cost: 70, color: '#d7f3d8' },
];

export interface SaveData {
  version: 1;
  stars: number;
  totalStars: number;
  unlocked: string[];
  hat: string | null;
  outfit: string | null;
  toys: string[];
  theme: string;
  highScore: number;
  freeHighScore: number;
  sound: boolean;
  happiness: number;
  rounds: number;
}
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
export const SAVE_KEY = 'level29.cinnamons-snack-dash.save.v1';

export function defaultSave(): SaveData {
  return {
    version: 1, stars: 0, totalStars: 0,
    unlocked: ITEMS.filter(i => i.cost === 0).map(i => i.id),
    hat: null, outfit: null, toys: ['yarn'], theme: 'kitchen',
    highScore: 0, freeHighScore: 0, sound: true, happiness: 70, rounds: 0,
  };
}
const count = (v: unknown, fallback = 0): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(Math.floor(v), 1_000_000_000) : fallback;

export class Closet {
  data: SaveData;
  private storage: StorageLike | null;
  persistent = true;

  constructor(storage: StorageLike | null) {
    this.storage = storage;
    this.data = defaultSave();
    try {
      const raw = storage?.getItem(SAVE_KEY);
      if (raw) this.data = this.sanitize(JSON.parse(raw));
    } catch {
      this.data = defaultSave();
    }
  }

  private sanitize(raw: unknown): SaveData {
    const d = defaultSave();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return d;
    const r = raw as Record<string, unknown>;
    d.stars = count(r.stars);
    d.totalStars = Math.max(d.stars, count(r.totalStars));
    if (Array.isArray(r.unlocked)) {
      for (const item of ITEMS) {
        if (r.unlocked.includes(item.id) && !d.unlocked.includes(item.id)) d.unlocked.push(item.id);
      }
    }
    const owns = (id: unknown, category: Category): id is string =>
      typeof id === 'string' && d.unlocked.includes(id) && ITEMS.some(i => i.id === id && i.category === category);
    d.hat = owns(r.hat, 'hat') ? r.hat : null;
    d.outfit = owns(r.outfit, 'outfit') ? r.outfit : null;
    d.theme = owns(r.theme, 'theme') ? r.theme : 'kitchen';
    if (Array.isArray(r.toys)) d.toys = [...new Set(r.toys.filter((id): id is string => owns(id, 'toy')))];
    d.highScore = count(r.highScore);
    d.freeHighScore = count(r.freeHighScore);
    d.sound = typeof r.sound === 'boolean' ? r.sound : true;
    d.happiness = Math.min(100, count(r.happiness, 70));
    d.rounds = count(r.rounds);
    return d;
  }

  save(): void {
    try {
      if (!this.storage) throw new Error('Storage unavailable');
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.data));
      this.persistent = true;
    } catch {
      this.persistent = false;
    }
  }

  earn(amount: number): boolean {
    if (!Number.isInteger(amount) || amount <= 0) return false;
    this.data.stars += amount;
    this.data.totalStars += amount;
    this.save();
    return true;
  }

  owns(id: string): boolean { return this.data.unlocked.includes(id); }

  isEquipped(id: string): boolean {
    const d = this.data;
    return d.hat === id || d.outfit === id || d.theme === id || d.toys.includes(id);
  }

  choose(id: string): 'unlocked' | 'equipped' | 'removed' | 'insufficient' | 'unknown' {
    const item = ITEMS.find(i => i.id === id);
    if (!item) return 'unknown';
    const d = this.data;
    if (!this.owns(id)) {
      if (d.stars < item.cost) return 'insufficient';
      d.stars -= item.cost;
      d.unlocked.push(id);
      this.equip(item);
      this.save();
      return 'unlocked';
    }
    if (this.isEquipped(id) && item.category !== 'theme') {
      if (item.category === 'hat') d.hat = null;
      else if (item.category === 'outfit') d.outfit = null;
      else d.toys = d.toys.filter(t => t !== id);
      this.save();
      return 'removed';
    }
    this.equip(item);
    this.save();
    return 'equipped';
  }

  private equip(item: Item): void {
    const d = this.data;
    if (item.category === 'hat') d.hat = item.id;
    else if (item.category === 'outfit') d.outfit = item.id;
    else if (item.category === 'theme') d.theme = item.id;
    else if (!d.toys.includes(item.id)) d.toys.push(item.id);
  }

  record(mode: 'dash' | 'free', score: number, completed: boolean): void {
    const s = count(score);
    if (mode === 'dash') this.data.highScore = Math.max(this.data.highScore, s);
    else this.data.freeHighScore = Math.max(this.data.freeHighScore, s);
    if (completed) this.data.rounds++;
    this.save();
  }

  pet(): void {
    this.data.happiness = Math.min(100, this.data.happiness + 5);
    this.save();
  }

  toggleSound(): boolean {
    this.data.sound = !this.data.sound;
    this.save();
    return this.data.sound;
  }

  reset(): void {
    this.data = defaultSave();
    this.save();
  }
}
