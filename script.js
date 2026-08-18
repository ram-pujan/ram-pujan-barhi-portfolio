/* ============================================================
   3D Glowing Polygonal Neural Constellation Background (Three.js)
   ============================================================ */
(function(){
  const canvas = document.getElementById('mesh-canvas');
  if(!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 60;

  const group = new THREE.Group();
  scene.add(group);

  // Particle Nodes Setup
  const NODE_COUNT = 95;
  const nodes = [];
  const nodeGeo = new THREE.SphereGeometry(0.38, 8, 8);
  const nodeMatCyan = new THREE.MeshBasicMaterial({color: 0x4fd1ff, transparent: true, opacity: 0.9});
  const nodeMatViolet = new THREE.MeshBasicMaterial({color: 0xb892ff, transparent: true, opacity: 0.9});

  for(let i = 0; i < NODE_COUNT; i++){
    const mat = Math.random() > 0.5 ? nodeMatCyan : nodeMatViolet;
    const mesh = new THREE.Mesh(nodeGeo, mat);
    const radius = 60;
    mesh.position.set(
      (Math.random() - 0.5) * radius * 2.4,
      (Math.random() - 0.5) * radius * 1.5,
      (Math.random() - 0.5) * radius * 1.2
    );
    mesh.userData.velocity = new THREE.Vector3(
      (Math.random() - 0.5) * 0.025,
      (Math.random() - 0.5) * 0.025,
      (Math.random() - 0.5) * 0.025
    );
    group.add(mesh);
    nodes.push(mesh);
  }

  // Connecting Lines (Constellation Mesh)
  const lineMat = new THREE.LineBasicMaterial({color: 0x8b5cf6, transparent: true, opacity: 0.22});
  let lineSegments = new THREE.LineSegments(new THREE.BufferGeometry(), lineMat);
  group.add(lineSegments);

  const MAX_DIST = 22;
  function rebuildLines(){
    const positions = [];
    for(let i = 0; i < nodes.length; i++){
      for(let j = i + 1; j < nodes.length; j++){
        const d = nodes[i].position.distanceTo(nodes[j].position);
        if(d < MAX_DIST){
          positions.push(nodes[i].position.x, nodes[i].position.y, nodes[i].position.z);
          positions.push(nodes[j].position.x, nodes[j].position.y, nodes[j].position.z);
        }
      }
    }
    lineSegments.geometry.dispose();
    lineSegments.geometry = new THREE.BufferGeometry();
    lineSegments.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  }
  rebuildLines();

  // Mouse Parallax & Attraction
  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5);
    mouseY = (e.clientY / window.innerHeight - 0.5);
  });

  let frame = 0;
  function animate(){
    frame++;
    group.rotation.y += 0.0008;
    group.rotation.x += 0.0003;

    // Smooth camera mouse reaction
    camera.position.x += (mouseX * 12 - camera.position.x) * 0.03;
    camera.position.y += (-mouseY * 10 - camera.position.y) * 0.03;
    camera.lookAt(scene.position);

    nodes.forEach(n => {
      n.position.add(n.userData.velocity);
      if(Math.abs(n.position.x) > 65) n.userData.velocity.x *= -1;
      if(Math.abs(n.position.y) > 42) n.userData.velocity.y *= -1;
      if(Math.abs(n.position.z) > 65) n.userData.velocity.z *= -1;
    });

    if(frame % 5 === 0) rebuildLines();

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

/* ============================================================
   Project Category Filter Logic
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  /* Dynamic Letter Wrap & 3D Rotation on Hover for Hero Title */
  const heroTitle = document.querySelector('.hero-title');
  if(heroTitle){
    const text = heroTitle.textContent.trim();
    heroTitle.innerHTML = text.split('').map(char => {
      if(char === ' ') return '<span class="char-space">&nbsp;</span>';
      return `<span class="char">${char}</span>`;
    }).join('');

    heroTitle.querySelectorAll('.char').forEach(charEl => {
      charEl.addEventListener('mouseenter', () => {
        charEl.classList.remove('spinning');
        void charEl.offsetWidth; // Force reflow to restart animation on fast re-hovers
        charEl.classList.add('spinning');
      });

      charEl.addEventListener('animationend', () => {
        charEl.classList.remove('spinning');
      });
    });
  }

  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if(filterValue === 'all' || category === filterValue){
          card.classList.remove('hidden');
          setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'translateY(0)'; }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => { card.classList.add('hidden'); }, 300);
        }
      });
    });
  });
});

/* ============================================================
   Scroll Reveal Animations
   ============================================================ */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('in-view');
      io.unobserve(entry.target);
    }
  });
}, {threshold: 0.12});
revealEls.forEach(el => io.observe(el));

/* ============================================================
   Skill Bar Fill Animation
   ============================================================ */
const skillFills = document.querySelectorAll('.skill-bar-fill');
const skillIo = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.style.width = entry.target.dataset.w + '%';
      skillIo.unobserve(entry.target);
    }
  });
}, {threshold: 0.3});
skillFills.forEach(el => skillIo.observe(el));

/* ============================================================
   Navbar & Back to Top Scroll Actions
   ============================================================ */
const navbar = document.getElementById('navbar');
const backToTopBtn = document.getElementById('back-to-top');
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // Nav styling toggle
  if(navbar){
    if(scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }

  // Back to Top button toggle
  if(backToTopBtn){
    if(scrollY > 400) backToTopBtn.classList.add('visible');
    else backToTopBtn.classList.remove('visible');
  }

  // Highlight active link based on scroll position
  let currentSection = '';
  sections.forEach(sec => {
    const secTop = sec.offsetTop - 120;
    const secHeight = sec.offsetHeight;
    if(scrollY >= secTop && scrollY < secTop + secHeight){
      currentSection = sec.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if(link.getAttribute('href') === `#${currentSection}`){
      link.classList.add('active');
    }
  });
});

if(backToTopBtn){
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  });
}
