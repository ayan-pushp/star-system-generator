import * as THREE from 'https://unpkg.com/three@0.154.0/build/three.module.js';
import { randRange, clamp } from './utils.js';

// Planet class: handles geometry, orbit parameters, animation state
export class Planet {
  constructor(options){
    this.name = options.name || 'planet';
    this.mesh = options.mesh; // THREE.Mesh instance
    this.orbitIndex = options.orbitIndex || 0;
    // ellipse parameters on xz plane centered at origin
    this.a = options.a; // semi-major (x)
    this.b = options.b; // semi-minor (z)
    this.phase = options.phase || 0; // initial angle (radians)
    this.speed = options.speed || 0.2; // radians per second
    this.t = this.phase;
    this.moving = options.moving !== undefined ? options.moving : true;
    this.baseScale = options.baseScale || 1;
    this.selected = false;
    this.rotationRates = new THREE.Vector3(0,0,0); // axis rotation speeds when stationary
    this.mesh.userData.planetRef = this;
  }

  update(delta){
    if(this.moving){
      // move along ellipse
      this.t += this.speed * delta;
      const x = this.a * Math.cos(this.t);
      const z = this.b * Math.sin(this.t);
      this.mesh.position.set(x, 0, z);
      // reset scale to base when moving
      this.mesh.scale.setScalar(this.baseScale);
    } else {
      // when stationary, allow rotation about axes (quaternion)
      const rot = new THREE.Euler(
        this.rotationRates.x * delta,
        this.rotationRates.y * delta,
        this.rotationRates.z * delta,
        'XYZ'
      );
      this.mesh.rotateX(rot.x);
      this.mesh.rotateY(rot.y);
      this.mesh.rotateZ(rot.z);
    }
  }

  setSelected(flag){
    this.selected = flag;
    if(flag){
      // tint to distinct highlight
      this.prevColor = this.mesh.material.color.clone();
      this.mesh.material.color.set(0xffff00);
    } else {
      if(this.prevColor) this.mesh.material.color.copy(this.prevColor);
    }
  }
}
