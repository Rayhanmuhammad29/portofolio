const menu=document.querySelector('#menu'),links=document.querySelector('#links');
menu.addEventListener('click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.innerHTML=open?'<i class="fa-solid fa-xmark"></i>':'<i class="fa-solid fa-bars"></i>'});
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.innerHTML='<i class="fa-solid fa-bars"></i>'}));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal,.skill').forEach(el=>observer.observe(el));
const navItems=[...links.querySelectorAll('a[href^="#"]')],sections=document.querySelectorAll('main section[id]');
const sectionObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)navItems.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-35% 0px -55% 0px'});
sections.forEach(s=>sectionObserver.observe(s));
document.querySelectorAll('.filters button').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.filters button').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.project').forEach(card=>card.classList.toggle('hide',btn.dataset.filter!=='all'&&card.dataset.type!==btn.dataset.filter));
  const track=document.getElementById('projectContainer');
  if(track) track.scrollTo({left:0,behavior:'smooth'});
  window.dispatchEvent(new Event('portfolio:filter'));
}));
document.querySelector('#year').textContent=new Date().getFullYear();
const EMAIL_TUJUAN='emailkamu@example.com',form=document.querySelector('#contactForm'),toast=document.querySelector('#toast');
function notify(t){toast.textContent=t;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3500)}
if(form){
form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.reportValidity()) return;
    const d=new FormData(form);
    const subject=encodeURIComponent('Pesan portofolio dari '+d.get('name'));
    const body=encodeURIComponent('Nama: '+d.get('name')+'\\nEmail: '+d.get('email')+'\\n\\n'+d.get('message'));
    location.href=`mailto:${EMAIL_TUJUAN}?subject=${subject}&body=${body}`;
});
}
const role=document.querySelector('#role'),roles=['Web Developer','IT Student','Tech Enthusiast'];let n=0;setInterval(()=>{n=(n+1)%roles.length;role.textContent=roles[n]},2800);


