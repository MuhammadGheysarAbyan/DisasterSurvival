import * as THREE from 'three';

export class SceneManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.setupRenderer();
    this.setupScene();
    this.setupCamera();
    this.setupLights();
    this.shakeOffset = new THREE.Vector3();
  }

  setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  setupScene() {
    this.scene = new THREE.Scene();

    // Gradient sky using a large sphere
    const skyGeo = new THREE.SphereGeometry(200, 24, 24);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: {
        topColor: { value: new THREE.Color(0x4A90D9) },
        bottomColor: { value: new THREE.Color(0xC8E6FF) },
        offset: { value: 10 },
        exponent: { value: 0.5 }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + offset).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
      `,
      side: THREE.BackSide
    });
    this.sky = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.sky);

    this.scene.fog = new THREE.FogExp2(0xB8D4E8, 0.008);
  }

  setupCamera() {
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 500);
    this.camera.position.set(0, 20, 25);
  }

  setupLights() {
    // Hemisphere light for natural coloring
    const hemiLight = new THREE.HemisphereLight(0x87CEEB, 0x3a5f0b, 0.5);
    this.scene.add(hemiLight);

    // Ambient with warm tone
    const ambient = new THREE.AmbientLight(0xfff5e6, 0.4);
    this.scene.add(ambient);

    // Main sun
    this.sun = new THREE.DirectionalLight(0xFFF8E1, 1.0);
    this.sun.position.set(40, 60, 30);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.camera.near = 0.1;
    this.sun.shadow.camera.far = 200;
    this.sun.shadow.camera.left = -60;
    this.sun.shadow.camera.right = 60;
    this.sun.shadow.camera.top = 60;
    this.sun.shadow.camera.bottom = -60;
    this.sun.shadow.bias = -0.001;
    this.scene.add(this.sun);

    // Fill light from opposite side
    const fillLight = new THREE.DirectionalLight(0xB3E5FC, 0.3);
    fillLight.position.set(-30, 20, -20);
    this.scene.add(fillLight);
  }

  applyScreenShake(intensity) {
    this.shakeOffset.set(
      (Math.random() - 0.5) * intensity,
      (Math.random() - 0.5) * intensity * 0.5,
      (Math.random() - 0.5) * intensity * 0.3
    );
  }

  update(dt) {
    this.shakeOffset.multiplyScalar(0.9);
  }

  render() {
    const temp = this.camera.position.clone();
    this.camera.position.add(this.shakeOffset);
    this.renderer.render(this.scene, this.camera);
    this.camera.position.copy(temp);
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}