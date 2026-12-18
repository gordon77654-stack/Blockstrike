import * as THREE from 'three';
import { MaterialFactory } from '../world/MaterialFactory.js';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function canvasTexture(canvas, repeat = [1, 1]) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(...repeat);
  texture.anisotropy = 8;
  return texture;
}

export class WorldRenderer {
  constructor(canvas, settings) {
    this.canvas = canvas;
    this.settings = settings;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(settings.fov, innerWidth / innerHeight, .08, 260);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);
    this.raycaster = new THREE.Raycaster();
    this.wallPickMeshes = [];
    this.targetViews = [];
    this.buildLighting();
    this.buildRifle();
  }

  buildLighting() {
    this.scene.add(new THREE.HemisphereLight(0xa9d4dd, 0x51483d, 2.15));
    const sun = new THREE.DirectionalLight(0xffd7a1, 4.0);
    sun.position.set(-14, 24, -10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = sun.shadow.camera.bottom = -25;
    sun.shadow.camera.right = sun.shadow.camera.top = 25;
    sun.shadow.bias = -.00035;
    this.scene.add(sun);
    this.scene.add(sun.target);
    const warm = new THREE.PointLight(0xffa85a, 14, 22, 2);
    warm.position.set(14, 4.5, 14);
    this.scene.add(warm);
    const cool = new THREE.PointLight(0x53c5d4, 9, 18, 2);
    cool.position.set(-13, 3.5, -7);
    this.scene.add(cool);
  }

  buildRifle() {
    this.rifle = new THREE.Group();
    this.rifle.position.set(.34, -.34, -.96);
    this.rifle.scale.setScalar(.72);
    this.camera.add(this.rifle);
    const steel = new THREE.MeshStandardMaterial({ color: 0x334348, metalness: .78, roughness: .3 });
    const edge = new THREE.MeshStandardMaterial({ color: 0x879994, metalness: .82, roughness: .25 });
    const polymer = new THREE.MeshStandardMaterial({ color: 0x152326, metalness: .15, roughness: .72 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xd09a4b, metalness: .68, roughness: .3 });
    const cyan = new THREE.MeshStandardMaterial({ color: 0x63ded8, emissive: 0x187d80, emissiveIntensity: 1.2, metalness: .25, roughness: .15 });
    const box = (parent, material, size, pos) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
      mesh.position.set(...pos); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
    };
    box(this.rifle, polymer, [.22, .16, .42], [0, -.025, .11]);
    box(this.rifle, steel, [.24, .17, .34], [0, .035, -.22]);
    box(this.rifle, edge, [.13, .04, .32], [0, .13, -.22]);
    box(this.rifle, polymer, [.045, .06, .48], [0, .02, -.59]);
    box(this.rifle, edge, [.07, .07, .07], [0, .02, -.84]);
    box(this.rifle, polymer, [.12, .2, .14], [0, -.2, -.19]);
    box(this.rifle, brass, [.12, .035, .19], [0, -.17, .0]);
    box(this.rifle, polymer, [.28, .055, .13], [0, .18, -.22]);
    box(this.rifle, edge, [.14, .08, .07], [0, .245, -.22]);
    box(this.rifle, cyan, [.085, .035, .018], [0, .245, -.26]);
    for (let i = 0; i < 6; i++) box(this.rifle, edge, [.012, .032, .012], [-.115 + i * .046, .074, -.38]);
    this.muzzle = new THREE.PointLight(0xffa54a, 0, 5, 2);
    this.muzzle.position.set(0, .015, -1.02);
    this.rifle.add(this.muzzle);
    const flash = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
    flash.position.copy(this.muzzle.position); flash.visible = false; this.rifle.add(flash); this.flashMesh = flash;
  }

  makeTargetMaterial(color, emissive = 0x000000) {
    return new THREE.MeshStandardMaterial({ color, roughness: .58, metalness: .32, emissive, emissiveIntensity: .8 });
  }

  makeTarget(target) {
    const root = new THREE.Group();
    const dark = this.makeTargetMaterial(0x233335);
    const armor = this.makeTargetMaterial(0xa66f3e);
    const red = this.makeTargetMaterial(0x9e382f);
    const trim = this.makeTargetMaterial(0xc9a35e);
    const visor = this.makeTargetMaterial(0x42dbd2, 0x138a85);
    const part = (geo, material, pos, scale) => {
      const mesh = new THREE.Mesh(geo, material);
      mesh.position.set(...pos); mesh.scale.set(...scale); mesh.castShadow = true; mesh.receiveShadow = true; root.add(mesh); return mesh;
    };
    part(new THREE.CylinderGeometry(.34, .43, .09, 12), dark, [0, .045, 0], [1, 1, .72]);
    part(new THREE.BoxGeometry(.26, .62, .2), dark, [-.15, .48, 0], [1, 1, 1]);
    part(new THREE.BoxGeometry(.26, .62, .2), dark, [.15, .48, 0], [1, 1, 1]);
    part(new THREE.BoxGeometry(.22, .13, .35), trim, [-.15, .13, -.04], [1, 1, 1]);
    part(new THREE.BoxGeometry(.22, .13, .35), trim, [.15, .13, -.04], [1, 1, 1]);
    part(new THREE.BoxGeometry(.82, .72, .4), red, [0, 1.12, 0], [1, 1, 1]);
    part(new THREE.BoxGeometry(.58, .45, .08), dark, [0, 1.14, -.23], [1, 1, 1]);
    part(new THREE.BoxGeometry(.1, .31, .035), trim, [0, 1.15, -.28], [1, 1, 1]);
    part(new THREE.BoxGeometry(.26, .28, .28), armor, [0, 1.67, 0], [1, 1, 1]);
    part(new THREE.BoxGeometry(.4, .11, .3), trim, [0, 1.82, 0], [1, 1, 1]);
    part(new THREE.BoxGeometry(.31, .085, .035), visor, [0, 1.69, -.155], [1, 1, 1]);
    part(new THREE.BoxGeometry(.2, .11, .27), dark, [-.52, 1.34, 0], [1, 1, 1]);
    part(new THREE.BoxGeometry(.2, .11, .27), dark, [.52, 1.34, 0], [1, 1, 1]);
    const health = new THREE.Mesh(new THREE.BoxGeometry(.9, .045, .025), new THREE.MeshBasicMaterial({ color: 0x81dfba }));
    health.position.set(0, 2.02, -.08); root.add(health);
    root.userData = { target, health, baseY: 0, red, trim };
    this.scene.add(root);
    return root;
  }

  setMap(arena, targetItems = []) {
    if (this.world) this.scene.remove(this.world);
    for (const view of this.targetViews) this.scene.remove(view);
    this.targetViews.length = 0;
    this.world = new THREE.Group();
    this.wallPickMeshes.length = 0;
    const mats = MaterialFactory.create(arena.colors);
    this.textures = { floor: canvasTexture(mats.floor, [arena.w / 3, arena.h / 3]), sky: canvasTexture(mats.sky) };
    this.scene.background = new THREE.Color(0x89b2bc);
    this.scene.fog = new THREE.Fog(0x899c95, 32, 100);
    const floorMat = new THREE.MeshStandardMaterial({ map: this.textures.floor, roughness: .94, metalness: .02 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(arena.w, arena.h), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(arena.w / 2 - .5, -.06, arena.h / 2 - .5); floor.receiveShadow = true; this.world.add(floor);
    const wallMats = {};
    for (const [id, color] of Object.entries(arena.colors)) {
      const map = canvasTexture(mats.walls[id]);
      wallMats[id] = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), map, roughness: id === '2' || id === '3' ? .58 : .87, metalness: id === '2' || id === '3' ? .24 : .05 });
    }
    const geo = new THREE.BoxGeometry(1, 1, 1);
    for (const [id, material] of Object.entries(wallMats)) {
      const cells = [];
      for (let y = 0; y < arena.h; y++) for (let x = 0; x < arena.w; x++) if (String(arena.at(x, y)) === id) cells.push([x, y]);
      if (!cells.length) continue;
      const mesh = new THREE.InstancedMesh(geo, material, cells.length);
      mesh.castShadow = true; mesh.receiveShadow = true;
      const dummy = new THREE.Object3D();
      for (let i = 0; i < cells.length; i++) {
        const [x, z] = cells[i], boundary = x === 0 || z === 0 || x === arena.w - 1 || z === arena.h - 1;
        const height = boundary ? 5.2 : id === '2' || id === '3' || id === '4' || id === '5' ? 2.45 : 1.8;
        dummy.position.set(x, height / 2, z); dummy.scale.set(1, height, 1); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      this.world.add(mesh); this.wallPickMeshes.push(mesh);
    }
    // Site lighting, safety markers and dressed equipment around the perimeter.
    const postMat = new THREE.MeshStandardMaterial({ color: 0xe0a94e, roughness: .48, metalness: .25, emissive: 0x714315, emissiveIntensity: .25 });
    const postGeo = new THREE.BoxGeometry(.08, 1.1, .08);
    for (const [x, z] of [[2, 2], [arena.w - 3, 2], [2, arena.h - 3], [arena.w - 3, arena.h - 3]]) {
      const post = new THREE.Mesh(postGeo, postMat); post.position.set(x, .55, z); post.castShadow = true; this.world.add(post);
      const lamp = new THREE.PointLight(0xffb15c, 8, 8, 2); lamp.position.set(x, 3, z); this.world.add(lamp);
    }
    const skylineMat = new THREE.MeshBasicMaterial({ color: 0x50696a });
    for (const [x, z, width, height] of [[4, -7, 2.2, 12], [10, -9, 3.5, 9], [19, -8, 2.4, 15], [27, -10, 4, 11], [-5, 7, 3, 10], [36, 12, 3.5, 13]]) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(width, height, 1.4), skylineMat);
      block.position.set(x, height / 2 - .5, z); this.world.add(block);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(.25, .32, height + 4, 8), skylineMat);
      stack.position.set(x + width * .38, (height + 4) / 2 - .4, z - .5); this.world.add(stack);
    }
    this.scene.add(this.world);
    this.targetViews = targetItems.map(t => this.makeTarget(t));
  }

  setSettings(settings) {
    this.settings = settings;
    this.camera.fov = settings.fov;
    this.camera.updateProjectionMatrix();
    const pixelRatio = settings.quality === 'low' ? 1 : settings.quality === 'medium' ? Math.min(devicePixelRatio || 1, 1.25) : Math.min(devicePixelRatio || 1, 1.75);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.shadowMap.enabled = settings.quality !== 'low';
    this.renderer.setSize(innerWidth, innerHeight, false);
  }

  resize() { this.setSettings(this.settings); }

  render(game) {
    const { player, weapon } = game;
    this.camera.position.set(player.x, 1.66 + player.z, player.y);
    this.camera.rotation.set(player.pitch, -player.yaw - Math.PI / 2, 0, 'YXZ');
    this.rifle.position.y = -.32 - weapon.recoil * .055;
    this.rifle.rotation.x = weapon.recoil * .08;
    this.flashMesh.visible = weapon.flash > 0;
    this.muzzle.intensity = weapon.flash > 0 ? 18 : 0;
    for (let i = 0; i < this.targetViews.length; i++) {
      const target = game.targets.items[i], view = this.targetViews[i];
      view.visible = target.active;
      if (!target.active) continue;
      view.position.set(target.x, .05 + Math.sin(target.phase) * .035, target.y);
      view.rotation.y = -target.walk - Math.PI / 2;
      view.userData.health.scale.x = Math.max(.001, target.hp / 100);
      view.userData.health.material.color.set(target.hit > 0 ? 0xffefb2 : 0x81dfba);
      view.userData.red.emissive.setHex(target.hit > 0 ? 0x9b3b18 : 0x000000);
    }
    this.renderer.render(this.scene, this.camera);
  }

  castTarget(game) {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    this.raycaster.far = 45;
    const hits = this.raycaster.intersectObjects([...this.wallPickMeshes, ...this.targetViews], true);
    for (const hit of hits) {
      let node = hit.object;
      while (node && !node.userData.target) node = node.parent;
      if (node?.userData.target) return node.userData.target;
      if (this.wallPickMeshes.includes(hit.object)) return null;
    }
    return null;
  }

  dispose() { this.renderer.dispose(); }
}