/* =================================================
   MR PORTFOLIO - ADVANCED INTERACTIVE ID CARD
   - Hover edge to flip
   - Drag center to move
   - Elastic lanyard
   - Realistic pendulum physics
================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const rig = document.getElementById("lanyardRig");
    const card = document.getElementById("hangingCard");
    const inner = document.getElementById("idCardInner");

    const strap = rig?.querySelector(".lanyard-strap");
    const hook = rig?.querySelector(".lanyard-hook");

    if (!rig || !card || !inner || !strap || !hook) return;

    // BASE POSITION
    const BASE_STRAP = 370;
    const BASE_HOOK = 356;
    const BASE_CARD = 375;

    // LIMIT TARIKAN TALI
    const MAX_EXTENSION = 125;

    // BATAS AYUNAN
    const MAX_ANGLE = 45;

    // FISIKA
    const ROTATION_STIFFNESS = 0.035;
    const ROTATION_DAMPING = 0.965;

    const STRETCH_STIFFNESS = 0.018;
    const STRETCH_DAMPING = 0.88;

    let angle = 0;
    let angularVelocity = 0;
    // PHYSICAL FLIP
    let flipAngle = 0;
    let flipVelocity = 0;
    let targetFlipAngle = 0;

const FLIP_STIFFNESS = 0.12;
const FLIP_DAMPING = 0.78;

    let extension = 0;
    let extensionVelocity = 0;

    let dragging = false;
    let flipped = false;

    let startX = 0;
    let startY = 0;

    let startAngle = 0;
    let startExtension = 0;

    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;

    let activeEdge = null;
    let frame = null;

    // BATAS NILAI
    const clamp = (value, min, max) =>
        Math.max(min, Math.min(max, value));

    // UPDATE PANJANG TALI
    function renderExtension() {

        const extra = Math.round(extension);

        strap.style.height =
            `${BASE_STRAP + extra}px`;

        hook.style.top =
            `${BASE_HOOK + extra}px`;

        card.style.top =
            `${BASE_CARD + extra}px`;
    }

    // UPDATE SUDUT AYUNAN
    function renderAngle() {
        rig.style.transform = `rotate(${angle}deg)`;
    }

    // RENDER ROTASI FISIK
function renderFlip() {

    inner.style.transform =
        `rotateY(${flipAngle}deg)`;

    // Pencahayaan berubah mengikuti sudut
    const shade =
        Math.abs(Math.sin(flipAngle * Math.PI / 180)) * 0.35;

    inner.style.setProperty(
        "--flip-shade",
        shade
    );

    // Bayangan lebih kuat saat kartu menyamping
    const shadow =
        Math.abs(Math.sin(flipAngle * Math.PI / 180));

    card.style.filter = `
        drop-shadow(
            ${shadow * 8}px
            12px
            ${18 + shadow * 12}px
            rgba(0,0,0,.35)
        )
    `;
}

// TARGET PUTARAN
function flipCard(side) {

    if (side === activeEdge) return;

    activeEdge = side;

    if (side === "right") {
        targetFlipAngle = 180;
        flipped = true;
    }

    if (side === "left") {
        targetFlipAngle = 0;
        flipped = false;
    }

    card.classList.toggle("flipped", flipped);

    // Jalankan simulasi fisik
    startPhysics();
}

    // DETEKSI POSISI KURSOR
    function detectEdge(e) {

        if (dragging || e.pointerType !== "mouse") return;

        const rect = card.getBoundingClientRect();

        const relativeX =
            (e.clientX - rect.left) / rect.width;

        // AREA 20% KIRI = KEMBALI KE DEPAN
        if (relativeX < 0.20) {

            card.classList.add("edge-left");
            card.classList.remove("edge-right");

            flipCard("left");

        }

        // AREA 20% KANAN = BALIK KE BELAKANG
        else if (relativeX > 0.80) {

            card.classList.add("edge-right");
            card.classList.remove("edge-left");

            flipCard("right");

        }

        // AREA TENGAH
        else {

            card.classList.remove(
                "edge-left",
                "edge-right"
            );

            activeEdge = null;
        }
    }

    // ANIMASI FISIKA
    function physicsLoop() {

        if (dragging) {
            frame = null;
            return;
        }

        // AYUNAN HORIZONTAL
        const rotationAcceleration =
            -angle * ROTATION_STIFFNESS;

        angularVelocity += rotationAcceleration;
        angularVelocity *= ROTATION_DAMPING;

        angle += angularVelocity;

        angle = clamp(angle, -MAX_ANGLE, MAX_ANGLE);

        // ELASTISITAS TALI
        const stretchAcceleration =
            -extension * STRETCH_STIFFNESS;

        extensionVelocity += stretchAcceleration;

        extensionVelocity *= STRETCH_DAMPING;

        extension += extensionVelocity;

        extension = clamp(
            extension,
            0,
            MAX_EXTENSION
        );

        // FISIKA FLIP KARTU
        const flipAcceleration =
            (targetFlipAngle - flipAngle) * FLIP_STIFFNESS;

        flipVelocity += flipAcceleration;
        flipVelocity *= FLIP_DAMPING;

        flipAngle += flipVelocity;

        renderFlip();

        // HENTIKAN KETIKA STABIL
            if (
        Math.abs(angle) < 0.025 &&
        Math.abs(angularVelocity) < 0.025 &&
        extension < 0.05 &&
        Math.abs(extensionVelocity) < 0.025 &&
        Math.abs(targetFlipAngle - flipAngle) < 0.1 &&
        Math.abs(flipVelocity) < 0.1
        ) {

            angle = 0;
            angularVelocity = 0;

            extension = 0;
            extensionVelocity = 0;

            renderAngle();
            renderExtension();

            frame = null;
            return;
        }

        renderAngle();
        renderExtension();
        renderFlip();

        frame = requestAnimationFrame(physicsLoop);
    }

    function startPhysics() {

        if (frame !== null) return;

        frame = requestAnimationFrame(physicsLoop);
    }

    function stopPhysics() {

        if (frame !== null) {
            cancelAnimationFrame(frame);
            frame = null;
        }
    }

    // MULAI DRAG DARI AREA TENGAH
    card.addEventListener("pointerdown", (e) => {

        if (e.pointerType === "mouse" && e.button !== 0) {
            return;
        }

        const rect = card.getBoundingClientRect();

        const x =
            (e.clientX - rect.left) / rect.width;

        // Hanya area tengah yang bisa ditarik
        if (x < 0.20 || x > 0.80) {
            return;
        }

        dragging = true;

        stopPhysics();

        startX = e.clientX;
        startY = e.clientY;

        startAngle = angle;
        startExtension = extension;

        lastX = e.clientX;
        lastY = e.clientY;
        lastTime = e.timeStamp;

        angularVelocity = 0;
        extensionVelocity = 0;

        card.classList.add("is-dragging");

        card.classList.remove(
            "edge-left",
            "edge-right"
        );

        card.setPointerCapture(e.pointerId);

    });

    // GERAKAN KURSOR
    card.addEventListener("pointermove", (e) => {

        if (!dragging) {

            detectEdge(e);

            // Ayunan ringan saat kursor bergerak di atas kartu ID.
            if (e.pointerType === "mouse") {
                const rect = card.getBoundingClientRect();
                const normalizedX = ((e.clientX - rect.left) / rect.width) - 0.5;
                const hoverImpulse = normalizedX * 0.12;

                angularVelocity = clamp(
                    angularVelocity + hoverImpulse,
                    -4,
                    4
                );

                startPhysics();
            }

            return;
        }

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        const deltaTime = Math.max(
            1,
            e.timeStamp - lastTime
        );

        const moveY = e.clientY - lastY;

        // KURSOR KANAN = KARTU BERAYUN KE KANAN
        angle = clamp(
            startAngle + dx * 0.25,
            -MAX_ANGLE,
            MAX_ANGLE
        );

        // TALI MEMANJANG KETIKA DITARIK KE BAWAH
        extension = clamp(
            startExtension + dy,
            0,
            MAX_EXTENSION
        );

        // KECEPATAN TARIKAN VERTIKAL
        extensionVelocity = clamp(
            (moveY / deltaTime) * 10,
            -10,
            10
        );

        // MOMENTUM AYUNAN
        const moveX = e.clientX - lastX;

        angularVelocity = clamp(
            (moveX / deltaTime) * 12,
            -12,
            12
        );

        lastX = e.clientX;
        lastY = e.clientY;
        lastTime = e.timeStamp;

        renderAngle();
        renderExtension();

    });

    // LEPASKAN KARTU
    function releaseCard() {

        if (!dragging) return;

        dragging = false;

        card.classList.remove("is-dragging");

        startPhysics();
    }

    card.addEventListener("pointerup", releaseCard);

    card.addEventListener("pointercancel", releaseCard);

    // RESET EFEK TEPI KETIKA KURSOR KELUAR
    card.addEventListener("pointerleave", () => {

        if (!dragging) {

            card.classList.remove(
                "edge-left",
                "edge-right"
            );

            activeEdge = null;
        }

    });

    // INISIALISASI
    renderAngle();
    renderExtension();
    renderFlip();

});


/* =================================
   PROJECT CAROUSEL NAVIGATION
================================= */

