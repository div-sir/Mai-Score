import { JSDOM } from "jsdom";
import { afterEach, expect, it, vi } from "vitest";
import { createCollectRequest, createSessionStatusRequest } from "../src/lib/connections";

const profile = '<div class="name_block">Player</div><img src="/maimai-mobile/img/Plate/equipped.png">';
const card = (title: string) => `<div class="music_master_score_back pointer w_450 m_15 p_3 f_0"><div class="music_name_block">${title}</div><div class="music_lv_block">13</div><div class="music_score_block">100.0000%</div></div>`;
const b50 = '<div class="see_through_block"></div><div class="screw_block"></div>' + Array.from({length:15},(_,i)=>card(`New ${i}`)).join('') + '<div class="screw_block"></div>' + Array.from({length:35},(_,i)=>card(`Old ${i}`)).join('');
const recent = `<div class="p_10 t_l f_0 v_b"><div class="sub_title">2026/09/18 20:30 TRACK 1</div><div class="basic_block m_5 m_t_17 m_r_60">New 0</div><img class="playlog_diff" src="/img/diff_master.png"><img class="playlog_music_kind_icon" src="/img/music_dx.png"><div class="playlog_level_icon">13</div><div class="playlog_achievement_txt">100.1234%</div><div class="playlog_achievement_newrecord"></div><form action="/maimai-mobile/record/playlogDetail/"></form></div>`;
let dom: JSDOM;
afterEach(() => { dom?.window.close(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

async function setup(fetcher: ReturnType<typeof vi.fn>) {
  vi.resetModules();
  dom = new JSDOM('', {url:'https://maimaidx-eng.com/maimai-mobile/home/'});
  vi.stubGlobal('window',dom.window); vi.stubGlobal('document',dom.window.document); vi.stubGlobal('DOMParser',dom.window.DOMParser);
  vi.stubGlobal('fetch',fetcher);
  let listener: (message: unknown, sender: unknown, reply: (r:any)=>void)=>void;
  const messages: any[] = [];
  vi.stubGlobal('chrome', { storage:{local:{get:async()=>({})}}, runtime:{
    getManifest:()=>({version:'0.17.0',version_name:'request-test'}),
    onMessage:{addListener:(fn:typeof listener)=>{listener=fn;}},
    sendMessage:async(message:any)=>{ messages.push(message); return {ok:true,records:message.records?.map((r:any)=>({...r,chartRating:280,internalLevelValue:13}))}; }
  }});
  await import('../src/content');
  return {
    run:()=>new Promise<any>(resolve=>listener(createCollectRequest('dxnet-intl',true),{},resolve)),
    probe:()=>new Promise<any>(resolve=>listener(createSessionStatusRequest('dxnet-intl'),{},resolve)),
    messages
  };
}

it('reports the current DX NET sign-in state without collecting scores', async()=>{
  const {probe}=await setup(vi.fn(async()=>new Response(profile)));
  expect(await probe()).toEqual({ok:true,signedIn:true,playerName:'Player'});
});

it('reports an expired DX NET application session as signed out', async()=>{
  const {probe}=await setup(vi.fn(async()=>new Response('<div>ERROR CODE : 200002</div>')));
  expect(await probe()).toEqual({ok:true,signedIn:false});
});

it('retries profile network failure, completes all difficulties despite decorative failures, and preserves flags', async()=>{
  let homes=0;
  const fetcher=vi.fn(async(url:string)=>{
    if(url.endsWith('/home/')) { if(++homes===1) throw new TypeError('Failed to fetch'); return new Response(profile); }
    if(url.includes('ratingTargetMusic')) return new Response(b50);
    if(new URL(url).pathname==='/maimai-mobile/record/') return new Response(recent);
    if(url.includes('/collection/')) return new Response('',{status:404});
    const diff=new URL(url).searchParams.get('diff');
    if (diff === '0') return new Response('<div class="main_wrapper"><section><div class="w_450"><div class="music_name_block">Unplayed BASIC</div><div class="music_lv_block">3</div></div></section></div>');
    return new Response(`<div class="main_wrapper"><div class="w_450"><div class="music_name_block">${diff==='3'?'New 0':'Full '+diff}</div><div class="music_lv_block">13</div><div class="music_score_block">100%</div><img src="music_icon_app.png"><img src="music_icon_fdxp.png"></div></div>`);
  });
  const {run,messages}=await setup(fetcher); const result=await run();
  expect(result.ok).toBe(true);
  expect(homes).toBe(2);
  expect(result.data.player.plateUrl).toBeUndefined();
  expect(result.data.records[0]).toMatchObject({comboFlag:'ap+',syncFlag:'fdx+'});
  expect(result.data.recentPlays).toEqual([expect.objectContaining({title:'New 0',playedAt:'2026-09-18T20:30',newAchievement:true})]);
  expect(messages.filter(m=>m.stage==='fetch').map(m=>m.done)).toEqual([1,2,3,4,5,6,7,8,9,10]);
  expect(fetcher.mock.calls.filter(([url])=>String(url).includes('/record/'))).toHaveLength(6);
  const paths=fetcher.mock.calls.map(([url])=>new URL(String(url)).pathname);
  expect(paths.at(-1)).toBe('/maimai-mobile/collection/trophy/');
  expect(result.data.earnedTitles).toBeUndefined();
  expect(paths).not.toContain('/maimai-mobile/collection/plate/');
  expect(fetcher.mock.calls.every(call=>(call as unknown[])[1] && ((call as unknown[])[1] as RequestInit).cache==='no-store')).toBe(true);
});

it('reads selectable titles from DX NET and ignores locked entries', async()=>{
  const fetcher=vi.fn(async(url:string)=>{
    if(url.endsWith('/home/')) return new Response(profile + '<a href="/maimai-mobile/collection/title/">Titles</a>');
    if(url.includes('ratingTargetMusic')) return new Response(b50);
    if(url.endsWith('/collection/title/')) return new Response(`<main class="main_wrapper">
      <form action="/maimai-mobile/collection/title/set/"><div class="trophy_block"><div class="trophy_inner_block">You are KING</div></div><button>Set</button></form>
      <form action="/maimai-mobile/collection/title/set/"><div class="trophy_block"><div class="trophy_inner_block">Locked</div></div><button disabled>Set</button></form>
    </main>`);
    if(url.includes('/collection/') || url.endsWith('/record/')) return new Response('', {status:404});
    return new Response('<div class="main_wrapper"><div class="w_450"><div class="music_name_block">Test</div><div class="music_lv_block">13</div><div class="music_score_block">100%</div></div></div>');
  });
  const {run}=await setup(fetcher);
  expect(await run()).toMatchObject({ok:true,data:{earnedTitles:["You are KING"]}});
});

it('stops on a required HTTP error without pretending previous B50 data was refreshed', async()=>{
  const fetcher=vi.fn(async()=>new Response('',{status:403}));
  const {run}=await setup(fetcher);
  expect(await run()).toMatchObject({ok:false,error:expect.stringContaining('403')});
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('recovers an expired initial home request with one bounded home refresh', async()=>{
  let homes=0;
  const fetcher=vi.fn(async(url:string)=>{
    if(url.endsWith('/home/')) return new Response(++homes===1 ? '<div>ERROR CODE : 200002</div>' : profile);
    if(url.includes('ratingTargetMusic')) return new Response(b50);
    if(url.includes('/collection/')) return new Response('',{status:404});
    const diff=new URL(url).searchParams.get('diff');
    return new Response(`<div class="main_wrapper"><div class="w_450"><div class="music_name_block">Full ${diff}</div><div class="music_lv_block">13</div><div class="music_score_block">100%</div></div></div>`);
  });
  const {run}=await setup(fetcher);
  expect(await run()).toMatchObject({ok:true});
  expect(homes).toBe(2);
});

it('refreshes DX NET home once and retries an expired Full Records request', async()=>{
  let homes=0; let basicAttempts=0;
  const fetcher=vi.fn(async(url:string)=>{
    if(url.endsWith('/home/')) { homes += 1; return new Response(profile); }
    if(url.includes('ratingTargetMusic')) return new Response(b50);
    if(url.includes('/collection/')) return new Response('',{status:404});
    const diff=new URL(url).searchParams.get('diff');
    if(diff==='0' && ++basicAttempts===1) return new Response('<div>ERROR CODE : 200002</div>');
    return new Response(`<div class="main_wrapper"><div class="w_450"><div class="music_name_block">Full ${diff}</div><div class="music_lv_block">13</div><div class="music_score_block">100%</div></div></div>`);
  });
  const {run}=await setup(fetcher);
  expect(await run()).toMatchObject({ok:true});
  expect(homes).toBe(2);
  expect(basicAttempts).toBe(2);
});

it('reports the DX NET expiry page when the request retry also returns expiry', async()=>{
  const fetcher=vi.fn(async(url:string)=>{
    if(url.endsWith('/home/')) return new Response(profile);
    if(url.includes('ratingTargetMusic')) return new Response(b50);
    if(url.includes('/collection/')) return new Response('',{status:404});
    return new Response('<div>ERROR CODE : 200002</div><p>The connection time has been expired.</p>');
  });
  const {run,messages}=await setup(fetcher);
  const result=await run();
  expect(result).toMatchObject({ok:false,error:expect.stringContaining('200002')});
  expect(result.error).toContain('Sign in');
  expect(result.error).not.toContain('layout');
  expect(fetcher.mock.calls.some(([url])=>String(url).includes('/collection/'))).toBe(false);
  expect(messages.some(m=>m.type==='MAI_SCORE_RESOLVE')).toBe(false);
  expect(fetcher.mock.calls.filter(([url])=>String(url).includes('/record/'))).toHaveLength(2);
});

it('preserves other DX NET application error codes instead of reporting parser failure', async()=>{
  const {run}=await setup(vi.fn(async()=>new Response('<p>ERROR CODE : 999999</p>')));
  expect(await run()).toMatchObject({ok:false,error:expect.stringContaining('999999')});
});

it('includes only structural counts and build version when a score page cannot be parsed', async()=>{
  const fetcher=vi.fn(async(url:string)=>{
    if(url.endsWith('/home/')) return new Response(profile);
    if(url.includes('ratingTargetMusic')) return new Response(b50);
    if(url.includes('/collection/')) return new Response('',{status:404});
    return new Response('<div class="music_name_block">Private song</div>');
  });
  const {run}=await setup(fetcher); const result=await run();
  expect(result.ok).toBe(false);
  expect(result.error).toContain('songs=1; levels=0; scoreBlocks=0');
  expect(result.error).toContain('request-test');
  expect(result.error).not.toContain('Private song');
});
