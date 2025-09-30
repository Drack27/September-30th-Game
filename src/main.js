// THREE is loaded globally from CDN

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Room dimensions
const roomWidth = 20;
const roomHeight = 8;
const roomDepth = 20;

// Floor
const floorGeometry = new THREE.BoxGeometry(roomWidth, 0.5, roomDepth);
const floorMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff });
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.position.y = -0.25;
scene.add(floor);

// Ceiling
const ceilingGeometry = new THREE.BoxGeometry(roomWidth, 0.5, roomDepth);
const ceiling = new THREE.Mesh(ceilingGeometry, floorMaterial);
ceiling.position.y = roomHeight - 0.25;
scene.add(ceiling);

// Walls
const wallMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff });
// Back wall
const backWallGeometry = new THREE.BoxGeometry(roomWidth, roomHeight, 0.5);
const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
backWall.position.z = -roomDepth / 2 + 0.25;
backWall.position.y = roomHeight / 2 - 0.25;
scene.add(backWall);
// Front wall
const frontWall = new THREE.Mesh(backWallGeometry, wallMaterial);
frontWall.position.z = roomDepth / 2 - 0.25;
frontWall.position.y = roomHeight / 2 - 0.25;
scene.add(frontWall);
// Left wall
const sideWallGeometry = new THREE.BoxGeometry(0.5, roomHeight, roomDepth);
const leftWall = new THREE.Mesh(sideWallGeometry, wallMaterial);
leftWall.position.x = -roomWidth / 2 + 0.25;
leftWall.position.y = roomHeight / 2 - 0.25;
scene.add(leftWall);
// Right wall
const rightWall = new THREE.Mesh(sideWallGeometry, wallMaterial);
rightWall.position.x = roomWidth / 2 - 0.25;
rightWall.position.y = roomHeight / 2 - 0.25;
scene.add(rightWall);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
dirLight.position.set(10, 20, 10);
scene.add(dirLight);

// Player (camera) spawn
let player = {
  velocity: new THREE.Vector3(),
  direction: new THREE.Vector3(),
  onGround: false,
  speed: 0.15,
  jumpSpeed: 0.32,
  gravity: 0.012,
  width: 0.5,
  height: 1.7
};
camera.position.set(0, player.height, 0);

// Controls
const keys = {};
window.addEventListener('keydown', (e) => { keys[e.code] = true; });
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

function checkCollision(newPos) {
  // Simple AABB collision with room bounds
  const halfW = roomWidth / 2 - player.width;
  const halfD = roomDepth / 2 - player.width;
  if (newPos.x < -halfW) newPos.x = -halfW;
  if (newPos.x > halfW) newPos.x = halfW;
  if (newPos.z < -halfD) newPos.z = -halfD;
  if (newPos.z > halfD) newPos.z = halfD;
  // Floor and ceiling
  if (newPos.y < player.height) {
    newPos.y = player.height;
    player.velocity.y = 0;
    player.onGround = true;
  } else if (newPos.y > roomHeight - 0.5) {
    newPos.y = roomHeight - 0.5;
    player.velocity.y = 0;
  } else {
    player.onGround = false;
  }
  return newPos;
}

function animate() {
  requestAnimationFrame(animate);

  // Movement direction
  player.direction.set(0, 0, 0);
  if (keys['KeyW']) player.direction.z -= 1;
  if (keys['KeyS']) player.direction.z += 1;
  if (keys['KeyA']) player.direction.x -= 1;
  if (keys['KeyD']) player.direction.x += 1;
  player.direction.normalize();

  // Move in camera's local space (Y is up)
  let move = new THREE.Vector3();
  if (player.direction.lengthSq() > 0) {
    // Forward/back/strafe relative to camera yaw
    const angle = camera.rotation.y;
    move.x = player.direction.x * Math.cos(angle) - player.direction.z * Math.sin(angle);
    move.z = player.direction.z * Math.cos(angle) + player.direction.x * Math.sin(angle);
    move.normalize().multiplyScalar(player.speed);
  }

  // Jump
  if (keys['Space'] && player.onGround) {
    player.velocity.y = player.jumpSpeed;
    player.onGround = false;
  }

  // Gravity
  player.velocity.y -= player.gravity;

  // Apply movement
  let newPos = camera.position.clone();
  newPos.add(move);
  newPos.y += player.velocity.y;
  newPos = checkCollision(newPos);
  camera.position.copy(newPos);

  // Look controls (mouse)
  // Simple mouse look (yaw only)
  // Pointer lock for FPS controls
  if (document.pointerLockElement === renderer.domElement) {
    document.addEventListener('mousemove', onMouseMove, false);
  } else {
    document.removeEventListener('mousemove', onMouseMove, false);
  }

  renderer.render(scene, camera);
}

// Pointer lock and mouse look
let yaw = 0;
function onMouseMove(event) {
  const movementX = event.movementX || 0;
  yaw -= movementX * 0.002;
  camera.rotation.y = yaw;
}
renderer.domElement.addEventListener('click', () => {
  renderer.domElement.requestPointerLock();
});

animate();
