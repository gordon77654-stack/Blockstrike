export class SettingsMenu {
  constructor(game) {
    this.game = game;
    document.querySelector('#settingsOpen').onclick = () => this.open();
  }
  open() {
    const s = this.game.settings;
    this.game.modal(`<h2>SETTINGS</h2>
      <label>Invert look <input id="setInvert" type="checkbox" ${s.invertLook ? 'checked' : ''}></label>
      <label>Sensitivity <input id="setSens" type="range" min=".0005" max=".006" step=".0001" value="${s.sensitivity}"></label>
      <label>Master volume <input id="setVol" type="range" min="0" max="1" step=".05" value="${s.volume}"></label>
      <label>Graphics quality <select id="setQuality"><option ${s.quality==='high'?'selected':''}>high</option><option ${s.quality==='medium'?'selected':''}>medium</option><option ${s.quality==='low'?'selected':''}>low</option></select></label>
      <label>Field of view <input id="setFov" type="range" min="60" max="100" value="${s.fov}"></label>
      <label>Crosshair <input id="setCross" type="checkbox" ${s.crosshair?'checked':''}></label>
      <label>Crosshair colour <input id="setColor" type="color" value="${s.crosshairColor}"></label>
      <button class="done" id="settingsDone">APPLY</button>`);
    const bind=(id,key,conv=v=>v)=>document.querySelector('#'+id).oninput=e=>{s[key]=conv(e.target.value);this.game.applySettings()};
    bind('setSens','sensitivity',Number);bind('setVol','volume',Number);bind('setFov','fov',Number);
    document.querySelector('#setQuality').onchange=e=>{s.quality=e.target.value;this.game.applySettings()};
    document.querySelector('#setCross').onchange=e=>{s.crosshair=e.target.checked;this.game.applySettings()};
    document.querySelector('#setInvert').onchange=e=>{s.invertLook=e.target.checked;this.game.applySettings()};
    document.querySelector('#setColor').oninput=e=>{s.crosshairColor=e.target.value;this.game.applySettings()};
    document.querySelector('#settingsDone').onclick=()=>this.game.closeModal();
  }
}
