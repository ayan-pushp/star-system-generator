import * as THREE from 'https://unpkg.com/three@0.154.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.154.0/examples/jsm/controls/OrbitControls.js';
import { OBJLoader } from 'https://unpkg.com/three@0.154.0/examples/jsm/loaders/OBJLoader.js';
import { Planet } from './planet.js';
import { randRange, clamp } from './utils.js';

export class SceneManager{
  constructor(container){
    this.container = container;
    this.scene = new THREE.Scene();
    this.clock = new THREE.Clock();
    this.renderer = new THREE.WebGLRenderer({antialias:true});
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(this.renderer.domElement);

    // Cameras
    this.topCamera = new THREE.PerspectiveCamera(50, window.innerWidth/window.innerHeight, 0.1, 2000);
    this.topCamera.position.set(0, 150, 0);
    this.topCamera.up.set(0,0,-1); // so that +z points up on screen
    this.topCamera.lookAt(0,0,0);

    this.perspCamera = new THREE.PerspectiveCamera(50, window.innerWidth/window.innerHeight, 0.1, 2000);
    this.perspCamera.position.set(120,80,120);
    this.perspCamera.lookAt(0,0,0);

    this.currentMode = 'top'; // 'top' or '3d'

    // Controls for 3D view
    this.controls = new OrbitControls(this.perspCamera, this.renderer.domElement);
    this.controls.enableDamping = true;

    // Light
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const sunLight = new THREE.PointLight(0xffffff, 1.2, 0);
    sunLight.position.set(0,0,0);
    this.scene.add(sunLight);

    // Axis helper objects (custom colored axes)
    this.createAxes();

    // Star (sphere at origin)
    const starMat = new THREE.MeshStandardMaterial({emissive:0xffaa33, emissiveIntensity:1, color:0xffcc88});
    const starGeo = new THREE.SphereGeometry(8, 32, 32);
    this.star = new THREE.Mesh(starGeo, starMat);
    this.scene.add(this.star);

    this.planets = [];

    // Ellipse visualization group
    this.orbitGroup = new THREE.Group();
    this.scene.add(this.orbitGroup);

    this.minOrbits = 3;

    // Raycaster for picking
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    // loaders
    this.objLoader = new OBJLoader();

    window.addEventListener('resize', ()=>this.onResize());
  }

  createAxes(){
    // x=red, y=green, z=blue. We create simple long cylinders + cones.
    const axisLen = 60;
    const cylinderGeom = new THREE.CylinderGeometry(0.3,0.3,axisLen,12);
    const coneGeom = new THREE.ConeGeometry(0.8,2.4,12);

    const xMat = new THREE.MeshStandardMaterial({color:0xff0000});
    const yMat = new THREE.MeshStandardMaterial({color:0x00ff00});
    const zMat = new THREE.MeshStandardMaterial({color:0x0000ff});

    // X axis
    const xCyl = new THREE.Mesh(cylinderGeom, xMat);
    xCyl.rotation.z = Math.PI/2;
    xCyl.position.x = axisLen/2;
    const xCone = new THREE.Mesh(coneGeom, xMat);
    xCone.rotation.z = Math.PI/2;
    xCone.position.x = axisLen + 1.2;

    // Y axis
    const yCyl = new THREE.Mesh(cylinderGeom, yMat);
    yCyl.position.y = axisLen/2;
    const yCone = new THREE.Mesh(coneGeom, yMat);
    yCone.position.y = axisLen + 1.2;

    // Z axis
    const zCyl = new THREE.Mesh(cylinderGeom, zMat);
    zCyl.rotation.x = Math.PI/2;
    zCyl.position.z = axisLen/2;
    const zCone = new THREE.Mesh(coneGeom, zMat);
    zCone.rotation.x = Math.PI/2;
    zCone.position.z = axisLen + 1.2;

    this.axesGroup = new THREE.Group();
    this.axesGroup.add(xCyl, xCone, yCyl, yCone, zCyl, zCone);
    this.scene.add(this.axesGroup);
  }

