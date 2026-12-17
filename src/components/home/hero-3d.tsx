"use client";
import { useEffect, useRef } from "react";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Cena 3D da abertura (three.js, carregado só no navegador): a lata com o rótulo da Zero Grau,
 * gotas de condensação, cubos de gelo transparentes, o floco do logo ao fundo, geada e névoa.
 * Gira sozinha, inclina com o mouse/dedo e com a rolagem. Com "reduzir movimento" fica parada.
 * Sem WebGL, fica só o fundo (o texto da abertura não depende da cena).
 */
export function Hero3D({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { RoundedBoxGeometry } = await import("three/examples/jsm/geometries/RoundedBoxGeometry.js");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (disposed) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch { return; } // sem WebGL: segue só com o fundo
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, 0.15, 6.2);

      // Luzes: chave branca, contorno azul-gelo e roxo/magenta (cores das artes)
      scene.add(new THREE.AmbientLight(0x6a7bd8, 0.35));
      const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2.5, 3, 4); scene.add(key);
      const rimA = new THREE.PointLight(0x2fd6ff, 40, 12); rimA.position.set(-2.8, 1.2, -1.5); scene.add(rimA);
      const rimB = new THREE.PointLight(0xe0218a, 30, 12); rimB.position.set(2.8, -0.8, -1.2); scene.add(rimB);

      const loader = new THREE.TextureLoader();
      const load = (src: string) => new Promise<import("three").Texture>((ok, fail) => loader.load(src, ok, undefined, fail));
      const [label, logo] = await Promise.all([load(`${base}/lata-rotulo.jpg`), load(`${base}/logo-zerograu.png`)]).catch(() => [null, null]);
      if (disposed || !label || !logo) { renderer.dispose(); el.innerHTML = ""; return; }
      label.colorSpace = THREE.SRGBColorSpace; label.anisotropy = renderer.capabilities.getMaxAnisotropy();
      logo.colorSpace = THREE.SRGBColorSpace;

      // ---------- Lata ----------
      const can = new THREE.Group();
      const R = 0.5, H = (2 * Math.PI * R) / (label.image.width / label.image.height); // rótulo sem distorcer
      const metal = new THREE.MeshPhysicalMaterial({ color: 0xd9e3ea, metalness: 1, roughness: 0.22, clearcoat: 0.6 });
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(R, R, H, 96, 1, true),
        new THREE.MeshPhysicalMaterial({ map: label, metalness: 0.55, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 }),
      );
      label.wrapS = THREE.RepeatWrapping; label.offset.x = 0.25; // a frente do rótulo virada para a câmera
      can.add(body);
      // ombro, pescoço e fundo (perfil girado)
      const prof = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96);
      const top = new THREE.Mesh(prof([[R, H / 2], [R * 0.99, H / 2 + 0.04], [R * 0.86, H / 2 + 0.16], [R * 0.84, H / 2 + 0.2], [R * 0.86, H / 2 + 0.215], [R * 0.84, H / 2 + 0.23], [R * 0.78, H / 2 + 0.215], [0, H / 2 + 0.2]]), metal);
      const bottom = new THREE.Mesh(prof([[0, -H / 2 - 0.1], [R * 0.7, -H / 2 - 0.1], [R * 0.9, -H / 2 - 0.07], [R, -H / 2 - 0.02], [R, -H / 2]]), metal);
      can.add(top, bottom);
      // lacre
      const tab = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 12, 40), metal);
      tab.rotation.x = Math.PI / 2; tab.scale.set(1.3, 0.85, 1); tab.position.set(0.08, H / 2 + 0.22, 0); can.add(tab);
      const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), metal); rivet.position.set(0, H / 2 + 0.215, 0); can.add(rivet);
      // gotas de condensação
      const dropGeo = new THREE.SphereGeometry(1, 12, 10);
      const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.02, ior: 1.33, thickness: 0.05, transparent: true });
      const drops = new THREE.InstancedMesh(dropGeo, dropMat, 140);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
      for (let i = 0; i < 140; i++) {
        const a = (i * 2.399) % (Math.PI * 2), y = ((i * 0.6180339) % 1) * H - H / 2, size = 0.012 + ((i * 7) % 10) * 0.0025;
        p.set(Math.cos(a) * (R + 0.005), y, Math.sin(a) * (R + 0.005));
        q.setFromEuler(new THREE.Euler(0, -a, 0)); s.set(size * 0.7, size * (i % 4 === 0 ? 1.8 : 1), size * 0.45);
        drops.setMatrixAt(i, m.compose(p, q, s));
      }
      can.add(drops);
      can.rotation.z = -0.12;
      scene.add(can);

      // ---------- Gelo ----------
      // Gelo: vidro claro com brilho próprio (transmissão "vê" o fundo transparente como preto e deixa o gelo cinza)
      const iceMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6f9ff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.62,
        clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0.35, iridescenceIOR: 1.3,
        emissive: new THREE.Color(0x1d8fc4), emissiveIntensity: 0.28, envMapIntensity: 1.6, depthWrite: false,
      });
      const iceGeo = new RoundedBoxGeometry(0.42, 0.42, 0.42, 4, 0.07);
      const ices = Array.from({ length: 11 }, (_, i) => {
        const mesh = new THREE.Mesh(iceGeo, iceMat);
        const ang = (i / 11) * Math.PI * 2, rad = 1.35 + (i % 3) * 0.32;
        const sc = 0.55 + ((i * 37) % 10) / 18;
        mesh.scale.setScalar(sc);
        scene.add(mesh);
        return { mesh, ang, rad, y: -1.1 + ((i * 53) % 100) / 45, speed: 0.12 + (i % 4) * 0.03, spin: new THREE.Vector3(0.3 + i * 0.05, 0.4, 0.2) };
      });

      // ---------- Logo ao fundo ----------
      const logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: logo, transparent: true, opacity: 0.16, depthWrite: false }));
      logoMesh.position.set(0, 0.25, -2.6); scene.add(logoMesh);

      // ---------- Geada (partículas) ----------
      const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.3, "rgba(200,240,255,.6)"); r.addColorStop(1, "rgba(200,240,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
      const N = 420, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
      const cA = new THREE.Color(0xbff2ff), cB = new THREE.Color(0xc58cff);
      for (let i = 0; i < N; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 9; pos[i * 3 + 1] = (Math.random() - 0.5) * 5.5; pos[i * 3 + 2] = (Math.random() - 0.5) * 5 - 0.5;
        const c = Math.random() < 0.8 ? cA : cB; col.set([c.r, c.g, c.b], i * 3);
      }
      const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); pg.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const frost = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.06, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      scene.add(frost);

      // ---------- Névoa embaixo ----------
      const fogTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(220,245,255,.55)"); r.addColorStop(1, "rgba(220,245,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
      const fogs = Array.from({ length: 9 }, (_, i) => {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogTex, transparent: true, depthWrite: false, opacity: 0.5 }));
        sp.scale.set(2.6, 1.3, 1); sp.position.set(-3 + i * 0.75, -1.55 - (i % 2) * 0.15, -0.5 + (i % 3) * 0.6);
        scene.add(sp); return sp;
      });

      // ---------- Interação ----------
      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const onMove = (e: PointerEvent) => { const r = el.getBoundingClientRect(); pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
      addEventListener("pointermove", onMove, { passive: true });
      const size = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false); camera.aspect = w / h;
        camera.position.z = w / h < 0.9 ? 7.6 : 6.2; // celular em pé: afasta um pouco
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(size); ro.observe(el); size();

      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }); io.observe(el);

      const clock = new THREE.Clock();
      let raf = 0;
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!visible) return;
        const t = clock.getElapsedTime();
        pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05;
        const scroll = Math.min(scrollY, 900) / 900;
        can.rotation.y = t * 0.45 + scroll * 3;
        can.rotation.x = pointer.y * 0.18;
        can.position.y = Math.sin(t * 1.1) * 0.06;
        can.rotation.z = -0.12 + pointer.x * 0.1;
        ices.forEach((c) => {
          const a = c.ang + t * c.speed;
          c.mesh.position.set(Math.cos(a) * c.rad, c.y + Math.sin(t * 0.8 + c.ang) * 0.15, Math.sin(a) * c.rad * 0.6);
          c.mesh.rotation.set(t * c.spin.x, t * c.spin.y, t * c.spin.z);
        });
        logoMesh.rotation.z = Math.sin(t * 0.2) * 0.08;
        frost.rotation.y = t * 0.03; frost.position.y = Math.sin(t * 0.3) * 0.1;
        fogs.forEach((f, i) => { f.position.x += Math.sin(t * 0.2 + i) * 0.002; f.material.opacity = 0.35 + Math.sin(t * 0.5 + i) * 0.15; });
        camera.position.x = pointer.x * 0.35; camera.position.y = 0.15 - pointer.y * 0.2; camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      };
      if (reduce) {
        // Movimento reduzido: um quadro parado, bonito, sem animação
        ices.forEach((c) => { c.mesh.position.set(Math.cos(c.ang) * c.rad, c.y, Math.sin(c.ang) * c.rad * 0.6); c.mesh.rotation.set(c.ang, c.ang * 0.7, 0); });
        can.rotation.y = 0.3; renderer.render(scene, camera);
      } else frame();

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", onMove);
        scene.traverse((o) => {
          const mesh = o as import("three").Mesh;
          mesh.geometry?.dispose?.();
          const mat = mesh.material as import("three").Material | import("three").Material[] | undefined;
          (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
        });
        label.dispose(); logo.dispose(); dot.dispose(); fogTex.dispose(); pmrem.dispose(); renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => { disposed = true; cleanup(); };
  }, []);

  return <div ref={host} className={className} />;
}
