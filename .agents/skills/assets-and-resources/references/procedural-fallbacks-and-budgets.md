# Procedural Fallbacks, Capability Gates & Performance Budgets

เอกสารอ้างอิงเชิงเทคนิคสำหรับวางแผน Resource, Fallback ทดแทนเมื่อไม่มี Asset จริง, การคุม Browser Capabilities และงบประมาณ Bundle/Performance โดยสังเคราะห์จากหลักฐานข้าม 10 เว็บไซต์ใน [`resource-matrix.md`](../../../../docs/interactive-learning-analysis/synthesis/resource-matrix.md) และ [`gaps-and-conflicts.md`](../../../../docs/interactive-learning-analysis/synthesis/gaps-and-conflicts.md)

---

## 1. สถิติภาพรวมการพึ่งพา Asset จากเว็บต้นแบบ (10 เว็บ)

- **Zero External 3D Models (`0/10`)**: ไม่มีเว็บใดโหลดไฟล์ `.glb`, `.gltf` หรือ `.obj` จากภายนอก; เว็บ 3D ทั้ง 6 เว็บสร้างโมเดลด้วย Three.js Procedural Geometry ทั้งหมด `[Observed]`
- **Zero WASM & Zero Web Workers (`0/10`)**: ไม่พบ `.wasm`, `WebAssembly` หรือ `Worker` และไม่มีเว็บใดต้องการ header คู่ `COOP + COEP` สำหรับ `SharedArrayBuffer` `[Observed]` *(หมายเหตุ: `protocol-explorer` ส่งเฉพาะ `coop: same-origin` แต่ไม่ส่ง COEP และไม่ใช้ `SharedArrayBuffer` `[Observed]`)*
- **Zero External API / Env Keys (`0/10`)**: ทั้ง 10 เว็บทำงานแบบ Static SPA ฝั่ง Client 100% ไม่ต้องใช้ API key, Auth token หรือ Database ภายนอก `[Observed]`
- **External Raster Media (`1/10`)**: มีเพียง `backcountry-101` ที่โหลด WebP Atlas/Thumbnails ภายนอก; อีก 9 เว็บใช้ Procedural `CanvasTexture`, `DataTexture`, Inline SVG `<feTurbulence>` data URI หรือ Vector ล้วน `[Observed]`

---

## 2. คู่มือ Fallback ทดแทนเมื่อไม่มี Asset จริง (8 หมวด)

### 2.1 โมเดล 3D (เมื่อไม่มี `.glb` / `.gltf`) → Procedural Geometry Factory
- **หลักฐานอ้างอิง**: `spark-to-wheels`, `how-its-wired`, `learn-arduino`, `electronics-101`, `fable-rover`, `backcountry-101` `[Observed]`
- **แนวทางสร้าง**:
  - ประกอบชิ้นส่วนจาก Three.js primitives (`BoxGeometry`, `CylinderGeometry`, `LatheGeometry`, `ExtrudeGeometry`, `TubeGeometry` บน `CatmullRomCurve3`, `BufferGeometry`) `[Observed]`
  - ออกแบบ Factory Builder คืนค่า `{ group, anchors, hitboxes }` เพื่อให้ระบบ Callout, Explode Offset และ Raycaster ผูกกับชิ้นส่วนได้โดยไม่ต้องแก้พิกัดซ้ำ `[Inferred]`
  - *ทางเลือกเมื่อจำเป็นต้องใช้ CAD/โมเดลซับซ้อน*: ใช้ Low-Poly `.glb` บีบอัดด้วย Draco + สร้างเส้นขอบด้วย `EdgesGeometry` และตั้ง `interior` flag สำหรับโหมด X-Ray/Line `[Inferred]`

### 2.2 วัตถุซ้ำจำนวนมาก → `InstancedMesh` + Custom Shader
- **หลักฐานอ้างอิง**: `fable-rover` (ก้อนหินกระจายบนภูมิประเทศ), `learn-arduino` (ขาพิน/รู breadboard), `electronics-101` (เม็ดกระแสไฟไหลตามสาย) `[Observed]`
- **แนวทางสร้าง**:
  - รวม mesh ที่มี geometry/material เดียวกันไว้ใน `THREE.InstancedMesh` เดียว เพื่อลด Draw Calls บน GPU `[Observed]`
  - ใช้ `ShaderMaterial` หรือ `onBeforeCompile` อัปเดตตำแหน่ง/สี/displacement แบบ per-instance บน GPU แทนการวนสร้าง Mesh นับร้อยชิ้น `[Observed]` `[Inferred]`

