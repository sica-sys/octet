// 🧊 Octet en 3D : le modèle de Blender, animé par three.js (respire, cligne, tourne la tête vers toi, saute au clic)
{
  const cv = document.getElementById('scene');
  const rendu = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
  rendu.outputEncoding = THREE.sRGBEncoding;
  rendu.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#140c26');
  scene.fog = new THREE.Fog('#140c26', 8, 18);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 1.8, 6.2);
  // tourner autour d'Octet : glisser = tourner, molette = zoomer (sans passer sous le sol)
  const vue = new THREE.OrbitControls(camera, cv);
  vue.target.set(0, 0.95, 0);
  vue.enableDamping = true;
  vue.enablePan = false;
  vue.minDistance = 2.5;
  vue.maxDistance = 12;
  vue.maxPolarAngle = Math.PI * 0.49;
  vue.update();

  // les lumières : une douce de face, une cyan derrière (le halo), une orange basse
  scene.add(new THREE.HemisphereLight('#c9c2ff', '#140c26', 0.7));
  const face = new THREE.DirectionalLight('#ffffff', 1.4);
  face.position.set(2.5, 4, 4);
  face.castShadow = true;
  face.shadow.mapSize.set(1024, 1024);
  scene.add(face);
  const cyan = new THREE.PointLight('#5ffbee', 2.2, 8);
  cyan.position.set(-2.2, 2.4, -1.5);
  scene.add(cyan);
  const orange = new THREE.PointLight('#f2703f', 1.1, 6);
  orange.position.set(2.4, 0.4, 1.5);
  scene.add(orange);

  // le sol : une grille cyan comme un écran des années 80
  const grille = new THREE.GridHelper(30, 40, '#5ffbee', '#3a2a5c');
  grille.material.transparent = true;
  grille.material.opacity = 0.45;
  scene.add(grille);
  const sol = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.ShadowMaterial({ opacity: 0.45 }));
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = 0.002;
  sol.receiveShadow = true;
  scene.add(sol);

  // le modèle : le texte base64 redevient le fichier .glb
  const octets = Uint8Array.from(atob(window.OCTET_GLB), (c) => c.charCodeAt(0)).buffer;
  let octet = null,
    yeux = [],
    antenne = null,
    base = 1;
  new THREE.GLTFLoader().parse(octets, '', (g) => {
    octet = g.scene;
    scene.add(octet);
    octet.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
    yeux = []; // (le visage est maintenant une image sur l'écran)
    antenne = octet.getObjectByName('antenne');
    // poser Octet sur le sol : on mesure où sont ses pieds et on le descend d'autant
    const corps = octet.getObjectByName('corps'),
      boite = new THREE.Box3().setFromObject(octet);
    base = corps.position.y - boite.min.y;
  });

  // le clic
  // un clic sans glisser = il saute (un glisser fait tourner la vue)
  let saut = -1,
    depart = null;
  cv.addEventListener('pointerdown', (e) => {
    depart = [e.clientX, e.clientY];
  });
  cv.addEventListener('pointerup', (e) => {
    if (depart && Math.hypot(e.clientX - depart[0], e.clientY - depart[1]) < 5 && saut < 0) saut = 0;
    depart = null;
  });

  function taille() {
    const w = cv.clientWidth,
      h = cv.clientHeight;
    rendu.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', taille);
  taille();

  const horloge = new THREE.Clock();
  let prochainClin = 2;
  function boucle() {
    const dt = Math.min(horloge.getDelta(), 0.05),
      t = horloge.elapsedTime;
    if (octet) {
      const corps = octet.getObjectByName('corps');
      // il respire, et il saute au clic (une parabole d'une demi-seconde)
      let y = Math.sin(t * 2) * 0.04;
      if (saut >= 0) {
        saut += dt;
        const k = saut / 0.55;
        y += Math.max(0, 4 * k * (1 - k)) * 0.9;
        if (k >= 1) saut = -1;
      }
      corps.position.y = base + y;
      // il tourne doucement la tête vers toi, où que tu sois
      const vers = Math.atan2(camera.position.x, camera.position.z);
      corps.rotation.y += (Math.max(-0.7, Math.min(0.7, vers)) - corps.rotation.y) * 0.04;
      // il cligne des yeux de temps en temps
      prochainClin -= dt;
      const clin = prochainClin < 0 && prochainClin > -0.14;
      yeux.forEach((o) => {
        if (o) o.scale.z = clin ? 0.12 : 1.25;
      });
      if (prochainClin < -0.14) prochainClin = 1.5 + Math.random() * 3;
      // l'antenne se balance
      if (antenne) antenne.rotation.z = Math.sin(t * 3) * 0.12 + (saut >= 0 ? Math.sin(saut * 30) * 0.2 : 0);
    }
    cyan.intensity = 2 + Math.sin(t * 1.5) * 0.4;
    vue.update();
    rendu.render(scene, camera);
    requestAnimationFrame(boucle);
  }
  boucle();
}
