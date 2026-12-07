# Pre-flight Resource & Fallback Plan Template

> ใช้แบบฟอร์มนี้วางแผน Resource, Fallback Strategy, Browser Capability Gates และ Bundle Budget ก่อนลงมือเขียนโค้ดโปรเจกต์ Interactive Learning ใหม่ (อ้างอิงแนวทางจาก [`../references/procedural-fallbacks-and-budgets.md`](../references/procedural-fallbacks-and-budgets.md))

## 1. ข้อมูลพื้นฐานของโปรเจกต์

- **ชื่อโปรเจกต์ / Slug**: `<project-slug>`
- **ประเภทงาน (เลือก 1 หมวดหลัก)**:
  - [ ] Type 1: 2D / Isometric Interactive Courseware *(งบหน้าแรกแนะนำ ~245–315 KB transfer)*
  - [ ] Type 2: 3D Mechanical Cutaway & Assembly *(งบหน้าแรกแนะนำ ~500 KB – 1.7 MB transfer)*
  - [ ] Type 3: Circuits / Electronics / Arduino Workbench *(งบหน้าแรกแนะนำ ~400–560 KB transfer)*
  - [ ] Type 4: Procedural Field / Planetary Terrain & Autonomous Sim *(งบหน้าแรกแนะนำ ~276 KB – 1.7 MB transfer)*
- **สถาปัตยกรรมรันไทม์**: Static Client-Side SPA (Zero Backend / Zero External API Keys)

---

## 2. แผนทรัพยากรและวิธีทดแทน (Resource & Fallback Matrix)

| หมวดทรัพยากร | ของจริงที่มี (ระบุไฟล์/ขนาด) | Fallback เมื่อไม่มีของจริง / แผนที่ใช้จริง | สถานะ |
|---|---|---|---|
| **3D Models (`.glb`/`.gltf`)** | `<ไม่มี / ระบุไฟล์ + Draco>` | Procedural Geometry Factory (`Box`/`Cylinder`/`Lathe`/`Extrude`/`Tube`) คืน `{ group, anchors, hitboxes }` | [ ] พร้อม |
| **วัตถุซ้ำ (Rocks/Pins/Particles)** | `<จำนวน instance>` | `THREE.InstancedMesh` + `ShaderMaterial` / `onBeforeCompile` | [ ] พร้อม |
| **Textures / Grain / Labels** | `<ไม่มี / ระบุไฟล์>` | `CanvasTexture` / `DataTexture` + Inline SVG `<feTurbulence>` (`0 B` network) | [ ] พร้อม |
| **Lesson Thumbnails (ถ้ามี)** | `<จำนวนบทเรียน>` | Pre-baked WebP Sprite Atlas + Canvas 2D slice *(ห้าม loop เรนเดอร์ 3D บน main thread ตอน boot)* | [ ] พร้อม |
| **Audio / SFX (ถ้ามี)** | `<ไม่มีเสียง / Web Audio>` | `AudioContext` lazy-init + `OscillatorNode` + `GainNode` (`visibilitychange` auto-mute) | [ ] พร้อม |
| **Datasets / Sim / MCU** | `<JSON schemas / Solver>` | Synthetic Dataset (เช่น RFC 5737 IPs) / Behavioral State Machine / CPU–GPU Heightfield Parity | [ ] พร้อม |
| **Icons & 2D Schematics** | `<Inline SVG>` | Inline SVG Symbols / Path Arrays ผูก CSS Theme Variables | [ ] พร้อม |
| **Fonts (Self-hosted `.woff2`)** | `<ระบุชื่อตระกูล OFL-1.1>` | Self-hosted WOFF2 Subset (เช่น `Inter` + `JetBrains Mono`, รวม `<= 160 KB`) | [ ] พร้อม |
| **WASM / Web Workers** | `<ไม่ใช้ (0/10 ต้นแบบ)>` | ทำงานด้วย JS/SVG/WebGL2 ปกติ (ไม่ต้องตั้ง COOP+COEP headers) | [ ] พร้อม |

---

## 3. Browser Capability Gates & Resilience Checklist

- [ ] **WebGL2 Gate & `.no-webgl` Fallback** *(เฉพาะโปรเจกต์ 3D)*: ดักจับ exception ของ `getContext('webgl2')` และ `webglcontextlost` แล้วสลับเข้าโหมด 2D SVG/Schematic (`3D VIEW UNAVAILABLE`) โดยแอปไม่พัง
- [ ] **Boot Preloader Timeout Guard**: ตั้ง fail-safe timeout (`8,000–20,000 ms`) + `KHR_parallel_shader_compile` / `compileAsync` และ `MessageChannel` time-slicing (`6–12 ms/frame`) สำหรับฉากหนัก
- [ ] **Memory & Disposal Policy**: มี LRU Cache + เรียก `.dispose()` กับ Geometry/Material/Texture ที่เลิกใช้งาน และคุม Adaptive DPR (`0.25` step)
- [ ] **Accessibility & CSS Fallbacks**: รองรับ `prefers-reduced-motion`, Keyboard navigation, และทดสอบ mobile breakpoint (`<= 600px`) จริง
- [ ] **Zero External Runtime Dependencies**: ไม่มี `<script src="https://...">`, Google Fonts CDN, external `.glb` URL หรือ API keys ฝั่ง client

---

## 4. งบประมาณ Bundle, License & Pre-build Verification

- **Initial Requests Target**: `<= <6–11>` requests
- **Initial Transfer Size Target**: `<= <350 / 600 / 1700>` KB
- **Max Single Asset File Size**: `<= <500 / 1200>` KB
- **License & Attribution**:
  - [ ] ระบุแหล่งแรงบันดาลใจโดยไม่คัดลอกโค้ด/เนื้อหา/asset จากเว็บต้นแบบ
  - [ ] ตรวจสอบ Fonts (OFL-1.1) และ Libraries (MIT/Apache-2.0) ใน `THIRD_PARTY_NOTICES.md`
- **คำสั่งตรวจอัตโนมัติก่อน Build/Deploy**:
  ```bash
  node scripts/check-assets.mjs --dir ./src --max-file-kb 1200 --max-total-kb 2500
  ```
