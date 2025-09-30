import * as THREE from 'three';

export class Door {
  constructor(scene, room, position, rotation) {
    this.scene = scene;
    this.room = room;
    this.isOpen = false;
    this.isLocked = false;

    // Create the door geometry
    const doorGeometry = new THREE.BoxGeometry(1.5, 3, 0.2);
    const doorMaterial = new THREE.MeshPhongMaterial({ color: 0x8B4513 });
    this.mesh = new THREE.Mesh(doorGeometry, doorMaterial);

    this.mesh.position.copy(position);
    this.mesh.rotation.y = rotation;

    this.scene.add(this.mesh);
  }

  open() {
    if (!this.isLocked) {
      this.isOpen = true;
      // Animate the door opening
      // For now, we'll just move it
      this.mesh.position.y += 5;
    }
  }

  close() {
    this.isOpen = false;
    this.mesh.position.y -= 5;
  }

  lock() {
    this.isLocked = true;
  }
}
