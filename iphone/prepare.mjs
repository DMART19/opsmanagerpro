import {readFileSync as read, writeFileSync as write, existsSync, mkdirSync, cpSync} from 'node:fs'
import {execFileSync as run} from 'node:child_process'
import {loadEnv} from 'vite'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const env = {...loadEnv('production','..'),...process.env}
if (!env.VITE_SUPABASE_PUBLISHABLE_KEY || new URL(env.VITE_SUPABASE_URL).protocol !== 'https:') throw Error('Configure the production Supabase URL and publishable key in the root .env')
const get = path => read(path,'utf8')
const routes = get('../src/App.tsx')
for(const path of ['/dashboard','/inventory','/layout-planner','/pallet-builder','/trailer-builder','/people','/calendar','/demo']) {
  if (!routes.includes('path="'+path+'"')) throw Error('Missing route '+path)
}
run('npm',['run','build'],{cwd:'..',stdio:'inherit'})
mkdirSync('www',{recursive:true})
cpSync('../dist','www',{recursive:true,force:true})
const html = get('www/index.html')
if (!html.includes('</head>')) throw Error('Invalid build')
write('www/index.html',html.replace('</head>','<script defer src="/iphone.js"></script></head>'))
cpSync('iphone.js','www/iphone.js')
const cap = (...args)=>run('./node_modules/.bin/cap',args,{stdio:'inherit'})
if(!existsSync('ios')) cap('add','ios','--packagemanager','SPM')
const plist='ios/App/App/Info.plist'
let xml=get(plist)
for(const [key,value] of Object.entries({
 NSCameraUsageDescription:'Scan inventory labels and capture equipment photos.',
 NSPhotoLibraryUsageDescription:'Select photos to attach to warehouse records.'
})) {
 if(!xml.includes('<key>'+key+'</key>')) xml=xml.replace(/<\/dict>\s*<\/plist>/,'<key>'+key+'</key><string>'+value+'</string>\n</dict></plist>')
}
write(plist,xml)
run('plutil',['-lint',plist],{stdio:'inherit'})
cap('sync','ios')
run('xcodebuild',['-project','ios/App/App.xcodeproj','-scheme','App','-destination','generic/platform=iOS Simulator','CODE_SIGNING_ALLOWED=NO','build'],{stdio:'inherit'})
