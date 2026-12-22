'use strict';
const {app, BrowserWindow, WebContentsView, ipcMain, Menu, protocol, session, dialog} = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const {pathToFileURL} = require('node:url');
const name = require('./package.json').productName;
const origin = 'review858://study/';
const home = origin + 'mainpage.html';
const site = path.join(__dirname,'site');
const manifest = new Set(require('./files.json'));
const docs = new Map([...manifest].filter(f=>/\.pdf$/i.test(f)).map(f=>[pathToFileURL(path.join(site,f)).href,f]));
const content = {'.html':'text/html; charset=utf-8','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.json':'application/json; charset=utf-8'};
const csp = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
app.setName(name);
app.setPath('userData',path.join(app.getPath('appData'),'858-Circuits'));
app.setAppUserModelId('858.Circuits.Desktop');
app.commandLine.appendSwitch('lang','zh-CN');
app.commandLine.appendSwitch('disable-background-networking');
protocol.registerSchemesAsPrivileged([{scheme:'review858',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.enableSandbox();
let main=null;
const viewers=new Set();
const asset = url => {
  try {
    if(!url.startsWith(origin))return null;
    const f=decodeURIComponent(new URL(url).pathname.slice(1));
    return manifest.has(f)?f:null;
  }catch{return null}
};
async function serve(req){
  const f=asset(req.url), mime=f&&content[path.extname(f).toLowerCase()];
  if(!mime||req.method!=='GET')return new Response(null,{status:404});
  try {
    const body=await fs.readFile(path.join(site,f));
    return new Response(body,{headers:{
      'Content-Type':mime,'Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'
    }});
  }catch{return new Response(null,{status:404})}
}
function configure(){
  const ses=session.defaultSession;
  ses.protocol.handle('review858',serve);
  ses.setPermissionRequestHandler((_c,_p,cb)=>cb(false));
  ses.setPermissionCheckHandler(()=>false);
  ses.webRequest.onBeforeRequest((req,cb)=>{
    const url=req.url;
    const allowed=Boolean(asset(url))||docs.has(url.split('#')[0])||
      /^(?:chrome-extension|chrome-untrusted|chrome|about|data|blob):/.test(url);
    cb({cancel:!allowed});
  });
  ses.on('will-download',(event,item,source)=>{
    const isRecord=source===main?.webContents&&item.getURL().startsWith('blob:'+origin)&&item.getFilename().endsWith('.json');
    const isPDF=[...viewers].some(w=>!w.isDestroyed()&&source===w.reader)&&docs.has(item.getURL().split('#')[0]);
    if(!isRecord&&!isPDF){event.preventDefault();return}
    const file=isRecord?'数字电路复习记录.json':path.basename(docs.get(item.getURL().split('#')[0]));
    item.setSaveDialogOptions({
      title:isRecord?'导出复习记录':'保存 PDF 副本',
      defaultPath:path.join(app.getPath('downloads'),file),
      filters:[isRecord?{name:'复习记录（JSON）',extensions:['json']}:{name:'PDF 文档',extensions:['pdf']}]
    });
  });
}
const toolbar=origin+'assets/window.html';
const windowState=w=>({max:w.isMaximized(),full:w.isFullScreen(),title:w.getTitle()});
function owner(event){
 const w=BrowserWindow.fromWebContents(event.sender);
 if(!w||w.isDestroyed()||w.webContents!==event.sender||event.senderFrame!==event.sender.mainFrame)return;
 const page=event.sender.getURL().split('#')[0];
 if((w===main&&page===home)||(viewers.has(w)&&page===toolbar))return w
}
function controls(){
 ipcMain.handle('window:state',e=>{
  const w=owner(e);return w?windowState(w):{}
 });
 ipcMain.on('window:act',(e,key)=>{
  const w=owner(e);if(!w)return;
  switch(key){
   case 'minimize':w.minimize();break;
   case 'maximize':
    if(w.isFullScreen())w.setFullScreen(false);
    else if(w.isMaximized())w.unmaximize();
    else w.maximize();
    break;
   case 'close':w.close();break;
   case 'menu':Menu.getApplicationMenu().popup({window:w,x:8,y:Math.round((w===main?42:40)*w.webContents.getZoomFactor())});break
  }
 });
}
const prefs={sandbox:true,contextIsolation:true,nodeIntegration:false,nodeIntegrationInWorkerThreads:false,webviewTag:false,webSecurity:true,allowRunningInsecureContent:false,devTools:false,spellcheck:false};
function makeWindow(title,doc=false){
  const w=new BrowserWindow({
    width:1180,height:820,minWidth:480,minHeight:340,show:false,backgroundColor:'#f6f7fb',
    title,icon:path.join(__dirname,'chip.ico'),frame:false,thickFrame:true,autoHideMenuBar:false,
    webPreferences:{...prefs,plugins:false,preload:path.join(__dirname,'preload.cjs')}
  });
  w.setMenuBarVisibility(false);
  const notify=()=>{if(!w.isDestroyed()&&!w.webContents.isDestroyed())w.webContents.send('window:changed',windowState(w))};
  for(const event of ['maximize','unmaximize','enter-full-screen','leave-full-screen','restore'])w.on(event,notify);
  w.on('page-title-updated',e=>e.preventDefault());
  w.webContents.setWindowOpenHandler(({url})=>{
    if(!doc)viewDoc(url);
    return {action:'deny'};
  });
  w.webContents.on('will-attach-webview',e=>e.preventDefault());
  w.webContents.on('will-navigate',(e,url)=>{
    e.preventDefault();
    if(!doc)viewDoc(url);
  });
  w.webContents.on('will-redirect',e=>e.preventDefault());
  w.once('ready-to-show',()=>{if(!w.isDestroyed()){w.maximize();w.show();notify()}});
  return w;
}
// 外开的 PDF/纯文本也用同样的窗口按钮。文档视图独立加载，不含窗口控制接口。
function viewDoc(url){
  const f=asset(url);
  if(!f||!(/\.pdf$/i.test(f)||f==='assets/使用说明.txt'))return;
  const isPDF=f.endsWith('.pdf'),hash=new URL(url).hash;
  const fragment=/^#page=\d{1,4}$/.test(hash)?hash:f.startsWith('assets/papers/')?'#view=FitH':'';
  const target=isPDF?pathToFileURL(path.join(site,f)).href+fragment:origin+encodeURI(f);
  const old=[...viewers].find(w=>!w.isDestroyed()&&w.documentURL===target);
  if(old){if(old.isMinimized())old.restore();old.show();return}
  const title=f==='assets/book.pdf'?'课本原书':f==='assets/使用说明.txt'?'使用说明':path.basename(f);
  const w=makeWindow(title+'  |  '+name,true);
  viewers.add(w);
  const view=new WebContentsView({webPreferences:{...prefs,plugins:isPDF}});
  w.contentView.addChildView(view);
  w.reader=view.webContents;w.documentURL=target;
  w.reader.setWindowOpenHandler(()=>({action:'deny'}));
  for(const evt of ['will-navigate','will-redirect','will-attach-webview'])w.reader.on(evt,e=>e.preventDefault());
  function fit(){
    if(w.isDestroyed())return;
    const [width,h]=w.getContentSize(),y=Math.round(44*w.webContents.getZoomFactor());
    view.setBounds({x:0,y,width,height:Math.max(1,h-y)})
  }
  w.on('resize',fit);
  w.on('closed',()=>{viewers.delete(w);if(!w.reader.isDestroyed())w.reader.close()});
  fit();
  Promise.all([w.loadURL(toolbar),w.reader.loadURL(target)]).then(()=>{
   fit();if(!w.isDestroyed())w.reader.focus()
  }).catch(()=>{if(!w.isDestroyed()){w.close();dialog.showErrorBox('文档未能打开','请重新安装完整程序。')}});
}

function route(hash){
  if(!main||main.isDestroyed())return;
  if(main.isMinimized())main.restore();
  main.show();
  if(main.webContents.getURL()!==home+'#'+hash)main.webContents.loadURL(home+'#'+hash).catch(()=>{});
}
function installMenu(){
  const showBook=()=>{
    if(!main||main.isDestroyed())return;
    if(main.isMinimized())main.restore();
    main.show();
    main.webContents.executeJavaScript('window.openStudyBook?.()',true).catch(()=>{});
  };
  const go=(label,key,accelerator)=>({label,accelerator,click:()=>{
    if(main&&!main.isDestroyed()&&['home','study','bank','lab','help','record'].includes(key)){
      if(main.isMinimized())main.restore();
      main.show();
      main.webContents.executeJavaScript(`document.querySelector('#header a[href="#${key}"]')?.click()`,true).catch(()=>route(key));
    }else route(key)
  }});
  const role=(label,role,accelerator)=>({label,role,accelerator});
  const history=dir=>{const h=BrowserWindow.getFocusedWindow()?.webContents.navigationHistory;if(dir<0?h?.canGoBack():h?.canGoForward())h.goToOffset(dir)};
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {label:'复习(&S)',submenu:[
      go('知识总览','home','Ctrl+Home'),{label:'课本速查',click:showBook},
      go('章节学习','study'),go('题目索引','bank'),
      {label:'信号实验室',submenu:[
        go('实验室首页','lab'),go('经典示例','lab/classic'),go('自由搭建','build')
      ]},
      {type:'separator'},go('复习记录与备份','record'),{type:'separator'},
      role('关闭窗口','close','Ctrl+W'),role('退出','quit','Ctrl+Q')
    ]},
    {label:'编辑(&E)',submenu:[role('剪切','cut','Ctrl+X'),role('复制','copy','Ctrl+C'),role('粘贴','paste','Ctrl+V'),role('全选','selectAll','Ctrl+A')]},
    {label:'视图(&V)',submenu:[{label:'后退',accelerator:'Alt+Left',click:()=>history(-1)},{label:'前进',accelerator:'Alt+Right',click:()=>history(1)},role('刷新','reload','Ctrl+R'),{type:'separator'},role('实际大小','resetZoom','Ctrl+0'),role('放大','zoomIn','Ctrl+='),role('缩小','zoomOut','Ctrl+-'),role('全屏','togglefullscreen','F11')]},
    {label:'帮助(&H)',submenu:[go('使用说明','help','F1'),{label:'关于'+name,click:()=>dialog.showMessageBox({type:'info',title:name,message:name,detail:'离线版 '+app.getVersion()+'\n\n复习进度保存在本机当前用户下。请在「复习记录」中导入或导出 JSON 文件，以便在其他设备或浏览器中继续使用。\n\nGitHub 版配合纸质书使用。',buttons:['确定']})}]}
  ]));
}
function boot(){
  configure();controls();
  installMenu();
  main=makeWindow(name);
  main.on('closed',()=>{main=null;for(const w of viewers)if(!w.isDestroyed())w.close()});
  main.loadURL(home).catch(()=>{if(main&&!main.isDestroyed()){dialog.showErrorBox('启动失败','未找到完整复习资料，请重新安装。');app.quit()}});
}
if(!app.requestSingleInstanceLock())app.quit();
else {
  app.on('second-instance',()=>{if(main&&!main.isDestroyed()){if(main.isMinimized())main.restore();main.show();main.focus()}});
  app.on('window-all-closed',()=>app.quit());
  app.whenReady().then(boot).catch(e=>{dialog.showErrorBox('启动失败',e.message);app.quit()});
}
