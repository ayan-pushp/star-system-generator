import * as THREE from 'https://unpkg.com/three@0.154.0/build/three.module.js';

export class InputManager{
  constructor(sceneManager){
    this.sm = sceneManager;
    this.selected = null;

    // mouse click for picking in top view
    this.sm.renderer.domElement.addEventListener('pointerdown', (e)=>this.onPointerDown(e));

    window.addEventListener('keydown', (e)=>this.onKeyDown(e));
  }

  onPointerDown(e){
    if(this.sm.currentMode !== 'top') return;
    const picked = this.sm.pickAtClient(e.clientX, e.clientY);
    if(picked){
      if(this.selected) this.selected.setSelected(false);
      this.selected = picked;
      this.selected.setSelected(true);
    } else {
      if(this.selected) this.selected.setSelected(false);
      this.selected = null;
    }
  }

  onKeyDown(e){
    const s = this.selected;
    const key = e.key;
    switch(key){
      case 'M': case 'm':
        // toggle view
        const newMode = (this.sm.currentMode === 'top') ? '3d' : 'top';
        this.sm.setMode(newMode);
        break;
      case ' ': // Space - toggle motion of selected
        if(s) s.moving = !s.moving;
        break;
      case 'ArrowUp':
        if(s){ s.speed += 0.05; s.speed = Math.min(s.speed, 4); }
        break;
      case 'ArrowDown':
        if(s){ s.speed = Math.max(0, s.speed - 0.05); }
        break;
      case 'ArrowLeft':
        if(s && !s.moving){ s.mesh.scale.multiplyScalar(0.9); }
        break;
      case 'ArrowRight':
        if(s && !s.moving){ s.mesh.scale.multiplyScalar(1.1); }
        break;
      case 'X':
        if(s && !s.moving) s.rotationRates.x += 0.8;
        break;
      case 'x':
        if(s && !s.moving) s.rotationRates.x -= 0.8;
        break;
      case 'Y':
        if(s && !s.moving) s.rotationRates.y += 0.8;
        break;
      case 'y':
        if(s && !s.moving) s.rotationRates.y -= 0.8;
        break;
      case 'Z':
        if(s && !s.moving) s.rotationRates.z += 0.8;
        break;
      case 'z':
        if(s && !s.moving) s.rotationRates.z -= 0.8;
        break;
      case 'a': case 'A':
        this.sm.addPlanet();
        break;
      case 'Delete':
        if(s){
          const ok = this.sm.deletePlanet(s);
          if(ok){ this.selected = null; }
        }
        break;
    }
  }
}
