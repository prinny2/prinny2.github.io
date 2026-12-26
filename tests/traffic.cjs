// Network-free contract tests for aggregate traffic. No real browser or credentials.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const script = readFileSync('assets/vf-metrics.js', 'utf8');

function load({demo=false, query='', referrer='', privacy=false, storage=new Map()}={}) {
  const events=[], listeners={}, timers=new Map();
  const win={crypto:{randomUUID:()=> 'per-load'},addEventListener(){}};
  win.top=win.self=win;
  const document={
    currentScript:{dataset:{page:demo?'source-audit':'home'}},
    visibilityState:'visible', documentElement:{lang:'en'}, referrer,
    body:{append(){}},createElement:()=>({style:{},append(){}}),
    addEventListener:(k,cb)=>{listeners[k]=cb;}
  };
  const fetch=win.fetch=async (url,options)=>{
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'no-referrer');
    events.push(JSON.parse(options.body));
  };
  runInNewContext(script,{
    window:win,crypto:win.crypto,document,URL,URLSearchParams,fetch,
    navigator:{globalPrivacyControl:privacy,userAgent:'Browser'},
    location:new URL('https://prinny2.github.io/'+(demo?'demos/source-audit/':'')+query),
    localStorage:{getItem:()=>null},
    sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    MutationObserver:class {observe(){}},
    setTimeout:(fn,ms)=>{timers.set(fn,ms);return fn;},clearTimeout:fn=>timers.delete(fn)
  });
  return {events,fire:(k,e)=>listeners[k]?.(e),idle:()=>timers.forEach((ms,fn)=>fn())};
}

test('the homepage counts only the first trusted Panorama change',()=>{
  const p=load({referrer:'https://github.com/prinny2?private=value'});
  p.fire('change',{target:{id:'mac-off'},isTrusted:false});
  p.fire('change',{target:{id:'language'},isTrusted:true});
  assert.equal(p.events.length,0);
  for(let i=0;i<2;i++)p.fire('change',{target:{id:'mac-off',value:'secret'},isTrusted:true});
  p.idle();
  assert.deepEqual(p.events.map(e=>e.event),['view','interact']);
  for(const e of p.events){
    assert.equal(e.source,'github');
    assert.deepEqual(Object.keys(e).sort(),['event','id','page','source']);
  }
});

test('a LinkedIn visit keeps its source on the first demo action',()=>{
  const storage=new Map();
  load({query:'?utm_source=linkedin',storage}).idle();
  const p=load({demo:true,referrer:'https://prinny2.github.io/',storage});
  p.fire('vf-count',{detail:'view'});
  for(let i=0;i<2;i++)p.fire('vf-count',{detail:'interact'});
  assert.deepEqual(p.events.map(e=>e.source),['linkedin','linkedin']);
  assert.deepEqual(p.events.map(e=>e.event),['view','interact']);
});

test('privacy controls and preview links suppress reporting',()=>{
  for(const config of [{privacy:true},{query:'?test=1'},{query:'?preview=1'}]){
    const p=load(config);
    p.idle();
    p.fire('change',{target:{id:'mac-off'},isTrusted:true});
    assert.equal(p.events.length,0);
  }
  const p=load({demo:true});
  p.fire('vf-preference',{detail:true});
  p.fire('vf-count',{detail:'interact'});
  assert.equal(p.events.length,0);
});
