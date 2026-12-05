/*bld*/window.__B=(window.__B||[]);window.__B.push('strings_en.js@20261205204500');/*bld*/
/* strings_en.js: the central English string table (batch 1). Track B re-keys its screens into window.EN via tEN().
   Rule (boss, 2026-12-01): English only, short simple words. Every new UI string lands here, keyed by screen. */
window.EN={
 start:{title:'WORLD STRATEGY',newGame:'New Game',settings:'Settings',cont:'Continue'},
 save:{save:'Save game',load:'Load game',slot:'Slot',autosave:'Autosave',saveHere:'Save here',loadThis:'Load this',empty:'empty',
  overwrite:'Overwrite',cancel:'Cancel',
  noAutos:'No autosaves yet. The game autosaves every 15 seconds per country.',
  warn:'Loading replaces your current game. Save first if you want to keep it.',
  autosaved:'Autosaved, day ',fail:'Autosave failed: ',
  storageFull:'Storage is full',
  storageFullBody:"The game could not save because this browser's storage is full. Old autosaves were cleaned up, but it is still full. Free some site data in your browser settings, then save again. Your current game keeps running.",
  emptySlot:'That slot is empty.',badSave:'The saved game could not be opened. Starting fresh.',loaded:'Game loaded. Press play to continue.'},
 settings:{title:'Settings'}
};
window.tEN=function(path){const p=String(path).split('.');let o=window.EN;for(const k of p){if(!o||typeof o!=='object')return String(path);o=o[k]}return typeof o==='string'?o:String(path)};
