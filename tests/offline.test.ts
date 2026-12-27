import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=(p:string)=>fs.readFileSync(path.join(root,p),'utf8');
function walk(dir:string):string[]{
  const abs=path.join(root,dir);
  if(!fs.existsSync(abs))return [];
  return fs.readdirSync(abs,{withFileTypes:true}).flatMap(e=>{
    const p=path.join(dir,e.name);
    return e.isDirectory()?walk(p):[p];
  });
}
const webFiles=[...walk('src'),...walk('public'),'index.html','privacy.html','support.html']
 .filter(p=>/\.(ts|css|html|webmanifest|json|svg)$/.test(p));

test('web source contains no network APIs, trackers, ads, or purchases',()=>{
  for(const p of webFiles){
    const s=read(p);
    assert.doesNotMatch(s,/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|RTCPeerConnection)\s*\(/,p);
    assert.doesNotMatch(s,/googletagmanager|google-analytics|fonts\.googleapis|fonts\.gstatic|doubleclick|firebase|facebook\.net|admob|adsbygoogle|gtag\s*\(/i,p);
    assert.doesNotMatch(s,/<(input|textarea|form)\b/i,p);
  }
});

test('all HTML pages enforce an offline content security policy',()=>{
  for(const p of ['index.html','privacy.html','support.html']){
    const s=read(p);
    assert.match(s,/Content-Security-Policy/);
    assert.match(s,/connect-src 'none'/);
    assert.match(s,/default-src 'self'/);
    assert.doesNotMatch(s,/<a\s[^>]*href=/i);
  }
});

test('external destinations are limited to approved Level 29 parent information',()=>{
  const allowed=new Set(['https://level29ent.com','https://level29ent.com/beta']);
  for(const p of webFiles){
    for(const url of read(p).match(/https?:\/\/[^\s'"<>]+/g)??[]){
      const clean=url.split(String.fromCharCode(96))[0];
      assert.ok(allowed.has(clean),p+': '+clean);
    }
    for(const email of read(p).match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi)??[]){
      assert.equal(email,'admin@level29ent.com',p);
    }
  }
});

test('dependencies contain only Capacitor runtime packages',()=>{
  const pkg=JSON.parse(read('package.json'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(),['@capacitor/android','@capacitor/core','@capacitor/ios']);
});

test('Capacitor configuration matches the requested app',()=>{
  const c=JSON.parse(read('capacitor.config.json'));
  assert.equal(c.appId,'com.level29ent.cinnamonssnackdash');
  assert.equal(c.appName,"Cinnamon's Snack Dash");
  assert.equal(c.webDir,'dist');
  assert.equal(c.server,undefined);
});

test('native apps remove network and advertising permissions and disable tracking',()=>{
  const manifest=read('android/app/src/main/AndroidManifest.xml');
  const permissions=[...manifest.matchAll(/<uses-permission\b[^>]*>/g)].map(m=>m[0]);
  assert.ok(permissions.length>0);
  for(const p of permissions)assert.match(p,/tools:node="remove"/);
  assert.match(manifest,/android:allowBackup="false"/);
  const privacy=read('ios/App/App/PrivacyInfo.xcprivacy');
  assert.match(privacy,/<key>NSPrivacyTracking<\/key>\s*<false\/>/);
  assert.match(privacy,/<key>NSPrivacyCollectedDataTypes<\/key>\s*<array\/>/);
  assert.doesNotMatch(read('ios/App/App/Info.plist'),/NSUserTrackingUsageDescription|SKAdNetworkItems|NSLocation/);
});

test('custom app icons are valid PNGs with the required dimensions',()=>{
  for(const [p,size] of [
    ['assets/app-icon-1024.png',1024],
    ['public/icon-512.png',512],
    ['public/apple-touch-icon.png',180],
    ['ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png',1024]
  ] as const){
    const b=fs.readFileSync(path.join(root,p));
    assert.equal(b.subarray(1,4).toString(),'PNG');
    assert.equal(b.readUInt32BE(16),size);
    assert.equal(b.readUInt32BE(20),size);
    assert.notDeepEqual(b,fs.readFileSync(path.join(root,'public/level29-logo.png')));
  }
});

test('production bundle, when present, uses only local assets',()=>{
  if(!fs.existsSync(path.join(root,'dist')))return;
  for(const p of walk('dist').filter(p=>/\.(js|css|html)$/.test(p))){
    const s=read(p);
    assert.doesNotMatch(s,/fonts\.googleapis|fonts\.gstatic|google-analytics|googletagmanager|admob/i,p);
    if(p.endsWith('.html')){
      for(const m of s.matchAll(/(?:src|href)="([^"]+)"/g)){
        assert.doesNotMatch(m[1],/^(https?:)?\/\//,p);
      }
    }
  }
});