const projectContainer = document.getElementById("projectContainer");
const projectNext = document.getElementById("projectNext");
const projectPrev = document.getElementById("projectPrev");

if (projectContainer && projectNext && projectPrev) {

  function updateProjectArrows() {
    const maxScroll =
      projectContainer.scrollWidth - projectContainer.clientWidth;

    projectPrev.style.display =
      projectContainer.scrollLeft <= 5 ? "none" : "flex";

    projectNext.style.display =
      projectContainer.scrollLeft >= maxScroll - 5 ? "none" : "flex";
  }

  projectNext.addEventListener("click", () => {
    projectContainer.scrollBy({
      left: projectContainer.clientWidth * 0.8,
      behavior: "smooth"
    });
  });

  projectPrev.addEventListener("click", () => {
    projectContainer.scrollBy({
      left: -projectContainer.clientWidth * 0.8,
      behavior: "smooth"
    });
  });

  projectContainer.addEventListener("scroll", updateProjectArrows);

  window.addEventListener("resize", updateProjectArrows);

  updateProjectArrows();
}


/* CERTIFICATE CAROUSEL */

const certificateContainer =
    document.getElementById("certificateContainer");

const certificateNext =
    document.getElementById("certificateNext");

const certificatePrev =
    document.getElementById("certificatePrev");

