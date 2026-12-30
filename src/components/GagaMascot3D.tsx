import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import { cn } from '../utils/cn';

type GagaMood = 'halo' | 'semangat' | 'berpikir';

const GAGA_MOOD_QUOTES: Record<GagaMood, string[]> = {
  halo: [
    'Hai! Aku Gaga. Kalau kamu punya ide, ayo kita kembangkan bersama!',
    'Wah, kamu datang! Siap bikin karya esai juaramu hari ini?',
  ],
  semangat: [
    'Gaspol! Dari ide biasa jadi esai juara Nasional–Internasional!',
    'Kita tidak kekurangan ide — yuk mulai tulis bareng mentor!',
  ],
  berpikir: [
    'Jangan langsung menulis solusi! Bedah dulu akar masalahnya!',
    'Idemu menarik, tapi apakah sudah kuat datanya? Yuk kita bahas!',
  ],
};

function createChestLogoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // 3 Brand Sparks (Teal, Gold, Coral)
  const drawSpark = (x1: number, y1: number, x2: number, y2: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  drawSpark(332, 134, 366, 86, '#14B8A6');
  drawSpark(376, 174, 428, 148, '#F5B71A');
  drawSpark(384, 226, 438, 232, '#F43F5E');

  // Crisp white lowercase 'g' matching Gaga's hoodie
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 48;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Upper circle of 'g'
  ctx.beginPath();
  ctx.arc(236, 224, 92, 0, Math.PI * 2);
  ctx.stroke();

  // Inner dot
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(236, 224, 22, 0, Math.PI * 2);
  ctx.fill();

  // Descender hook of 'g'
  ctx.beginPath();
  ctx.moveTo(328, 152);
  ctx.lineTo(328, 314);
  ctx.bezierCurveTo(328, 400, 266, 432, 198, 432);
  ctx.bezierCurveTo(154, 432, 126, 412, 108, 390);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 120);
  grad.addColorStop(0, 'rgba(11, 35, 88, 0.24)');
  grad.addColorStop(0.55, 'rgba(37, 99, 235, 0.09)');
  grad.addColorStop(1, 'rgba(11, 35, 88, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

interface GagaMascot3DProps {
  onOpenSheet?: () => void;
  variant?: 'light' | 'dark';
  compact?: boolean;
  showNotice?: boolean;
}

export function GagaMascot3D({
  onOpenSheet,
  variant = 'light',
  compact = false,
  showNotice = true,
}: GagaMascot3DProps) {
  const isDark = variant === 'dark';
  const mountRef = useRef<HTMLDivElement>(null);
  const [mood, setMood] = useState<GagaMood>('halo');
  const [quoteSubIdx, setQuoteSubIdx] = useState(0);
  const [showSurprisePop, setShowSurprisePop] = useState(false);
  const moodRef = useRef<GagaMood>('halo');
  const jumpVelocityRef = useRef(0);
  const introTimerRef = useRef(0);
  const excitedWaveRef = useRef(2.6);
  const dragStateRef = useRef({
    dragging: false,
    lastX: 0,
    targetRotY: -0.18,
    currentRotY: -0.18,
    pointerX: 0,
    pointerY: 0,
  });

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  // Surprise greeting pop-up when user enters the page!
  useEffect(() => {
    const popIn = window.setTimeout(() => {
      setShowSurprisePop(true);
      const isMobile = window.innerWidth < 1024;
      confetti({
        particleCount: isMobile ? 20 : 28,
        spread: 58,
        startVelocity: 26,
        scalar: 0.78,
        origin: { x: isMobile ? 0.5 : 0.76, y: isMobile ? 0.62 : 0.38 },
        colors: ['#2563EB', '#14B8A6', '#F5B71A', '#F43F5E'],
      });
    }, 360);

    const popOut = window.setTimeout(() => {
      setShowSurprisePop(false);
    }, 3800);

    return () => {
      window.clearTimeout(popIn);
      window.clearTimeout(popOut);
    };
  }, []);

  const triggerJumpAndQuote = () => {
    jumpVelocityRef.current = 0.16;
    excitedWaveRef.current = 1.6;
    setQuoteSubIdx((i) => (i + 1) % 2);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.12, 7.1);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio 3-point + hemisphere lighting for soft Pixar/vinyl toy look
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc7dcff, 1.35);
    hemiLight.position.set(0, 6, 2);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff9f0, 1.55);
    keyLight.position.set(3.5, 5.2, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.85);
    fillLight.position.set(-4.5, 2.2, 3.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(isDark ? 0xbae6fd : 0xfde68a, isDark ? 1.45 : 0.75);
    rimLight.position.set(0.5, 3.5, -5.0);
    scene.add(rimLight);

    if (isDark) {
      const backWarmRim = new THREE.DirectionalLight(0xfde68a, 0.9);
      backWarmRim.position.set(-3.2, 2.8, -4.2);
      scene.add(backWarmRim);
    }

    // Materials
    const hoodieBlue = new THREE.MeshStandardMaterial({
      color: 0x1e56e8,
      roughness: 0.56,
      metalness: 0.04,
    });
    const hoodieDeep = new THREE.MeshStandardMaterial({
      color: 0x1644c2,
      roughness: 0.62,
      metalness: 0.04,
    });
    const furWhite = new THREE.MeshStandardMaterial({
      color: 0xfffdfb,
      roughness: 0.45,
      metalness: 0.02,
    });
    const pawPadBlue = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      roughness: 0.4,
      metalness: 0.05,
    });
    const eyeDark = new THREE.MeshPhysicalMaterial({
      color: 0x0b1530,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const cheekPink = new THREE.MeshStandardMaterial({
      color: 0xfda4af,
      roughness: 0.5,
      transparent: true,
      opacity: 0.82,
    });
    const tonguePink = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.4,
    });
    const cordAmber = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.35,
      metalness: 0.08,
    });
    const bookCoverMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.36,
      metalness: 0.08,
    });
    const bookSpineMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.4,
    });
    const paperMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.7,
    });

    // Root mascot group
    const gagaRoot = new THREE.Group();
    gagaRoot.position.y = -0.15;
    scene.add(gagaRoot);

    // Soft floating ground shadow (does not rotate with Gaga)
    const shadowGeo = new THREE.PlaneGeometry(2.6, 2.6);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createShadowTexture(),
      transparent: true,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.68;
    scene.add(shadowMesh);

    // ========================
    // 1. TORSO (Chubby Hoodie)
    // ========================
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, -0.45, 0);
    gagaRoot.add(torsoGroup);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.76, 48, 40), hoodieBlue);
    belly.scale.set(1.04, 1.08, 0.92);
    torsoGroup.add(belly);

    // Lower ribbed hoodie hem
    const hoodieHem = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.125, 20, 48), hoodieDeep);
    hoodieHem.rotation.x = Math.PI / 2;
    hoodieHem.position.set(0, -0.58, 0);
    hoodieHem.scale.set(1.02, 0.9, 1);
    torsoGroup.add(hoodieHem);

    // Front kangaroo pocket
    const pocket = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.42, 16, 24), hoodieDeep);
    pocket.rotation.z = Math.PI / 2;
    pocket.position.set(0, -0.34, 0.56);
    pocket.scale.set(0.76, 1, 0.48);
    torsoGroup.add(pocket);

    // Curved front chest logo 'g' + 3 sparks
    const chestLogoGeo = new THREE.CylinderGeometry(
      0.735,
      0.735,
      0.72,
      36,
      1,
      true,
      -Math.PI / 6.2,
      Math.PI / 3.1
    );
    const chestLogoMat = new THREE.MeshBasicMaterial({
      map: createChestLogoTexture(),
      transparent: true,
      depthWrite: false,
    });
    const chestLogo = new THREE.Mesh(chestLogoGeo, chestLogoMat);
    chestLogo.position.set(0, 0.04, 0.03);
    torsoGroup.add(chestLogo);

    // Hoodie collar & yellow drawstrings
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.11, 18, 40), hoodieDeep);
    collar.rotation.x = Math.PI / 2 + 0.18;
    collar.position.set(0, 0.62, 0.08);
    torsoGroup.add(collar);

    const makeCord = (xOffset: number, len: number, rotZ: number) => {
      const grp = new THREE.Group();
      grp.position.set(xOffset, 0.54, 0.68);
      grp.rotation.z = rotZ;
      grp.rotation.x = -0.22;
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, len, 14), cordAmber);
      line.position.y = -len / 2;
      grp.add(line);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 14), cordAmber);
      tip.position.y = -len;
      grp.add(tip);
      return grp;
    };
    torsoGroup.add(makeCord(-0.18, 0.3, 0.12));
    torsoGroup.add(makeCord(0.18, 0.27, -0.12));

    // Cute white bear tail on the back (visible when dragging 360°)
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 20), furWhite);
    tail.position.set(0, -0.36, -0.68);
    torsoGroup.add(tail);

    // Back hoodie fold
    const backFold = new THREE.Mesh(new THREE.SphereGeometry(0.44, 28, 22), hoodieDeep);
    backFold.scale.set(1.15, 0.55, 0.5);
    backFold.position.set(0, 0.45, -0.52);
    torsoGroup.add(backFold);

    // ========================
    // 2. LEGS (Chubby Bear Feet)
    // ========================
    const makeLeg = (x: number) => {
      const leg = new THREE.Group();
      leg.position.set(x, -1.2, 0.03);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.28, 16, 24), hoodieBlue);
      leg.add(thigh);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 20), hoodieDeep);
      foot.scale.set(1.04, 0.62, 1.28);
      foot.position.set(0, -0.22, 0.08);
      leg.add(foot);
      return leg;
    };
    gagaRoot.add(makeLeg(-0.33));
    gagaRoot.add(makeLeg(0.33));

    // ========================
    // 3. HEAD & FACE (Wink / Happy / Think)
    // ========================
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.72, 0.02);
    gagaRoot.add(headGroup);

    // Outer blue hoodie head (recessed slightly at front so white bear face sits cleanly inside hood opening)
    const hoodHead = new THREE.Mesh(new THREE.SphereGeometry(0.84, 48, 40), hoodieBlue);
    hoodHead.scale.set(1.06, 0.96, 0.92);
    hoodHead.position.set(0, 0, -0.06);
    headGroup.add(hoodHead);

    // Bear ears on top of hoodie
    const makeEar = (x: number) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.26, 30, 24), hoodieBlue);
      ear.scale.set(1, 0.95, 0.72);
      ear.position.set(x, 0.68, -0.08);
      const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 18), hoodieDeep);
      innerEar.scale.set(1, 0.95, 0.5);
      innerEar.position.set(x * 1.01, 0.68, 0.06);
      headGroup.add(ear, innerEar);
    };
    makeEar(-0.62);
    makeEar(0.62);

    // Thick hoodie face opening rim framing the white face
    const hoodRim = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.135, 24, 48), hoodieBlue);
    hoodRim.position.set(0, -0.02, 0.43);
    hoodRim.scale.set(1.04, 0.95, 0.95);
    headGroup.add(hoodRim);

    // Soft round white bear face sitting prominently inside the hood rim
    const faceSphere = new THREE.Mesh(new THREE.SphereGeometry(0.67, 48, 40), furWhite);
    faceSphere.scale.set(0.99, 0.91, 0.78);
    faceSphere.position.set(0, -0.02, 0.36);
    headGroup.add(faceSphere);

    // Nose (cute bear snout dot)
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.088, 24, 20), eyeDark);
    nose.scale.set(1.25, 0.86, 0.72);
    nose.position.set(0, -0.04, 0.88);
    headGroup.add(nose);

    // Cute rosy cheeks flush on white face
    const makeCheek = (x: number) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), cheekPink);
      cheek.scale.set(1.22, 0.72, 0.35);
      cheek.position.set(x, -0.14, 0.79);
      headGroup.add(cheek);
    };
    makeCheek(-0.35);
    makeCheek(0.35);

    // Clean smiling open D-mouth using hemisphere (no box artifacts!)
    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, -0.17, 0.86);
    const mouthCavity = new THREE.Mesh(
      new THREE.SphereGeometry(0.125, 24, 18, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
      eyeDark
    );
    mouthCavity.scale.set(1.12, 1.05, 0.45);
    mouthGroup.add(mouthCavity);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 16), tonguePink);
    tongue.scale.set(1.15, 0.62, 0.45);
    tongue.position.set(0, -0.075, 0.032);
    mouthGroup.add(tongue);
    headGroup.add(mouthGroup);

    // Eyes (Multiple expression groups toggled by mood)
    const createOpenEye = (x: number) => {
      const eye = new THREE.Group();
      eye.position.set(x, 0.11, 0.82);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.112, 24, 20), eyeDark);
      ball.scale.set(0.92, 1.2, 0.58);
      eye.add(ball);
      const shine1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), furWhite);
      shine1.position.set(-0.03, 0.048, 0.058);
      eye.add(shine1);
      const shine2 = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), furWhite);
      shine2.position.set(0.032, -0.032, 0.058);
      eye.add(shine2);
      return eye;
    };

    const createWinkArc = (x: number) => {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.095, 0.028, 14, 28, Math.PI),
        eyeDark
      );
      arc.position.set(x, 0.07, 0.83);
      return arc;
    };

    // Mood: HALO (left open, right wink — matches official Gaga mascot!)
    const eyesHalo = new THREE.Group();
    eyesHalo.add(createOpenEye(-0.23), createWinkArc(0.24));
    headGroup.add(eyesHalo);

    // Mood: SEMANGAT (both happy arched eyes)
    const eyesSemangat = new THREE.Group();
    eyesSemangat.add(createWinkArc(-0.23), createWinkArc(0.23));
    eyesSemangat.visible = false;
    headGroup.add(eyesSemangat);

    // Mood: BERPIKIR (both wide curious eyes)
    const eyesBerpikir = new THREE.Group();
    eyesBerpikir.add(createOpenEye(-0.23), createOpenEye(0.23));
    eyesBerpikir.visible = false;
    headGroup.add(eyesBerpikir);

    // ========================
    // 4. RIGHT ARM (Waving Paw on viewer's left!)
    // ========================
    const waveArmPivot = new THREE.Group();
    waveArmPivot.position.set(-0.68, -0.04, 0.06);
    gagaRoot.add(waveArmPivot);

    const waveSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.44, 16, 24), hoodieBlue);
    waveSleeve.position.set(-0.24, 0.24, 0.06);
    waveSleeve.rotation.z = 0.76;
    waveArmPivot.add(waveSleeve);

    // White bear paw with blue pads
    const pawGroup = new THREE.Group();
    pawGroup.position.set(-0.48, 0.48, 0.14);
    pawGroup.rotation.z = 0.42;
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 20), furWhite);
    palm.scale.set(1.02, 1.08, 0.68);
    pawGroup.add(palm);

    const mainPad = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), pawPadBlue);
    mainPad.scale.set(1.15, 0.9, 0.45);
    mainPad.position.set(0, -0.03, 0.13);
    pawGroup.add(mainPad);

    [
      [-0.11, 0.09],
      [-0.038, 0.14],
      [0.045, 0.14],
      [0.115, 0.085],
    ].forEach(([px, py]) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 12), pawPadBlue);
      toe.scale.set(1, 1.15, 0.5);
      toe.position.set(px, py, 0.13);
      pawGroup.add(toe);
    });
    waveArmPivot.add(pawGroup);

    // ========================
    // 5. LEFT ARM (Holding Blue Book & Pen)
    // ========================
    const bookArmPivot = new THREE.Group();
    bookArmPivot.position.set(0.68, -0.08, 0.12);
    gagaRoot.add(bookArmPivot);

    const leftSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.42, 16, 24), hoodieBlue);
    leftSleeve.position.set(0.16, -0.2, 0.14);
    leftSleeve.rotation.z = 0.42;
    leftSleeve.rotation.x = -0.35;
    bookArmPivot.add(leftSleeve);

    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 18), furWhite);
    leftHand.position.set(0.24, -0.4, 0.34);
    bookArmPivot.add(leftHand);

    // 3D Essay Notebook
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0.2, -0.36, 0.46);
    bookGroup.rotation.set(0.16, -0.46, 0.12);
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.66, 0.13), bookCoverMat);
    bookGroup.add(cover);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.6, 0.1), paperMat);
    pages.position.set(0.035, 0, 0);
    bookGroup.add(pages);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.14), bookSpineMat);
    spine.position.set(-0.22, 0, 0);
    bookGroup.add(spine);

    // 3D Blue Pen tucked against the notebook
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.56, 16), hoodieDeep);
    pen.position.set(0.14, 0.05, 0.11);
    pen.rotation.z = -0.32;
    const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 14), cordAmber);
    penTip.position.set(0.24, -0.24, 0.11);
    penTip.rotation.z = Math.PI - 0.32;
    bookGroup.add(pen, penTip);
    bookArmPivot.add(bookGroup);

    // ========================
    // 6. 3D BRAND SPARKS & AMBIENT FLOATING ORBS
    // ========================
    const sparksGroup = new THREE.Group();
    sparksGroup.position.set(0.95, 1.48, 0.15);
    gagaRoot.add(sparksGroup);

    const sparkConfigs = [
      { pos: [-0.08, 0.24, 0], rot: 0.38, color: 0x14b8a6 },
      { pos: [0.16, 0.12, 0.05], rot: -0.58, color: 0xf59e0b },
      { pos: [0.22, -0.12, -0.02], rot: -1.18, color: 0xf43f5e },
    ];
    const sparkMeshes = sparkConfigs.map((cfg) => {
      const m = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.052, 0.24, 12, 18),
        new THREE.MeshStandardMaterial({
          color: cfg.color,
          roughness: 0.28,
          emissive: cfg.color,
          emissiveIntensity: 0.12,
        })
      );
      m.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      m.rotation.z = cfg.rot;
      sparksGroup.add(m);
      return m;
    });

    // Subtle floating pastel orbs around Gaga for rich 3D depth
    const orbGroup = new THREE.Group();
    scene.add(orbGroup);
    const orbs = [
      { pos: [-1.85, 1.1, -0.6], r: 0.11, color: 0x2563eb },
      { pos: [1.75, -0.8, -0.5], r: 0.12, color: 0x14b8a6 },
      { pos: [-1.55, -1.0, 0.4], r: 0.09, color: 0xf5b71a },
      { pos: [1.65, 0.95, 0.3], r: 0.08, color: 0xf43f5e },
    ].map((o) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(o.r, 20, 16),
        new THREE.MeshStandardMaterial({ color: o.color, roughness: 0.25 })
      );
      mesh.position.set(o.pos[0], o.pos[1], o.pos[2]);
      orbGroup.add(mesh);
      return { mesh, baseY: o.pos[1] };
    });

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(220, entry.contentRect.width);
      const h = Math.max(220, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();
    let jumpY = 0;
    introTimerRef.current = 0;
    excitedWaveRef.current = 2.6;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const activeMood = moodRef.current;

      // Advance entrance surprise animation (0 -> 1.15s)
      introTimerRef.current = Math.min(introTimerRef.current + dt, 1.3);
      const introProgress = Math.min(introTimerRef.current / 0.95, 1);

      // Elastic overshoot curve so Gaga pops up & bounces cutely on arrival!
      const easeOutBack = (x: number) => {
        const c1 = 2.35;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
      };
      const popCurve = introProgress < 1 ? easeOutBack(introProgress) : 1;

      if (excitedWaveRef.current > 0) {
        excitedWaveRef.current = Math.max(0, excitedWaveRef.current - dt);
      }

      // Toggle mood expressions (briefly wide-eyed happy during entrance pop!)
      const isPopGreeting = introTimerRef.current < 0.65;
      eyesHalo.visible = !isPopGreeting && activeMood === 'halo';
      eyesSemangat.visible = !isPopGreeting && activeMood === 'semangat';
      eyesBerpikir.visible = isPopGreeting || activeMood === 'berpikir';

      // Jump spring physics
      if (jumpVelocityRef.current !== 0 || jumpY > 0) {
        jumpY += jumpVelocityRef.current;
        jumpVelocityRef.current -= 0.011;
        if (jumpY <= 0) {
          jumpY = 0;
          jumpVelocityRef.current = 0;
        }
      }

      // Smooth drag rotation + surprise entrance spin + gentle idle sway
      const ds = dragStateRef.current;
      ds.currentRotY += (ds.targetRotY - ds.currentRotY) * 0.1;
      const idleFloat = Math.sin(t * 2.1) * 0.09;
      const entranceYOffset = (1 - popCurve) * -2.9;
      const entranceSpin =
        introProgress < 1 ? (1 - introProgress) * (1 - introProgress) * -Math.PI * 1.4 : 0;

      // Playful squash & stretch during entrance bounce & click jump
      const bounceSquash =
        introProgress < 1
          ? Math.sin(introProgress * Math.PI * 2.2) * 0.12 * (1 - introProgress)
          : jumpY > 0
          ? Math.min(jumpY * 0.22, 0.1)
          : 0;
      const introScale = Math.max(0.01, Math.min(1.06, popCurve));
      gagaRoot.scale.set(
        introScale * (1 - bounceSquash * 0.6),
        introScale * (1 + bounceSquash),
        introScale * (1 - bounceSquash * 0.6)
      );

      gagaRoot.position.y = -0.15 + idleFloat + jumpY + entranceYOffset;
      gagaRoot.position.z = introProgress < 1 ? Math.sin(introProgress * Math.PI) * 0.85 : 0;
      gagaRoot.rotation.y = ds.currentRotY + entranceSpin + Math.sin(t * 0.9) * 0.07;

      // Shadow scales softly with height
      const shadowScale = Math.max(
        0.3,
        (1 - (idleFloat + jumpY) * 0.45) * Math.min(1, introProgress * 1.3)
      );
      shadowMesh.scale.set(shadowScale, shadowScale, 1);

      // Head tracks mouse cursor subtly
      const targetHeadY = ds.pointerX * 0.34;
      const targetHeadX = -ds.pointerY * 0.2;
      headGroup.rotation.y += (targetHeadY - headGroup.rotation.y) * 0.08;
      headGroup.rotation.x += (targetHeadX - headGroup.rotation.x) * 0.08;
      headGroup.rotation.z =
        activeMood === 'berpikir'
          ? 0.14 + Math.sin(t * 1.4) * 0.03
          : excitedWaveRef.current > 0
          ? Math.sin(t * 9) * 0.11
          : Math.sin(t * 1.6) * 0.04;

      // Wave arm animation (super enthusiastic greeting wave when user enters!)
      if (excitedWaveRef.current > 0 || activeMood === 'semangat') {
        waveArmPivot.rotation.z = Math.sin(t * 11.5) * 0.3 + 0.18;
        bookArmPivot.rotation.z = Math.sin(t * 6.5) * 0.12;
      } else if (activeMood === 'berpikir') {
        waveArmPivot.rotation.z = -0.35 + Math.sin(t * 2.0) * 0.04;
        bookArmPivot.rotation.z = Math.sin(t * 1.5) * 0.04;
      } else {
        waveArmPivot.rotation.z = Math.sin(t * 4.2) * 0.18;
        bookArmPivot.rotation.z = Math.sin(t * 2.1) * 0.04;
      }

      // 3D Sparks pulse & bounce
      sparksGroup.position.y = 1.48 + Math.sin(t * 3.4) * 0.06;
      const sparkScale = activeMood === 'semangat' ? 1.18 + Math.sin(t * 6) * 0.1 : 1 + Math.sin(t * 3) * 0.05;
      sparksGroup.scale.setScalar(sparkScale);
      sparkMeshes.forEach((m, idx) => {
        m.rotation.y = Math.sin(t * 2.2 + idx) * 0.3;
      });

      // Ambient floating orbs
      orbs.forEach((o, idx) => {
        o.mesh.position.y = o.baseY + Math.sin(t * 1.5 + idx * 1.6) * 0.16;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, [isDark]);

  const handlePointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    dragStateRef.current.dragging = true;
    dragStateRef.current.lastX = e.clientX;
    if (e.pointerType === 'mouse') {
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    dragStateRef.current.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    dragStateRef.current.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    if (dragStateRef.current.dragging) {
      const dx = e.clientX - dragStateRef.current.lastX;
      dragStateRef.current.targetRotY += dx * 0.012;
      dragStateRef.current.lastX = e.clientX;
    }
  };

  const handlePointerUp: React.PointerEventHandler<HTMLDivElement> = () => {
    dragStateRef.current.dragging = false;
  };

  const activeQuote = GAGA_MOOD_QUOTES[mood][quoteSubIdx % GAGA_MOOD_QUOTES[mood].length];

  return (
    <div className="relative flex w-full flex-col items-center">
      {/* Subtle Radial Studio Aura behind 3D Gaga (NO card box!) */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl',
          isDark
            ? 'h-64 w-64 bg-gradient-to-tr from-[#38BDF8]/30 via-white/25 to-[#F5B71A]/30 sm:h-80 sm:w-80'
            : 'h-72 w-72 bg-gradient-to-tr from-[#2563EB]/16 via-[#14B8A6]/12 to-[#F5B71A]/18 sm:h-96 sm:w-96'
        )}
      />

      {/* Surprise Entrance Greeting Pop-up Bubble */}
      <AnimatePresence>
        {showSurprisePop && (
          <motion.div
            initial={{ opacity: 0, scale: 0.3, y: 24, rotate: -10 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              rotate: [-4, 3, -2, 0],
            }}
            exit={{ opacity: 0, scale: 0.75, y: -12 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            onClick={() => setShowSurprisePop(false)}
            className={cn(
              'pointer-events-auto absolute top-2 left-2 z-20 max-w-[calc(100%-1rem)] cursor-pointer rounded-[20px_20px_20px_6px] px-3.5 py-2 sm:top-5 sm:left-4 sm:px-4 sm:py-2.5',
              isDark
                ? 'border border-white/25 bg-[#0B2358]/85 text-white shadow-xl backdrop-blur-xl'
                : 'liquid-glass-island'
            )}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">👋</span>
              <div>
                <div
                  className={cn(
                    'font-display text-sm font-black',
                    isDark ? 'text-[#F5B71A]' : 'text-[#2563EB]'
                  )}
                >
                  BAA!! HAAII!!
                </div>
                <div
                  className={cn(
                    'text-[11px] font-bold',
                    isDark ? 'text-blue-50' : 'text-[#0B2358]'
                  )}
                >
                  Aku Gaga, yuk bikin esai juara!
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive 3D WebGL Canvas (Transparent — floats directly on Hero!) */}
      <div
        ref={mountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          dragStateRef.current.dragging = false;
          dragStateRef.current.pointerX = 0;
          dragStateRef.current.pointerY = 0;
        }}
        onClick={triggerJumpAndQuote}
        className={cn(
          'relative z-10 w-full touch-pan-y cursor-grab select-none active:cursor-grabbing',
          compact
            ? showNotice
              ? 'h-[240px] max-w-[320px] sm:h-[310px] sm:max-w-[360px] xl:h-[340px]'
              : 'h-[260px] max-w-[340px] sm:h-[360px] sm:max-w-[400px] xl:h-[400px]'
            : 'h-[275px] max-w-[340px] sm:h-[380px] sm:max-w-[440px] lg:h-[410px]'
        )}
        title="Klik untuk menyapa Gaga!"
      />

      {/* Mood Controls + Speech Bubble */}
      <div className={cn('relative z-10 w-full max-w-md space-y-2.5', compact ? '-mt-2' : '-mt-3')}>
        {/* Mood Switcher Pill */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {(
            [
              { id: 'halo', label: '👋 Halo' },
              { id: 'semangat', label: '🤩 Semangat' },
              { id: 'berpikir', label: '💡 Berpikir' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMood(item.id);
                jumpVelocityRef.current = 0.13;
                excitedWaveRef.current = item.id === 'halo' ? 1.4 : 0.6;
              }}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer',
                mood === item.id
                  ? isDark
                    ? 'bg-[#F5B71A] text-[#0B2358] shadow-md shadow-amber-400/25'
                    : 'bg-[#2563EB] text-white shadow-sm shadow-blue-600/25'
                  : isDark
                    ? 'border border-white/20 bg-white/10 text-blue-50 backdrop-blur-md hover:bg-white/20 hover:text-white'
                    : 'liquid-glass-island text-[#0B2358] hover:text-[#2563EB]'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Floating Speech Bubble */}
        {showNotice && (
          <div
            role="button"
            tabIndex={0}
            onClick={triggerJumpAndQuote}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerJumpAndQuote();
              }
            }}
            className={cn(
              'flex w-full items-start gap-3 rounded-2xl p-3.5 text-left transition hover:scale-[1.01] cursor-pointer',
              isDark
                ? 'border border-white/20 bg-white/10 shadow-xl shadow-[#04102E]/30 backdrop-blur-xl hover:bg-white/15'
                : 'liquid-glass-island'
            )}
          >
            <span
              className={cn(
                'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl shadow-sm',
                isDark
                  ? 'bg-gradient-to-b from-[#F5B71A] to-[#F59E0B] text-[#0B2358]'
                  : 'bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white'
              )}
            >
              <Lightbulb className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <AnimatePresence mode="wait">
                <motion.p
                  key={`${mood}-${quoteSubIdx}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className={cn(
                    'text-xs leading-relaxed font-bold sm:text-sm',
                    isDark ? 'text-white' : 'text-[#0B2358]'
                  )}
                >
                  &ldquo;{activeQuote}&rdquo;
                </motion.p>
              </AnimatePresence>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <span
                  className={cn(
                    'text-[11px] font-semibold',
                    isDark ? 'text-blue-100/80' : 'text-[#1652D8]'
                  )}
                >
                  Klik Gaga untuk menyapa &amp; ganti pesan
                </span>
                {onOpenSheet && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSheet();
                    }}
                    className={cn(
                      'shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold transition cursor-pointer',
                      isDark
                        ? 'bg-white/15 text-white ring-1 ring-white/25 hover:bg-white hover:text-[#0B2358]'
                        : 'bg-[#EBF2FF] text-[#1652D8] ring-1 ring-[#2563EB]/20 hover:bg-[#2563EB] hover:text-white'
                    )}
                  >
                    Sheet Asli
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
