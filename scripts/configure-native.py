from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import plistlib, re

root=Path(__file__).resolve().parents[1]
icon=Image.open(root/'assets/app-icon-1024.png').convert('RGB')
res=root/'android/app/src/main/res'

manifest=root/'android/app/src/main/AndroidManifest.xml'
s=manifest.read_text()
if 'xmlns:tools=' not in s:
 s=s.replace('<manifest xmlns:android="http://schemas.android.com/apk/res/android">','<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools">')
s=s.replace('android:allowBackup="true"','android:allowBackup="false"')
if 'android:usesCleartextTraffic' not in s:
 s=s.replace('<application','<application\n        android:usesCleartextTraffic="false"')
if 'android:screenOrientation' not in s:
 s=s.replace('<activity','<activity\n            android:screenOrientation="portrait"')
s=re.sub(r'\s*<uses-permission[^>]*/>','',s)
perms=[
 'android.permission.INTERNET',
 'android.permission.ACCESS_NETWORK_STATE',
 'com.google.android.gms.permission.AD_ID',
 'android.permission.ACCESS_ADSERVICES_AD_ID',
 'android.permission.ACCESS_ADSERVICES_ATTRIBUTION',
 'android.permission.ACCESS_ADSERVICES_TOPICS',
]
s=s.replace('</manifest>','\n'+''.join(f'    <uses-permission android:name="{p}" tools:node="remove" />\n' for p in perms)+'\n</manifest>')
manifest.write_text(s)

(res/'xml/file_paths.xml').write_text('<?xml version="1.0" encoding="utf-8"?>\n<paths xmlns:android="http://schemas.android.com/apk/res/android">\n    <cache-path name="app_cache" path="." />\n</paths>\n')

for density,size in {'mdpi':48,'hdpi':72,'xhdpi':96,'xxhdpi':144,'xxxhdpi':192}.items():
 d=res/f'mipmap-{density}'
 im=icon.resize((size,size),Image.Resampling.LANCZOS)
 im.save(d/'ic_launcher.png')
 rounded=im.convert('RGBA')
 mask=Image.new('L',(size,size),0)
 ImageDraw.Draw(mask).ellipse((0,0,size-1,size-1),fill=255)
 rounded.putalpha(mask)
 rounded.save(d/'ic_launcher_round.png')
 n=round(size*108/48)
 # Full-bleed adaptive artwork; keep Cinnamon within the central safe area.
 fg=Image.new('RGBA',(n,n),(0,0,0,0))
 bg=icon.resize((n,n),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(n/30)).convert('RGBA')
 inner=round(n*.78)
 fg=bg.copy()
 small=icon.resize((inner,inner),Image.Resampling.LANCZOS).convert('RGBA')
 m=Image.new('L',(inner,inner),0)
 ImageDraw.Draw(m).rounded_rectangle((0,0,inner-1,inner-1),radius=round(inner*.15),fill=255)
 m=m.filter(ImageFilter.GaussianBlur(n/60))
 fg.paste(small,((n-inner)//2,(n-inner)//2),m)
 fg.save(d/'ic_launcher_foreground.png')

def splash(size):
 w,h=size
 out=Image.new('RGB',size,'#fff5df')
 n=round(min(w,h)*.48)
 im=icon.resize((n,n),Image.Resampling.LANCZOS)
 mask=Image.new('L',(n,n),0)
 ImageDraw.Draw(mask).rounded_rectangle((0,0,n-1,n-1),radius=round(n*.22),fill=255)
 out.paste(im,((w-n)//2,(h-n)//2),mask)
 return out

for p in list(res.glob('drawable*/splash.png'))+list((root/'ios/App/App/Assets.xcassets/Splash.imageset').glob('*.png')):
 with Image.open(p) as old: size=old.size
 splash(size).save(p,optimize=True)

icon.save(root/'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
plist=root/'ios/App/App/Info.plist'
with plist.open('rb') as f: info=plistlib.load(f)
info['ITSAppUsesNonExemptEncryption']=False
info['UISupportedInterfaceOrientations']=['UIInterfaceOrientationPortrait']
with plist.open('wb') as f: plistlib.dump(info,f,sort_keys=False)

privacy={
 'NSPrivacyTracking':False,
 'NSPrivacyTrackingDomains':[],
 'NSPrivacyCollectedDataTypes':[],
 'NSPrivacyAccessedAPITypes':[{
   'NSPrivacyAccessedAPIType':'NSPrivacyAccessedAPICategoryUserDefaults',
   'NSPrivacyAccessedAPITypeReasons':['CA92.1']
 }]
}
with (root/'ios/App/App/PrivacyInfo.xcprivacy').open('wb') as f: plistlib.dump(privacy,f)

project=root/'ios/App/App.xcodeproj/project.pbxproj'
p=project.read_text()
if 'PrivacyInfo.xcprivacy' not in p:
 # Insert file reference and include it in the app target's resources.
 ref='C1AA00000000000000000001'
 build='C1AA00000000000000000002'
 p=p.replace('/* End PBXFileReference section */',f'\t\t{ref} /* PrivacyInfo.xcprivacy */ = {{isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; }};\n/* End PBXFileReference section */')
 p=p.replace('/* End PBXBuildFile section */',f'\t\t{build} /* PrivacyInfo.xcprivacy in Resources */ = {{isa = PBXBuildFile; fileRef = {ref} /* PrivacyInfo.xcprivacy */; }};\n/* End PBXBuildFile section */')
 # Locate the group containing Info.plist.
 groups=re.search(r'/\* Begin PBXGroup section \*/(.*?)/\* End PBXGroup section \*/',p,re.S)
 added=False
 for m in re.finditer(r'children = \((.*?)\);',p,re.S):
   if 'Info.plist' in m.group(1):
     p=p[:m.end(1)]+f'\t\t\t\t{ref} /* PrivacyInfo.xcprivacy */,\n\t\t\t'+p[m.end(1):]
     added=True
     break
 resources=re.search(r'isa = PBXResourcesBuildPhase;.*?files = \((.*?)\);',p,re.S)
 if not added or not resources: raise RuntimeError('Could not attach iOS privacy manifest')
 p=p[:resources.end(1)]+f'\t\t\t\t{build} /* PrivacyInfo.xcprivacy in Resources */,\n\t\t\t'+p[resources.end(1):]
 project.write_text(p)
print('Native icons, splash screens, and privacy settings applied.')
