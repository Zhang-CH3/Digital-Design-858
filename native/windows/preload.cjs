'use strict';
const {contextBridge,ipcRenderer}=require('electron');
if(process.isMainFrame){
 contextBridge.exposeInMainWorld('studyWindow',{
  action:key=>{if(['menu','minimize','maximize','close'].includes(key))ipcRenderer.send('window:act',key)},
  state:()=>ipcRenderer.invoke('window:state'),
  onChange:fn=>{ipcRenderer.on('window:changed',(_,value)=>fn(value))}
 })
}

