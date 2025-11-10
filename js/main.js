import { SceneManager } from './sceneManager.js';
import { InputManager } from './inputManager.js';

const container = document.getElementById('canvas-container');
const sm = new SceneManager(container);
const im = new InputManager(sm);

// init default planets (loads models)
sm.initDefaultPlanets().then(()=>{
  animate();
});

function animate(){
  requestAnimationFrame(animate);
  sm.update();
}

// expose for debugging
window.sm = sm;
window.im = im;