### 2.3 Textures, Silkscreen & Surface Grain → `CanvasTexture` & Inline SVG Data URI
- **หลักฐานอ้างอิง**: `electronics-101` (`128×128`, `300×150`, `1024×512`), `learn-arduino` (`2057×1600`, `1024×200`, `1364×350`), `spark-to-wheels`, `byte-sized-algorithms`, `designed-to-scale`, `fable-rover` `[Observed]`
- **แนวทางสร้าง**:
  - **ลายวงจร/หน้าปัด/สเกล**: วาดลง Offscreen `<canvas>` ด้วย Canvas 2D API (แถบสีตัวต้านทาน, silkscreen บอร์ด, หน้าปัดมิเตอร์, แผนที่ topographic) แล้วแปลงเป็น `THREE.CanvasTexture` หรือ `DataTexture` `[Observed]`
  - **พื้นผิวกระดาษ/Noise Grain (`0 B` network)**: ใช้ Inline SVG Data URI ที่มี `<feTurbulence type="fractalNoise">` ซ้อนเป็น overlay แทนการโหลดไฟล์ PNG/WebP noise จากภายนอก `[Observed]`

### 2.4 Thumbnails บทเรียน 3D จำนวนมาก → Pre-baked Sprite Atlas WebP
- **บทเรียนความล้มเหลวที่ต้องหลีกเลี่ยง (`[Observed]`)**:
  - `learn-arduino` (16 ภาพ) และ `electronics-101` (68 ภาพ) สั่ง pre-render 3D thumbnails แบบ synchronous/sequential บน main thread ช่วงเปิดหน้า ส่งผลให้ Headless/Software WebGL ค้างหน้า `"DRAWING THE LESSONS"` เกิน `9,000 ms` และชน fail-safe timeout `20,000 ms` (`cw = 2e4`) `[Observed]`
- **แนวทางที่พิสูจน์แล้ว (`backcountry-101`)**:
  - เรนเดอร์ thumbnail ทุกรูปเป็น **WebP Sprite Atlas** เดียวล่วงหน้าตอน build (เช่น `/textures/textures.webp` ~1.1 MB หรือ `/thumbs/{id}.webp`) แล้วค่อย slice ด้วย Canvas 2D เป็น `blob:` PNGs แบบ asynchronous โดยไม่บล็อกการเปิดหน้าแรก `[Observed]` `[Inferred]`

### 2.5 Dataset จริง, Packet Capture, Live DB & MCU → Synthetic Dataset & State Machines
- **หลักฐานอ้างอิง**: `protocol-explorer` (39 โปรโตคอล + byte schemas), `well-structured-queries` (57 บท + sample tables), `learn-arduino` (`L_` engines), `fable-rover` (9 terrain profiles + Mars/Lunar constants) `[Observed]`
- **แนวทางสร้าง**:
  - **Network / Data**: นิยาม declarative JSON/TS schemas (`entities`, `links`, `flows`, `steps`, `byteFrames`) ใช้ Documentation IP ตาม RFC 5737 (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) และอ้างอิงโครงสร้าง Header จาก IETF RFCs จริง `[Inferred]`
  - **Hardware / MCU**: ใช้ Behavioral State Machine (`L_`) + Serial Monitor ring buffer แทนการรัน AVR/ARM emulator แบบ WASM `[Observed]` `[Inferred]`
  - **Physics / Terrain Parity**: เขียนฟังก์ชันความสูง $h(x, z)$ ให้ตรงกัน 100% ระหว่าง CPU (JS physics/A* hazard grid) และ GPU (GLSL vertex displacement) `[Observed]` `[Inferred]`

### 2.6 เสียงประกอบ (`.mp3` / `.wav`) → Web Audio API Synthesizer
- **หลักฐานอ้างอิง**: `electronics-101` (บท `#tone`), `learn-arduino` (buzzer & mini piano); ส่วน `designed-to-scale` มีโค้ด `speechSynthesis` แต่ปิดไว้ด้วย `readAloud: !1` `[Observed]`
- **แนวทางสร้าง**:
  - Lazy-init `AudioContext` เมื่อผู้ใช้คลิก interaction แรกเท่านั้น (เพื่อให้ผ่าน Autoplay Policy) `[Observed]` `[Inferred]`
  - ใช้ `OscillatorNode` (square/sine) ต่อผ่าน `GainNode` พร้อม `setTargetAtTime` envelope เพื่อกันเสียงคลิก/ป๊อป และผูก `document.visibilitychange` ให้ auto-mute เมื่อสลับแท็บ `[Observed]` `[Inferred]`

