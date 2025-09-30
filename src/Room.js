import * as THREE from 'three';

export class Room {
  constructor(scene, width, height, depth, color) {
    this.scene = scene;
    this.width = width;
    this.height = height;
    this.depth = depth;
    this.color = color;
    this.meshGroup = new THREE.Group();

    this.createGeometry();
  }

  createGeometry() {
    const wallMaterial = new THREE.MeshPhongMaterial({ color: this.color });

    // Floor
    const floorGeometry = new THREE.BoxGeometry(this.width, 0.5, this.depth);
    const floor = new THREE.Mesh(floorGeometry, wallMaterial);
    floor.position.y = -0.25;
    this.meshGroup.add(floor);

    // Ceiling
    const ceilingGeometry = new THREE.BoxGeometry(this.width, 0.5, this.depth);
    const ceiling = new THREE.Mesh(ceilingGeometry, wallMaterial);
    ceiling.position.y = this.height - 0.25;
    this.meshGroup.add(ceiling);

    // Walls
    // Back wall
    const backWallGeometry = new THREE.BoxGeometry(this.width, this.height, 0.5);
    const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
    backWall.position.z = -this.depth / 2 + 0.25;
    backWall.position.y = this.height / 2 - 0.25;
    this.meshGroup.add(backWall);

    // Front wall
    const frontWall = new THREE.Mesh(backWallGeometry, wallMaterial);
    frontWall.position.z = this.depth / 2 - 0.25;
    frontWall.position.y = this.height / 2 - 0.25;
    this.meshGroup.add(frontWall);

    // Left wall
    const sideWallGeometry = new THREE.BoxGeometry(0.5, this.height, this.depth);
    const leftWall = new THREE.Mesh(sideWallGeometry, wallMaterial);
    leftWall.position.x = -this.width / 2 + 0.25;
    leftWall.position.y = this.height / 2 - 0.25;
    this.meshGroup.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(sideWallGeometry, wallMaterial);
    rightWall.position.x = this.width / 2 - 0.25;
    rightWall.position.y = this.height / 2 - 0.25;
    this.meshGroup.add(rightWall);

    this.scene.add(this.meshGroup);
  }
}
