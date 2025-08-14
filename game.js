let scene, camera, renderer, clock;
let player1, player2, bullets = [], scores = {p1: 0, p2: 0};

init();
animate();

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1e1e1e);

  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 10, 10);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  clock = new THREE.Clock();

  const light = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5);
  scene.add(light);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0x333333 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  player1 = createPlayer(-3, 0xff0000);
  player2 = createPlayer(3, 0x0000ff);

  document.addEventListener('keydown', onKeyDown);
}

function createPlayer(x, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color })
  );
  mesh.position.set(x, 0.5, 0);
  scene.add(mesh);
  return mesh;
}

function onKeyDown(e) {
  const step = 0.4; // Hareket adımı
  switch (e.key) {
    // Oyuncu 1
    case 'a': player1.position.x -= step; break; // Sol
    case 'd': player1.position.x += step; break; // Sağ
    case 'w': player1.position.z -= step; break; // Öne
    case 's': player1.position.z += step; break; // Arkaya

    // Oyuncu 2
    case 'ArrowLeft': player2.position.x -= step; break; // Sol
    case 'ArrowRight': player2.position.x += step; break; // Sağ
    case 'ArrowUp': player2.position.z -= step; break; // Öne
    case 'ArrowDown': player2.position.z += step; break; // Arkaya

    // Oyuncu 1 ateş
    case 'f': fireBullet(player1, 'p1'); break;

    // Oyuncu 2 ateş
    case 'Enter': fireBullet(player2, 'p2'); break;
  }
}

function fireBullet(player, who) {
  const bullet = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 8, 8),
    new THREE.MeshBasicMaterial({ color: player.material.color })
  );
  bullet.position.copy(player.position);
  bullet.userData = {
    direction: who === 'p1' ? 1 : -1,
    owner: who
  };
  scene.add(bullet);
  bullets.push(bullet);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  updateBullets(delta);
  renderer.render(scene, camera);
}

function updateBullets(delta) {
  bullets = bullets.filter(bullet => {
    bullet.position.z += bullet.userData.direction * delta * 8;

    const target = bullet.userData.owner === 'p1' ? player2 : player1;
    const dist = bullet.position.distanceTo(target.position);

    if (dist < 0.8) {
      scores[bullet.userData.owner]++;
      document.getElementById("scoreboard").innerText = `🟥 ${scores.p1} - ${scores.p2} 🟦`;
      scene.remove(bullet);
      return false;
    }

    if (Math.abs(bullet.position.z) > 10) {
      scene.remove(bullet);
      return false;
    }

    return true;
  });
}