### 2.7 Icons, Schematics & Fonts → Inline SVG + Self-Hosted OFL-1.1 WOFF2
- **Icons & Schematics (`10/10`)**: ไม่ต้องพึ่ง icon font หรือ CDN icon library; ใช้ Inline SVG (`24×24` UI icons, Lucide-style path arrays, หรือแผนภาพ IEC/ANSI/Isometric) ผูกสีผ่าน CSS Variables เพื่อรองรับ Light/Dark Mode อัตโนมัติ `[Observed]`
- **Fonts (`10/10`)**: Self-host ไฟล์ `.woff2` กลุ่ม Open-Source (OFL-1.1) ขนาดกะทัดรัด:
  - ตระกูลที่พบจริง: `Inter`, `JetBrains Mono`, `IBM Plex Mono`, `Barlow` / `Barlow Condensed` / `Barlow Semi Condensed`, `Asap` / `Asap Semi Condensed`, `Sofia Sans`, `Noto Sans Mono` `[Observed]`
  - งบประมาณขนาดฟอนต์ที่พบ: `~40.7 KB` (ใช้ `JetBrains Mono Variable` ฟอนต์เดียวใน `designed-to-scale`) ถึง `~160–211 KB` (7 weights หรือ base64 embedded CSS) `[Observed]`

---

## 3. Browser Capability Gates & Boot Resilience

### 3.1 WebGL2 Detection & `.no-webgl` Graceful Fallback
- เว็บ 3D ทั้ง 6 เว็บต้องตรวจ `getContext('webgl2')` (และจัดการ `webglcontextlost`) `[Observed]`
- **กรณีที่พิสูจน์แล้วใน Headless/Software GPU**: `how-its-wired` และ `spark-to-wheels` จับ exception ตอน init `WebGLRenderer` แล้วติดคลาส `html.no-webgl` พร้อมข้อความ `3D VIEW UNAVAILABLE` โดยให้ผู้ใช้ยังใช้งาน **2D SVG Schematics, Charts, Steps และ Controls** ได้ครบ `[Observed]`
- *ข้อปฏิบัติ*: อย่าให้ exception จาก WebGL ทำให้หน้าแอปขาวทั้งหน้า ต้องแยก Boundary ระหว่าง 3D Canvas กับ 2D Narrative/Schematic UI เสมอ `[Inferred]`

### 3.2 Boot Preloader Timeout Guard & Non-Blocking Warm-up
- **Shader Warm-up (`fable-rover`)**: ใช้ `KHR_parallel_shader_compile` ร่วมกับ `renderer.compileAsync(...)` บนหน้า Boot Plotting Sheet เพื่อลด frame stall ตอนสลับโหมด (`Shaded`/`Line`/`X-Ray`) `[Observed]`
- **Time-Slicing & LRU Disposal (`backcountry-101`)**: แบ่งงานสร้างฉากหนักด้วย `MessageChannel` ให้ไม่เกิน `6–12 ms/frame` และเก็บแคชฉากแบบ LRU (2–4 ฉาก) พร้อมเรียก `.dispose()` ทันทีเมื่อหลุดแคช `[Observed]`
- **Fail-Safe Timeout Guard (`electronics-101`)**: ตั้ง timeout สูงสุด (เช่น `8,000–20,000 ms`) เพื่อปลดล็อกหน้าโหลดเข้าสู่โหมดใช้งานจริงเสมอ หากการ pre-render บน GPU ช้าผิดปกติ `[Observed]` `[Inferred]`
- **Adaptive DPR Governor (`fable-rover`, `backcountry-101`)**: ปรับ `devicePixelRatio` ลด/เพิ่มทีละขั้น (เช่น `0.25`) ตาม frame time จริง `[Observed]`

