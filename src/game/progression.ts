import {readJson,readNumber,readStringList,writeJson,writeNumber,writeText} from '../platform/storage';

export type RunStats={runs:number;clears:number;totalKills:number;totalDamage:number;bestScore:number;fastestClear:number};

const STATS_KEY='ts69-stats';
const BEST_KEY='ts69-best';
const FINISHED_KEY='ts69-finished';
const ACHIEVEMENTS_KEY='ts69-achievements';
const GALLERY_KEY='ts69-gallery';

const emptyStats=():RunStats=>({runs:0,clears:0,totalKills:0,totalDamage:0,bestScore:0,fastestClear:0});

function readStatsRecord():RunStats {
  const saved=readJson<Partial<RunStats>>(STATS_KEY,{});
  const fallback=emptyStats();
  return {
    runs:finiteNonNegative(saved.runs,fallback.runs),
    clears:finiteNonNegative(saved.clears,fallback.clears),
    totalKills:finiteNonNegative(saved.totalKills,fallback.totalKills),
    totalDamage:finiteNonNegative(saved.totalDamage,fallback.totalDamage),
    bestScore:finiteNonNegative(saved.bestScore,fallback.bestScore),
    fastestClear:finiteNonNegative(saved.fastestClear,fallback.fastestClear)
  };
}

function finiteNonNegative(value:unknown,fallback:number):number {
  return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:fallback;
}

function unlockListItem(key:string,id:string){
  const saved=readStringList(key);
  if(saved.includes(id))return false;
  saved.push(id);
  writeJson(key,saved);
  return true;
}

export function readStats():RunStats{return readStatsRecord()}

export function recordRun({score,kills,damage,cleared,seconds=0}:{score:number;kills:number;damage:number;cleared:boolean;seconds?:number}){
  const stats=readStatsRecord();
  stats.runs++;
  stats.clears+=cleared?1:0;
  stats.totalKills+=Math.max(0,Math.floor(kills));
  stats.totalDamage+=Math.max(0,Math.round(damage));
  stats.bestScore=Math.max(stats.bestScore,Math.max(0,score));
  if(cleared&&seconds>0)stats.fastestClear=stats.fastestClear?Math.min(stats.fastestClear,seconds):seconds;
  writeJson(STATS_KEY,stats);
  return stats;
}

export function rankRun(score:number,cleared:boolean){
  if(cleared&&score>=40000)return 'S';
  if(score>=26000)return 'A';
  if(score>=16000)return 'B';
  if(score>=8000)return 'C';
  return 'D';
}

export function formatTime(seconds:number){return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`}
export function bestScore(){return Math.max(readNumber(BEST_KEY),readStatsRecord().bestScore)}
export function achievementCount(){return readStringList(ACHIEVEMENTS_KEY).length}
export function unlockAchievement(id:string){return unlockListItem(ACHIEVEMENTS_KEY,id)}
export function unlockGalleryEntry(id:string){return unlockListItem(GALLERY_KEY,id)}
export function readGallery(){return readStringList(GALLERY_KEY)}

export function recordClear(score:number){
  const best=Math.max(readNumber(BEST_KEY),Math.max(0,score));
  writeNumber(BEST_KEY,best);
  writeText(FINISHED_KEY,'1');
  return best;
}