  async initDefaultPlanets(){
    // Create at least 3 planets with non-overlapping concentric ellipses
    const orbitCount = 4;
    const rings = [];
    const baseA = 20;
    for(let i=0;i<orbitCount;i++){
      // non-uniform spacing
      const a = baseA + i*18 + (i%2?5:0);
      const b = a * (0.6 + Math.random()*0.3);
      rings.push({a,b});
    }
    // draw ellipse visuals
    this.orbitGroup.clear();
    for(const r of rings){
      const line = this.makeEllipseLine(r.a, r.b);
      this.orbitGroup.add(line);
    }

    // create planets: some from OBJ files, some procedural
    // Planet 0: load cube.obj
    const materials = [
      new THREE.MeshStandardMaterial({color:0x88ccff}),
      new THREE.MeshStandardMaterial({color:0xff88aa}),
      new THREE.MeshStandardMaterial({color:0xaaff88}),
      new THREE.MeshStandardMaterial({color:0xd8b0ff}),
    ];

    // helper to instantiate planet from mesh
    const makePlanetFromMesh = (mesh, idx)=>{
      mesh.traverse((c)=>{ if(c.isMesh){ c.castShadow=true; c.receiveShadow=true; c.material = materials[idx%materials.length]; } });
      mesh.scale.setScalar(2.5);
      const p = new Planet({name:`P${idx+1}`, mesh, orbitIndex: idx, a: rings[idx].a, b: rings[idx].b, phase: 0, speed: 0.6 - idx*0.08, baseScale: 2.5});
      this.scene.add(mesh);
      this.planets.push(p);
    };

    // load OBJ files sequentially
    const loadObj = (url)=> new Promise((res,rej)=>{
      this.objLoader.load(url, obj => res(obj), undefined, err=>rej(err));
    });

    try{
      const cubeObj = await loadObj('models/cube.obj');
      cubeObj.position.set(rings[0].a,0,0);
      makePlanetFromMesh(cubeObj, 0);

      const tetraObj = await loadObj('models/tetra.obj');
      tetraObj.position.set(rings[1].a,0,0);
      makePlanetFromMesh(tetraObj, 1);

      const octaObj = await loadObj('models/octa.obj');
      octaObj.position.set(rings[2].a,0,0);
      makePlanetFromMesh(octaObj, 2);

      // add a procedural icosahedron as a 4th planet
      const icoGeo = new THREE.IcosahedronGeometry(4,0);
      const icoMat = materials[3];
      const icoMesh = new THREE.Mesh(icoGeo, icoMat);
      icoMesh.position.set(rings[3].a,0,0);
      makePlanetFromMesh(icoMesh, 3);

    } catch(e){
      console.error('Failed to load OBJs', e);
    }

    // ensure at least minOrbits planets
    while(this.planets.length < this.minOrbits){
      this.addPlanet();
    }
  }

  makeEllipseLine(a,b){
    const points = [];
    const segments = 128;
    for(let i=0;i<=segments;i++){
      const t = i/segments * Math.PI*2;
      points.push(new THREE.Vector3(a*Math.cos(t), 0, b*Math.sin(t)));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({color:0x888888});
    return new THREE.LineLoop(geo, mat);
  }

  setMode(mode){
    this.currentMode = mode;
    document.getElementById('mode').innerText = (mode==='top') ? 'Top View' : '3D View';
  }

  update(){
    const delta = this.clock.getDelta();
    // update planets
    for(const p of this.planets) p.update(delta);

    if(this.currentMode === '3d'){
      this.controls.update();
      this.renderer.render(this.scene, this.perspCamera);
    } else {
      this.renderer.render(this.scene, this.topCamera);
    }
  }

  onResize(){
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.topCamera.aspect = window.innerWidth/window.innerHeight;
    this.topCamera.updateProjectionMatrix();
    this.perspCamera.aspect = window.innerWidth/window.innerHeight;
    this.perspCamera.updateProjectionMatrix();
  }

  pickAtClient(x,y){
    // only active in top view externally enforced
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((x-rect.left)/rect.width) * 2 - 1;
    this.mouse.y = -((y-rect.top)/rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.topCamera);
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);
    for(const it of intersects){
      if(it.object.userData && it.object.userData.planetRef){
        return it.object.userData.planetRef;
      }
    }
    return null;
  }

  addPlanet(){
    // find max existing a and add a new ellipse with spacing
    const current = this.planets.length;
    const maxA = this.planets.reduce((m,p)=>Math.max(m,p.a||0), 18);
    const a = maxA + 18 + Math.random()*6;
    const b = a * (0.55 + Math.random()*0.35);
    // draw new orbit
    const newOrbitLine = this.makeEllipseLine(a,b);
    this.orbitGroup.add(newOrbitLine);

    // create mesh
    const mat = new THREE.MeshStandardMaterial({color: new THREE.Color(Math.random(), Math.random(), Math.random())});
    const geo = new THREE.SphereGeometry(3.5, 24, 24);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(a,0,0);
    const p = new Planet({name:`P${this.planets.length+1}`, mesh, orbitIndex:this.planets.length, a, b, phase:0, speed:0.35, baseScale:3.5});
    this.planets.push(p);
    this.scene.add(mesh);
  }

  deletePlanet(planetRef){
    if(this.planets.length <= this.minOrbits) return false;
    const idx = this.planets.indexOf(planetRef);
    if(idx === -1) return false;
    // remove mesh + orbit
    this.scene.remove(planetRef.mesh);
    this.planets.splice(idx,1);
    // remove last orbit visual to keep counts consistent
    if(this.orbitGroup.children.length>0) this.orbitGroup.remove(this.orbitGroup.children[this.orbitGroup.children.length-1]);
    return true;
  }
}