### 3.3 CSS & Viewport Guardrails
- รองรับ `prefers-reduced-motion` สำหรับปิดหรือลดแอนิเมชันต่อเนื่อง (`byte-sized-algorithms`, `how-its-wired`) `[Observed]`
- ตรวจสอบ breakpoint บนมือถือจริง (พบข้อบกพร่องใน `how-its-wired` ที่ `@media (width<=600px)` ไม่สลับเข้า `html.compact` ในบางสภาพแวดล้อม `[Observed]`)
- หากใช้ฟีเจอร์ CSS ใหม่อย่าง `light-dark()` (`designed-to-scale`: Chrome 123+, Safari 17.5+, Firefox 120+ `[Observed]`) หรือ `startViewTransition` (`protocol-explorer` `[Observed]`) ต้องมี fallback ให้เบราว์เซอร์รุ่นเก่า

---

## 4. Bundle & Performance Budgets (อ้างอิงตัวเลขจริงข้าม 10 เว็บ)

| ประเภทโปรเจกต์ | Requests หน้าแรก `[Observed]` | Transfer Size เริ่มต้น `[Observed]` | Decoded Size `[Observed]` | แนวทางคุม Budget แนะนำ `[Inferred]` |
|---|---|---|---|---|
| **2D / Isometric / DOM+SVG** (`well-structured-queries`, `byte-sized-algorithms`, `designed-to-scale`, `protocol-explorer`) | `6–7` requests | `~245–313 KB` | `~552–890 KB` | แยกบทเรียน/ภาษาที่ไม่ได้เปิดหน้าแรกเป็น lazy chunks (`later`, `lessons-{lang}`); หลีกเลี่ยงรูป raster |
| **3D Sandbox / Procedural Workbench** (`fable-rover`, `learn-arduino`, `how-its-wired`, `electronics-101`) | `8–11+` requests | `~276–556 KB` *(หมายเหตุ: `how-its-wired` รายงาน §E ระบุ ~456 KB vs ผลรวม §G.3 ~554 KB `[Observed]`)* | `~869 KB – 1.6 MB` | แยก `three` chunk; ใช้ `font-display: swap` และ `.woff2` subset; ห้าม pre-render 3D thumbnails ครบทุกบทตอน boot |
| **3D Heavy + Pre-baked Atlas** (`spark-to-wheels`, `backcountry-101`) | `10+` requests | `~810 KB – 1.7 MB` | `~2.2 MB+` | โหลด `world-*.js` และ `thumbs` เฉพาะบทที่เปิด; บีบอัด Sprite Atlas เป็น WebP; คุมไฟล์เดี่ยวไม่ให้เกิน ~1.2 MB |

> **หมายเหตุตัวเลขงบประมาณสำหรับ `scripts/check-assets.mjs` `[Inferred]`**: ค่า default ของสคริปต์ตรวจ (`--max-file-kb 1200`, `--max-total-kb 2500` สำหรับ dist หรือ asset directory) อ้างอิงจากเพดานสูงสุดที่ตรวจพบจริงใน `backcountry-101` (`textures.webp` ~1.1 MB, total initial transfer ~1.7 MB) เพื่อเตือนเมื่อโปรเจกต์เริ่มหนักเกินเว็บต้นแบบ `[Inferred]`

---

## 5. Attribution, Licensing & Unknowns

- **ผู้สร้างเว็บต้นแบบ**: 9 จาก 10 เว็บระบุผู้สร้างคือ **Dilum Sanjaya (`@DilumSanjaya`)** ใน meta tags/header ส่วน `fable-rover` ไม่ปรากฏชื่อผู้สร้างในหลักฐานที่สำรวจ (`DWG VX-226` / `Expedition Division`) `[Observed]` / `[Unknown]`
- **License ของโค้ดและเนื้อหาต้นแบบ**: ยังไม่ยืนยันสถานะ Open-Source License ของซอร์สโค้ดและบทเรียนในเว็บต้นแบบ `[Unknown]` → **ห้ามคัดลอกโค้ด ข้อความบทเรียน หรือ asset จากเว็บต้นแบบ** ให้ใช้เฉพาะแนวคิดสถาปัตยกรรมเป็นแรงบันดาลใจ พร้อมระบุ credit/inspiration URL หากอ้างอิง `[Inferred]`
- **License ของ Dependencies & Fonts ฝั่งโปรเจกต์ใหม่**:
  - ฟอนต์ WOFF2 ตระกูล Open-Source ที่ระบุไว้ใช้ภายใต้ **SIL Open Font License (OFL-1.1)** `[Inferred]`
  - ไลบรารีอย่าง Three.js ใช้ **MIT License** ควรเก็บรายการ Third-party Licenses ไว้ในไฟล์ `THIRD_PARTY_NOTICES.md` เมื่อ deploy `[Inferred]`
