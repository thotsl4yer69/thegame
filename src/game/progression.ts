import {readJson,readNumber,readStringList,writeJson,writeNumber,writeText} from '../platform/storage';

export type RunStats={runs:number;clears:number;totalKills:number;totalDamage:number;bestScore:number;fastestClear:number};

const STATS_KEY='ts69-stats';
const BEST_KEY='ts69-best';
const FINISHED_KEY='ts69-finished';
const ACHIEVEMENTS_KEY='ts69-achievements';
const GALLERY_KEY='ts69-gallery';

const emptyStats=():RunStats=>({runs:0,clears:0,totalKills:0,totalDamage:0,bestScore:0,fastestClear:0});

function finiteNonNegative(value:unknown,fallback=0):number {
  return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:fallback;
}

function readStatsRecord():RunStats {
  const raw=readJson<unknown>(STATS_KEY,{});
  const saved=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw as Record<string,unknown>:{};
  return {
    runs:finiteNonNegative(saved.runs),
    clears:finiteNonNegative(saved.clears),
    totalKills:finiteNonNegative(saved.totalKills),
    totalDamage:finiteNonNegative(saved.totalDamage),
    bestScore:finiteNonNegative(saved.bestScore),
    fastestClear:finiteNonNegative(saved.fastestClear)
  };
}

function unlockListItem(key:string,id:string):boolean {
  const cleanId=id.trim();
  if(!cleanId)return false;
  const saved=readStringList(key);
  if(saved.includes(cleanId))return false;
  saved.push(cleanId);
  return writeJson(key,saved);
}

export function readStats():RunStats{return readStatsRecord()}

export function recordRun({score,kills,damage,cleared,seconds=0}:{score:number;kills:number;damage:number;cleared:boolean;seconds?:number}):RunStats {
  const stats=readStatsRecord();
  const safeScore=finiteNonNegative(score);
  stats.runs++;
  if(cleared)stats.clears++;
  stats.totalKills+=Math.floor(finiteNonNegative(kills));
  stats.totalDamage+=Math.round(finiteNonNegative(damage));
  stats.bestScore=Math.max(stats.bestScore,safeScore);
  const safeSeconds=finiteNonNegative(seconds);
  if(cleared&&safeSeconds>0)stats.fastestClear=stats.fastestClear?Math.min(stats.fastestClear,safeSeconds):safeSeconds;
  writeJson(STATS_KEY,stats);
  return stats;
}

export function rankRun(score:number,cleared:boolean):'S'|'A'|'B'|'C'|'D' {
  const safeScore=finiteNonNegative(score);
  if(cleared&&safeScore>=40000)return 'S';
  if(safeScore>=26000)return 'A';
  if(safeScore>=16000)return 'B';
  if(safeScore>=8000)return 'C';
  return 'D';
}

export function formatTime(seconds:number):string {
  const safeSeconds=Math.floor(finiteNonNegative(seconds));
  return `${Math.floor(safeSeconds/60)}:${String(safeSeconds%60).padStart(2,'0')}`;
}

export function bestScore():number{return Math.max(readNumber(BEST_KEY),readStatsRecord().bestScore)}
export function achievementCount():number{return readStringList(ACHIEVEMENTS_KEY).length}
export function unlockAchievement(id:string):boolean{return unlockListItem(ACHIEVEMENTS_KEY,id)}
export function unlockGalleryEntry(id:string):boolean{return unlockListItem(GALLERY_KEY,id)}
export function readGallery():string[]{return readStringList(GALLERY_KEY)}

export function recordClear(score:number):number {
  const best=Math.max(readNumber(BEST_KEY),finiteNonNegative(score));
  writeNumber(BEST_KEY,best);
  writeText(FINISHED_KEY,'1');
  return best;
}