if (certificateContainer && certificateNext && certificatePrev) {

    function updateCertificateArrows() {
        const maxScroll =
            certificateContainer.scrollWidth -
            certificateContainer.clientWidth;

        certificatePrev.style.display =
            certificateContainer.scrollLeft <= 5
                ? "none" : "flex";

        certificateNext.style.display =
            certificateContainer.scrollLeft >= maxScroll - 5
                ? "none" : "flex";
    }

    certificateNext.addEventListener("click", () => {
        certificateContainer.scrollBy({
            left: certificateContainer.clientWidth * 0.8,
            behavior: "smooth"
        });
    });

    certificatePrev.addEventListener("click", () => {
        certificateContainer.scrollBy({
            left: -certificateContainer.clientWidth * 0.8,
            behavior: "smooth"
        });
    });

    certificateContainer.addEventListener(
        "scroll",
        updateCertificateArrows
    );

    window.addEventListener("resize", updateCertificateArrows);

    updateCertificateArrows();
}


/* =====================================
   PROJECT IMAGE LIGHTBOX - FIXED
===================================== */

function initProjectLightbox() {

    const lightbox = document.getElementById("projectLightbox");
    const previewImage = document.getElementById("lightboxImage");
    const closeButton = document.getElementById("lightboxClose");
    const prevButton = document.getElementById("lightboxPrev");
    const nextButton = document.getElementById("lightboxNext");
    const counter = document.getElementById("lightboxCounter");

    if (!lightbox || !previewImage || !closeButton) {
        console.error("Elemen Lightbox tidak ditemukan!");
        return;
    }

    let currentIndex = 0;

    function getProjectImages() {
        return Array.from(
            document.querySelectorAll(".project .thumb img")
        ).filter(img => img.isConnected && img.src);
    }

    function showImage(index) {
        const images = getProjectImages();

        if (!images.length) return;

        currentIndex = (index + images.length) % images.length;

        const selected = images[currentIndex];

        previewImage.src = selected.src;
        previewImage.alt = selected.alt || "Gambar proyek";

        counter.textContent =
            `${currentIndex + 1} / ${images.length}`;
    }

    function openLightbox(index) {
        showImage(index);

        lightbox.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lightbox.classList.remove("active");
        document.body.style.overflow = "";
        previewImage.src = "";
    }

    // Klik gambar proyek
    document.addEventListener("click", function(event) {
        const image = event.target.closest(".project .thumb img");

        if (!image) return;

        const images = getProjectImages();
        const index = images.indexOf(image);

        if (index !== -1) {
            openLightbox(index);
        }
    });

    // Tombol tutup
    closeButton.addEventListener("click", closeLightbox);

    // Tombol sebelumnya
    prevButton.addEventListener("click", function() {
        showImage(currentIndex - 1);
    });

    // Tombol berikutnya
    nextButton.addEventListener("click", function() {
        showImage(currentIndex + 1);
    });

    // Klik area gelap
    lightbox.addEventListener("click", function(event) {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard
    document.addEventListener("keydown", function(event) {
        if (!lightbox.classList.contains("active")) return;

        if (event.key === "Escape") {
            closeLightbox();
        }

        if (event.key === "ArrowRight") {
            showImage(currentIndex + 1);
        }

        if (event.key === "ArrowLeft") {
            showImage(currentIndex - 1);
        }
    });

    console.log("Project Lightbox berhasil diaktifkan!");
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initProjectLightbox
    );
} else {
    initProjectLightbox();
}



// Cursor spotlight: menampilkan Luffy hanya pada area di sekitar pointer.
const aboutImage = document.getElementById("aboutImageHover");

if (aboutImage) {
    const moveSpotlight = (clientX, clientY) => {
        const rect = aboutImage.getBoundingClientRect();
        const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

        aboutImage.style.setProperty("--x", `${x}px`);
        aboutImage.style.setProperty("--y", `${y}px`);
        aboutImage.classList.add("active");
    };

    aboutImage.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        moveSpotlight(event.clientX, event.clientY);
    });

    aboutImage.addEventListener("pointerleave", () => {
        aboutImage.classList.remove("active");
    });
}





