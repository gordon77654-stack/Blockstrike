import { Config } from './config.js';
import { MapManager } from './world/MapManager.js';
import { PlayerController } from './player/PlayerController.js';
import { AssaultRifle } from './weapons/AssaultRifle.js';
import { TargetManager } from './combat/TargetManager.js';
import { ShootingSystem } from './combat/ShootingSystem.js';
import { GameHUD } from './ui/GameHUD.js';
import { MainMenu } from './ui/MainMenu.js';
import { SettingsMenu } from './ui/SettingsMenu.js';
import { AudioManager } from './audio/AudioManager.js';
import { WorldRenderer } from './rendering/WorldRenderer.js?rev=744fb1e';

const defaults = { sensitivity: .002, volume: .35, quality: 'high', fov: 78, crosshair: true, crosshairColor: '#f4f4ea', invertLook: false };

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.settings = { ...defaults, ...JSON.parse(localStorage.getItem('bs-settings') || '{}') };
    this.map = new MapManager();
    this.player = new PlayerController(this.map.collision, this.settings, canvas);
    this.weapon = new AssaultRifle();
    this.targets = new TargetManager(this.map.arena);
    this.shooting = new ShootingSystem(this.map.arena, this.targets);
    this.world = new WorldRenderer(canvas, this.settings);
    this.world.setMap(this.map.arena, this.targets.items);
    this.hud = new GameHUD();
    this.audio = new AudioManager();
    this.menu = new MainMenu(this);
    this.settingsMenu = new SettingsMenu(this);
    this.running = false;
    this.lockFailed = false;
    this.last = 0;
    this.shots = [];
    this.bind();
    this.applySettings();
    addEventListener('resize', () => this.world.resize());
    requestAnimationFrame(time => this.loop(time));
  }

  bind() {
    document.querySelector('#closeModal').onclick = () => this.closeModal();
    document.addEventListener('mousedown', event => {
      if (event.button !== 0 || !this.running) return;
      if (!this.player.locked) { this.lockFailed = false; this.player.lock(); return; }
      this.fire();
    });
    document.addEventListener('keydown', event => {
      if (event.code === 'KeyR' && this.running) {
        this.weapon.reload(); this.audio.reload();
        document.querySelector('#notice').textContent = 'RELOADING';
      }
    });
    document.addEventListener('pointerlockchange', () => {
      if (!this.player.locked && this.running && this.player.wasLocked) {
        this.running = false; this.player.active = false; this.player.wasLocked = false;
        document.body.classList.remove('playing'); this.menu.pause();
      }
      if (this.player.locked) {
        this.player.wasLocked = true; this.lockFailed = false;
        document.body.classList.add('playing', 'mouse-locked');
        document.querySelector('#notice').textContent = '';
      } else document.body.classList.remove('playing', 'mouse-locked');
    });
    document.addEventListener('pointerlockerror', () => {
      this.lockFailed = true; document.body.classList.remove('mouse-locked');
      document.querySelector('#notice').textContent = 'CLICK GAME TO LOCK MOUSE';
    });
    document.addEventListener('keydown', event => {
      if (event.code === 'Escape' && this.running && !this.player.locked) {
        this.running = false; this.player.active = false;
        this.player.lastMouseX = this.player.lastMouseY = null;
        document.body.classList.remove('playing'); this.menu.pause();
      }
    });
  }

  start() {
    this.running = true; this.player.active = true; this.lockFailed = false;
    document.body.classList.add('playing'); this.player.lock(); this.audio.init();
  }

  cycleMap() {
    this.map.cycle();
    this.player.collision = this.map.collision;
    this.player.x = this.map.arena.playerSpawn.x; this.player.y = this.map.arena.playerSpawn.y;
    this.player.z = 0; this.player.vz = 0;
    this.targets = new TargetManager(this.map.arena);
    this.shooting = new ShootingSystem(this.map.arena, this.targets);
    this.world.setMap(this.map.arena, this.targets.items);
    this.hud.time = 0; this.hud.kills = 0;
    document.querySelector('#timer').textContent = '00:00';
    document.querySelector('#kills').textContent = '00';
    document.querySelector('#arenaName').textContent = this.map.arena.name;
    document.querySelector('#mapCycle').textContent = `MAP: ${this.map.arena.name}`;
  }

  modal(html) { document.querySelector('#modalContent').innerHTML = html; document.querySelector('#modal').classList.remove('hidden'); }
  closeModal() { document.querySelector('#modal').classList.add('hidden'); }

  applySettings() {
    this.audio?.setVolume(this.settings.volume);
    const crosshair = document.querySelector('#crosshair');
    crosshair.style.color = this.settings.crosshairColor;
    crosshair.classList.toggle('hidden', !this.settings.crosshair);
    if (this.world) this.world.setSettings(this.settings);
    localStorage.setItem('bs-settings', JSON.stringify(this.settings));
  }

  fire() {
    if (!this.weapon.fire()) return;
    this.audio.gun(); this.shots.push({ life: .08 });
    const target = this.world.castTarget(this);
    if (target) {
      this.audio.hit();
      if (this.targets.hit(target, Config.weapon.damage)) this.hud.kill();
      this.hitFlash(); this.floatDamage(target);
    }
    this.hud.ammo(this.weapon);
  }

  hitFlash() { const mark = document.querySelector('#hitmark'); mark.style.opacity = 1; setTimeout(() => mark.style.opacity = 0, 110); }
  floatDamage() {
    const label = document.createElement('span'); label.textContent = `-${Config.weapon.damage}`;
    label.style.cssText = 'position:absolute;left:50%;top:45%;color:#ffd06a;font-weight:bold;animation:rise .8s forwards';
    document.querySelector('#damage').append(label); setTimeout(() => label.remove(), 850);
  }

  loop(now) {
    const dt = Math.min(.04, (now - this.last) / 1000 || 0);
    this.last = now;
    if (this.running) {
      this.player.update(dt); this.targets.update(dt); this.weapon.update(dt);
      this.hud.update(dt); this.hud.ammo(this.weapon);
      document.querySelector('#notice').textContent = this.weapon.reloading ? 'RELOADING' : this.lockFailed ? 'CLICK GAME TO LOCK MOUSE' : '';
    }
    this.world.render(this);
    requestAnimationFrame(time => this.loop(time));
  }
}
