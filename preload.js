// characters() lists the RuneLite Character Exporter folders, character(folder) returns one character's exported files (read only).
// Also gives the hub page window.hubNative.wikisync(rsn) resolves to the player's WikiSync JSON
// (fetched by the main process, so no CORS or copy-paste). It rejects if WikiSync can't be reached.
const {contextBridge,ipcRenderer}=require("electron");
contextBridge.exposeInMainWorld("hubNative",{wikisync:rsn=>ipcRenderer.invoke("hub:wikisync",String(rsn||"")),
  characters:()=>ipcRenderer.invoke("hub:characters"),character:folder=>ipcRenderer.invoke("hub:character",String(folder||"")),
  folder:()=>ipcRenderer.invoke("hub:folder"),loadouts:()=>ipcRenderer.invoke("hub:loadouts"),saveLoadouts:a=>ipcRenderer.invoke("hub:saveloadouts",a),pickFolder:std=>ipcRenderer.invoke("hub:pickfolder",std===true)});
