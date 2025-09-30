import * as THREE from 'three';

export class Player {
  constructor(game) {
    this.game = game;
    this.camera = game.camera;
    this.scene = game.scene;

    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.onGround = false;
    this.speed = 0.15;
    this.jumpSpeed = 0.32;
    this.gravity = 0.012;
    this.width = 0.5;
    this.height = 1.7;

    this.keys = {};
    window.addEventListener('keydown', (e) => { this.keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 5; // Don't detect things too far away

    this.camera.position.set(0, this.height, 0);

    this.initReticle();
    this.initPointerLock();
  }

  initReticle() {
    this.reticle = document.createElement('div');
    this.reticle.style.position = 'absolute';
    this.reticle.style.width = '4px';
    this.reticle.style.height = '4px';
    this.reticle.style.background = '#fff';
    this.reticle.style.border = '1px solid #000';
    this.reticle.style.borderRadius = '50%';
    this.reticle.style.left = '50%';
    this.reticle.style.top = '50%';
    this.reticle.style.transform = 'translate(-50%, -50%)';
    this.reticle.style.display = 'none';
    document.body.appendChild(this.reticle);
  }

  initPointerLock() {
    this.game.renderer.domElement.addEventListener('click', () => {
      this.game.renderer.domElement.requestPointerLock();

      if (this.reticle.style.display === 'block') {
        this.raycaster.setFromCamera({ x: 0, y: 0 }, this.camera);
        const intersects = this.raycaster.intersectObjects(this.game.doors.map(d => d.mesh));
        if (intersects.length > 0) {
          const doorMesh = intersects[0].object;
          const door = this.game.doors.find(d => d.mesh === doorMesh);
          if (door) {
            this.game.onDoorClicked(door);
          }
        }
      }
    });

    let yaw = 0;
    const onMouseMove = (event) => {
      if (document.pointerLockElement === this.game.renderer.domElement) {
        const movementX = event.movementX || 0;
        yaw -= movementX * 0.002;
        this.camera.rotation.y = yaw;
      }
    };
    document.addEventListener('mousemove', onMouseMove);
  }

  checkCollision(newPos) {
    const room = this.game.currentRoom;
    if (!room) return newPos;

    const roomPos = room.meshGroup.position;
    const halfW = room.width / 2 - this.width;
    const halfD = room.depth / 2 - this.width;

    if (newPos.x < roomPos.x - halfW) newPos.x = roomPos.x - halfW;
    if (newPos.x > roomPos.x + halfW) newPos.x = roomPos.x + halfW;
    if (newPos.z < roomPos.z - halfD) newPos.z = roomPos.z - halfD;
    if (newPos.z > roomPos.z + halfD) newPos.z = roomPos.z + halfD;

    // Floor and ceiling
    if (newPos.y < roomPos.y + this.height) {
      newPos.y = roomPos.y + this.height;
      this.velocity.y = 0;
      this.onGround = true;
    } else if (newPos.y > roomPos.y + room.height - 0.5) {
      newPos.y = roomPos.y + room.height - 0.5;
      this.velocity.y = 0;
    } else {
      this.onGround = false;
    }
    return newPos;
  }

  handleInteractions() {
    this.raycaster.setFromCamera({ x: 0, y: 0 }, this.camera);
    const intersects = this.raycaster.intersectObjects(this.game.doors.map(d => d.mesh));

    if (intersects.length > 0) {
      const doorMesh = intersects[0].object;
      const door = this.game.doors.find(d => d.mesh === doorMesh);
      if (door && !door.isLocked) {
        this.reticle.style.display = 'block';
      } else {
        this.reticle.style.display = 'none';
      }
    } else {
      this.reticle.style.display = 'none';
    }
  }


  update() {
    this.handleInteractions();

    // Movement direction
    this.direction.set(0, 0, 0);
    if (this.keys['KeyW']) this.direction.z -= 1;
    if (this.keys['KeyS']) this.direction.z += 1;
    if (this.keys['KeyA']) this.direction.x -= 1;
    if (this.keys['KeyD']) this.direction.x += 1;
    this.direction.normalize();

    // Move in camera's local space
    let move = new THREE.Vector3();
    if (this.direction.lengthSq() > 0) {
      const angle = this.camera.rotation.y;
      move.x = this.direction.x * Math.cos(angle) - this.direction.z * Math.sin(angle);
      move.z = this.direction.z * Math.cos(angle) + this.direction.x * Math.sin(angle);
      move.normalize().multiplyScalar(this.speed);
    }

    // Jump
    if (this.keys['Space'] && this.onGround) {
      this.velocity.y = this.jumpSpeed;
      this.onGround = false;
    }

    // Gravity
    this.velocity.y -= this.gravity;

    // Apply movement
    let newPos = this.camera.position.clone();
    newPos.add(move);
    newPos.y += this.velocity.y;

    newPos = this.checkCollision(newPos);

    this.camera.position.copy(newPos);
  }
}