/* =========================================================
   8 SCROLL STYLES - SMOOTH PORTFOLIO EDITION
   01 Fade Up | 02 Parallax | 03 Sticky | 04 Horizontal
   05 Scale In | 06 Text Reveal | 07 Stagger | 08 Progress
========================================================= */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const header = document.querySelector('.header');

  // 08. Global scroll progress indicator.
  const progress = document.createElement('div');
  progress.className = 'page-scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  document.body.appendChild(progress);
  const progressFill = progress.firstElementChild;

  // 07. Stagger timing for groups of cards and list items.
  const staggerGroups = [
    '.skillgrid', '.three', '.project-list', '.experience-list',
    '.certificate-list', '.timeline', '.contact-cards'
  ];
  staggerGroups.forEach(selector => {
    document.querySelectorAll(selector).forEach(group => {
      const items = [...group.children].filter(item => !item.classList.contains('project-arrow'));
      items.forEach((item, index) => {
        item.style.setProperty('--stagger-delay', `${Math.min(index, 5) * 95}ms`);
        item.classList.add('scroll-stagger');
      });
    });
  });

  // 06. Heading text reveal uses the existing reveal observer state.
  document.querySelectorAll('.heading.reveal h2, .about-grid .reveal h2, .edu-grid .heading h2, .contact-heading h2, #home h1, #home h2')
    .forEach(heading => heading.classList.add('scroll-text-reveal'));

  // 05. Scale-in targets: project thumbnails and certificate previews.
  document.querySelectorAll('.project .thumb, .certificate-image').forEach(item => {
    item.classList.add('scroll-scale-in');
  });
  const parallaxMedia = document.querySelectorAll('.project .thumb');
  parallaxMedia.forEach(item => item.classList.add('scroll-image-parallax'));

  // 03. Sticky is used only where it adds context, not on every section.
  const aboutVisual = document.querySelector('#about .about-image-hover');
  if (aboutVisual) aboutVisual.classList.add('scroll-sticky-visual');
  const educationHeading = document.querySelector('#education .edu-grid > .heading');
  if (educationHeading) educationHeading.classList.add('scroll-sticky-heading');

  // 02. Parallax background and ambient layers. Existing hero artwork is retained.
  const hero = document.querySelector('#home');
  const parallaxSections = document.querySelectorAll('#about, #skills, #projects, #experience, #certificates, #education');
  parallaxSections.forEach(section => {
    if (!section.querySelector(':scope > .parallax-orb')) {
      const orb = document.createElement('span');
      orb.className = 'parallax-orb';
      orb.setAttribute('aria-hidden', 'true');
      section.prepend(orb);
    }
  });

  // 04. Projects: vertical mouse-wheel movement becomes horizontal movement
  // only while the pointer is over the project track. Touch swiping remains native.
  const projectTrack = document.getElementById('projectContainer');
  if (projectTrack) {
    projectTrack.addEventListener('wheel', event => {
      if (window.matchMedia('(max-width: 700px)').matches) return;
      const max = projectTrack.scrollWidth - projectTrack.clientWidth;
      if (max <= 2) return;
      const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const canMoveRight = delta > 0 && projectTrack.scrollLeft < max - 1;
      const canMoveLeft = delta < 0 && projectTrack.scrollLeft > 1;
      if (canMoveRight || canMoveLeft) {
        event.preventDefault();
        projectTrack.scrollBy({ left: delta, behavior: 'auto' });
      }
    }, { passive: false });

    // Hide the old arrow controls: this section now follows scroll input.
    document.querySelectorAll('.project-arrow').forEach(button => button.setAttribute('aria-hidden', 'true'));
    const carousel = projectTrack.closest('.project-carousel');
    if (carousel) carousel.classList.add('project-scroll-mode');

    // Add a small horizontal progress indicator beneath the project rail.
    const rail = document.createElement('div');
    rail.className = 'project-scroll-progress';
    rail.innerHTML = '<span></span>';
    projectTrack.insertAdjacentElement('afterend', rail);
    const railFill = rail.firstElementChild;
    const updateProjectProgress = () => {
      const max = projectTrack.scrollWidth - projectTrack.clientWidth;
      const ratio = max > 0 ? projectTrack.scrollLeft / max : 1;
      railFill.style.transform = `scaleX(${ratio})`;
      rail.classList.toggle('is-complete', max <= 2 || ratio >= .995);
    };
    projectTrack.addEventListener('scroll', updateProjectProgress, { passive: true });
    window.addEventListener('resize', updateProjectProgress);
    window.addEventListener('portfolio:filter', updateProjectProgress);
    updateProjectProgress();
  }

  // 09. Anchor navigation gets a short wipe transition without changing content.
  if (!reduceMotion) {
    const curtain = document.createElement('div');
    curtain.className = 'page-transition-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(curtain);

    let transitionRunning = false;
    const waitForCurtain = () => new Promise(resolve => {
      const finish = event => {
        if (event && (event.target !== curtain || event.propertyName !== 'transform')) return;
        window.clearTimeout(timeout);
        curtain.removeEventListener('transitionend', finish);
        resolve();
      };
      const timeout = window.setTimeout(() => finish(), 520);
      curtain.addEventListener('transitionend', finish);
    });

    document.addEventListener('click', async event => {
      const link = event.target instanceof Element
        ? event.target.closest('a[href^="#"]')
        : null;
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;

      const hash = link.getAttribute('href');
      const target = hash && document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      if (transitionRunning) return;
      transitionRunning = true;

      curtain.classList.add('is-covering');
      await waitForCurtain();

      const previousScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      if (window.location.hash !== hash) window.location.hash = hash;
      const targetTop = target.getBoundingClientRect().top + window.scrollY -
        (header ? header.offsetHeight : 0) - 8;
      window.scrollTo(0, Math.max(0, targetTop));
      root.style.scrollBehavior = previousScrollBehavior;

      curtain.classList.remove('is-covering');
      curtain.classList.add('is-revealing');
      await waitForCurtain();
      curtain.classList.remove('is-revealing');
      transitionRunning = false;
    });
  }

  // Smooth parallax + progress updates are batched to one animation frame.
  let rafPending = false;
  const updateOnScroll = () => {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(() => {
      const scrollTop = window.scrollY || root.scrollTop || 0;
      const scrollable = root.scrollHeight - window.innerHeight;
      const progressValue = scrollable > 0 ? scrollTop / scrollable : 0;
      progressFill.style.transform = `scaleX(${Math.min(1, Math.max(0, progressValue))})`;

      if (!reduceMotion) {
        if (hero) {
          const heroRect = hero.getBoundingClientRect();
          const heroProgress = Math.max(0, Math.min(hero.offsetHeight, -heroRect.top));
          hero.style.setProperty('--hero-parallax-y', `${heroProgress * 0.22}px`);
        }
        parallaxSections.forEach(section => {
          const orb = section.querySelector(':scope > .parallax-orb');
          if (!orb) return;
          const rect = section.getBoundingClientRect();
          if (rect.bottom < -80 || rect.top > window.innerHeight + 80) return;
          const distance = (window.innerHeight * 0.5 - (rect.top + rect.height * 0.5)) * 0.10;
          orb.style.setProperty('--orb-parallax-y', `${distance}px`);
        });
        parallaxMedia.forEach(media => {
          const rect = media.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;
          const distance = Math.max(-10, Math.min(
            10,
            (window.innerHeight * 0.5 - (rect.top + rect.height * 0.5)) * 0.09
          ));
          media.style.setProperty('--image-parallax-y', `${distance}px`);
        });
        if (aboutVisual) {
          const rect = aboutVisual.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            aboutVisual.style.setProperty('--visual-parallax-y', `${(window.innerHeight * .5 - (rect.top + rect.height * .5)) * .035}px`);
          }
        }
      }
      rafPending = false;
    });
  };

  window.addEventListener('scroll', updateOnScroll, { passive: true });
  window.addEventListener('resize', updateOnScroll);
  updateOnScroll();

  if (reduceMotion) {
    progress.classList.add('reduced-motion');
  }
})();
