import * as THREE from 'three';
import { Room } from './Room.js';
import { Door } from './Door.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';


const roomData = {
  id: 'start',
  color: 0xcccccc,
  children: [
    {
      id: 'A',
      color: 0xff0000,
      children: [
        {
          id: 'A1',
          color: 0xffa500,
          children: [
            { id: 'A1a', color: 0xffff00, children: [] },
            { id: 'A1b', color: 0x00ff00, children: [] }
          ]
        },
        {
          id: 'A2',
          color: 0x00ffff,
          children: [
            { id: 'A2a', color: 0x0000ff, children: [] },
            { id: 'A2b', color: 0x800080, children: [] }
          ]
        }
      ]
    },
    {
      id: 'B',
      color: 0xff00ff,
      children: [
        {
          id: 'B1',
          color: 0x008000,
          children: [
            { id: 'B1a', color: 0x800000, children: [] },
            { id: 'B1b', color: 0x808000, children: [] }
          ]
        },
        {
          id: 'B2',
          color: 0x000080,
          children: [
            { id: 'B2a', color: 0x808080, children: [] },
            { id: 'B2b', color: 0x000000, children: [] }
          ]
        }
      ]
    }
  ]
};

export class Game {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(this.renderer.domElement);

    this.rooms = {};
    this.doors = [];
    this.currentRoom = null;
    this.player = null;
    this.font = null;
    this.endingCounter = 1;

    this.setupInitialScene();
    this.loadFontAndCreateRooms();
    this.animate();
  }

  setupInitialScene() {
    this.scene.background = new THREE.Color(0x111111);
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);
  }

  loadFontAndCreateRooms() {
    const loader = new FontLoader();
    loader.load('https://unpkg.com/three@0.157.0/examples/fonts/helvetiker_regular.typeface.json', (font) => {
      this.font = font;
      this.createRooms(roomData, null, new THREE.Vector3(0, 0, 0));
      this.setInitialPlayerPosition();
    });
  }

  setInitialPlayerPosition() {
    if (this.currentRoom && this.player) {
      const newPlayerPos = this.currentRoom.meshGroup.position.clone();
      newPlayerPos.y = this.player.height;
      newPlayerPos.z -= (this.currentRoom.depth / 2) - 2;
      this.player.camera.position.copy(newPlayerPos);
    }
  }

  createEndingSign(room, endingNumber) {
    if (!this.font) return;

    const endings = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
    const text = `Welcome to the ${endings[endingNumber - 1]} ending!`;

    const textGeometry = new TextGeometry(text, {
      font: this.font,
      size: 0.5,
      height: 0.1,
    });
    const textMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const textMesh = new THREE.Mesh(textGeometry, textMaterial);

    textGeometry.computeBoundingBox();
    const textWidth = textGeometry.boundingBox.max.x - textGeometry.boundingBox.min.x;

    // Position on the back wall
    textMesh.position.set(
      room.meshGroup.position.x - textWidth / 2,
      room.meshGroup.position.y + room.height / 2,
      room.meshGroup.position.z - (room.depth / 2) + 0.51
    );

    this.scene.add(textMesh);
  }


  createRooms(data, parent, position) {
    const room = new Room(this.scene, 20, 8, 20, data.color);
    room.meshGroup.position.copy(position);
    this.rooms[data.id] = room;
    room.id = data.id;

    if (!parent) {
      this.currentRoom = room;
    }

    if (data.children.length > 0) {
      const doorPosition1 = new THREE.Vector3(position.x - 3, 1.5, position.z + 9.75);
      const doorPosition2 = new THREE.Vector3(position.x + 3, 1.5, position.z + 9.75);

      const door1 = new Door(this.scene, room, doorPosition1, 0);
      const door2 = new Door(this.scene, room, doorPosition2, 0);

      door1.leadsTo = data.children[0].id;
      door2.leadsTo = data.children[1].id;

      this.doors.push(door1, door2);
      room.doors = [door1, door2];

      const nextPosition1 = new THREE.Vector3(position.x, 0, position.z + 40);
      const nextPosition2 = new THREE.Vector3(position.x + 40, 0, position.z);

      this.createRooms(data.children[0], room, nextPosition1);
      this.createRooms(data.children[1], room, nextPosition2);
    } else {
      // This is an ending room
      this.createEndingSign(room, this.endingCounter);
      this.endingCounter++;
    }
  }

  onDoorClicked(clickedDoor) {
    if (clickedDoor.isLocked || clickedDoor.isOpen) return;

    const roomDoors = this.currentRoom.doors;
    if (roomDoors) {
      for (const door of roomDoors) {
        if (door !== clickedDoor) {
          door.lock();
        }
      }
    }

    clickedDoor.open();

    const nextRoomId = clickedDoor.leadsTo;
    const nextRoom = this.rooms[nextRoomId];

    if (nextRoom && this.player) {
      setTimeout(() => {
        const newPlayerPos = nextRoom.meshGroup.position.clone();
        newPlayerPos.y = this.player.height;
        newPlayerPos.z -= (nextRoom.depth / 2) - 2;

        this.player.camera.position.copy(newPlayerPos);
        this.currentRoom = nextRoom;

        setTimeout(() => {
          clickedDoor.close();
          clickedDoor.lock();
        }, 500);

      }, 300);
    }
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));
    if (this.player) {
      this.player.update();
    }
    this.renderer.render(this.scene, this.camera);
  }
}
