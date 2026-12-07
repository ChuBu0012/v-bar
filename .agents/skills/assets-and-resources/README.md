# Assets & Resources Skill

## 1. มันคืออะไร
คู่มือและเครื่องมือวางแผน **ทรัพยากร, Procedural Fallback, Browser Capability Gates และ Bundle Budget** สำหรับโปรเจกต์เว็บสอนแบบ Interactive Learning ที่ทำงานแบบ Static SPA 100% ช่วยให้สร้างฉาก 2D/3D และ Simulator ได้โดยไม่ต้องรอไฟล์โมเดล `.glb`, ไฟล์เสียง, หรือ Backend API จริง `[Observed]` `[Inferred]`

---

## 2. เหมาะกับงานแบบไหน / ไม่เหมาะกับงานแบบไหน

| เหมาะกับงานแบบไหน | ไม่เหมาะกับงานแบบไหน |
|---|---|
| - โปรเจกต์ Interactive Learning ที่ **ไม่มีไฟล์ 3D (`.glb`/`.gltf`)**, Texture, Audio หรือ Live Dataset แต่อยากได้ฉาก 2D/3D โต้ตอบสวยและเบา `[Observed]`<br>- เว็บ Static SPA ที่ต้องการคุม Bundle Budget (`~245 KB – 1.7 MB`), ปิดความเสี่ยง External CDN / API key หลุด และไม่ต้องการตั้งค่า WASM/COOP+COEP `[Observed]`<br>- งาน 3D WebGL2 ที่ต้องมี `.no-webgl` Fallback, Boot Timeout Guard และ Pre-baked Sprite Atlas กันค้างหน้าแรก `[Observed]` `[Inferred]` | - เว็บที่ต้องโหลดโมเดล CAD/BIM/Photogrammetry ขนาดใหญ่จากภายนอกเป็นหลัก<br>- ระบบที่ต้องประมวลผลหนักฝั่ง Server หรือรัน WASM multi-threaded engine ที่บังคับใช้ `SharedArrayBuffer` (`COOP + COEP`)<br>- การออกแบบ Curriculum/Step Flow (ใช้ `lesson-architecture`) หรือการเขียน Geometry/Shader ระดับบรรทัดต่อบรรทัด (ใช้สกิล Visualization เฉพาะทาง) |

---

## 3. ตัวอย่างคำสั่งที่ใช้เรียก

คัดลอก Prompt ด้านล่างไปใช้งานได้ทันที:

1. **วางแผน Resource & Procedural Fallback เมื่อไม่มีไฟล์โมเดล 3D:**
   > ใช้สกิล `assets-and-resources` ช่วยวางแผน Pre-flight Resource Plan ด้วย `templates/resource-checklist-template.md` สำหรับเว็บสอนเรื่อง "ระบบขับเคลื่อนรถยนต์ไฟฟ้า (EV Powertrain)" แบบ 3D Cutaway โดยไม่มีไฟล์ `.glb` และไม่มีไฟล์เสียง ให้ระบุวิธีใช้ Procedural Geometry, `CanvasTexture`, Pre-baked Thumbnails และ `.no-webgl` fallback

2. **ตั้ง Budget, Capability Gates และแก้อาการ Boot ค้าง:**
   > ใช้สกิล `assets-and-resources` อ้างอิง `references/procedural-fallbacks-and-budgets.md` เพื่อกำหนด Bundle Budget, Boot Preloader Timeout Guard, `compileAsync` warm-up และ Adaptive DPR สำหรับเว็บซิมูเลชัน 3D ภูมิประเทศ พร้อมระบุวิธีหลีกเลี่ยงอาการค้างตอน pre-render thumbnails

3. **ตรวจสอบโปรเจกต์ก่อน Build/Deploy ด้วยสคริปต์อัตโนมัติ:**
   > ใช้สกิล `assets-and-resources` รัน `scripts/check-assets.mjs` สแกนโฟลเดอร์ `./dist` เพื่อตรวจขนาด asset เกิน budget, ฟอนต์เกินงบ, external CDN URLs และ API key ที่อาจหลุดปนอยู่ใน static bundle พร้อมสรุปรายงานการแก้ไข

---

## 4. ต้องเตรียมอะไรก่อน

### ก. เครื่องมือ, Libraries & Browser Requirements
- **Assets / Models**: **ไม่ต้องเตรียม `.glb`/`.gltf` หรือ `.mp3`/`.wav` ล่วงหน้า** — จากการตรวจทั้ง 10 เว็บต้นแบบ ใช้ Procedural Geometry/Canvas/SVG/Web Audio ทดแทนทั้งหมด (`0/10` ใช้ external 3D models `[Observed]`)
- **Fonts**: เตรียมไฟล์ `.woff2` แบบ **Self-hosted (OFL-1.1)** เช่น `Inter`, `JetBrains Mono`, `IBM Plex Mono`, `Barlow`, `Asap`, `Sofia Sans`, หรือ `Noto Sans Mono` (งบที่พบจริง `~41–211 KB` `[Observed]`)
- **Libraries & Tools**:
  - สำหรับรันตรวจสอบ: **Node.js `>= 18`** (รัน [`scripts/check-assets.mjs`](scripts/check-assets.mjs) ได้ทันทีแบบ Zero-Dependency)
  - สำหรับโปรเจกต์จริง: Three.js (MIT) สำหรับงาน 3D หรือ Vanilla DOM/SVG สำหรับงาน 2D/Isometric
- **Browser Requirements**: Modern Browser (ES Modules, SVG 1.1+, `ResizeObserver`, `localStorage`) และ **WebGL2** สำหรับงาน 3D โดยต้องมีโหมด `.no-webgl` (`3D VIEW UNAVAILABLE`) รองรับเสมอ `[Observed]`

### ข. Checklist "เตรียมอะไรก่อนเริ่มงาน"
- [ ] เลือกประเภทงาน (2D/Isometric, 3D Mechanical, Circuits/Arduino, หรือ Procedural Terrain) เพื่อตั้งเป้างบ `Transfer Size` และจำนวน `Requests`
- [ ] จับคู่รายการ asset ที่ขาดกับวิธี Procedural Fallback ในตารางด้านล่าง
- [ ] เตรียม Boundary แยก 3D Canvas ออกจาก 2D SVG/Narrative เพื่อเข้าโหมด `.no-webgl` ได้โดยหน้าไม่ขาว `[Observed]`
- [ ] ออกแบบ Boot Preloader Timeout Guard (`8–20s`) + Pre-baked Sprite Atlas (ห้าม loop เรนเดอร์ 3D thumbnail ครบทุกบทบน main thread ตอนเปิดหน้า `[Observed]`)
- [ ] ตรวจสอบ License ของฟอนต์/ไลบรารี (`OFL-1.1` / `MIT`) และห้ามคัดลอกโค้ดหรือ asset จากเว็บต้นแบบ

### ค. ตาราง Fallback เมื่อไม่มีของจริง

| สิ่งที่ไม่มี | วิธีทดแทนที่พิสูจน์แล้ว `[Observed]` / `[Inferred]` | อ้างอิงในหมวด |
|---|---|---|
| **ไม่มีไฟล์ `.glb` / `.gltf`** | สร้างด้วย Three.js Procedural Geometry Factory (`Box`/`Cylinder`/`Lathe`/`Extrude`/`TubeGeometry`) + `InstancedMesh` สำหรับวัตถุซ้ำ | [`references/procedural-fallbacks-and-budgets.md`](references/procedural-fallbacks-and-budgets.md#21-โมเดล-3d-เมื่อไม่มี-glb--gltf--procedural-geometry-factory) |
| **ไม่มีไฟล์ Texture / พื้นผิว** | วาดลง Offscreen Canvas → `CanvasTexture` / `DataTexture` และใช้ Inline SVG `<feTurbulence>` data URI (`0 B` network) | [`references/procedural-fallbacks-and-budgets.md`](references/procedural-fallbacks-and-budgets.md#23-textures-silkscreen--surface-grain--canvastexture--inline-svg-data-uri) |
| **ไม่มีรูป Thumbnail 3D หลายสิบบท** | เรนเดอร์รวมเป็น **Pre-baked WebP Sprite Atlas** ตอน build แล้ว slice ด้วย Canvas 2D แทนการเรนเดอร์สดตอน boot | [`references/procedural-fallbacks-and-budgets.md`](references/procedural-fallbacks-and-budgets.md#24-thumbnails-บทเรียน-3d-จำนวนมาก--pre-baked-sprite-atlas-webp) |
| **ไม่มีไฟล์เสียง `.mp3` / `.wav`** | สังเคราะห์สดด้วย Web Audio API (`AudioContext` lazy-init + `OscillatorNode` + `GainNode` + `visibilitychange` auto-mute) | [`references/procedural-fallbacks-and-budgets.md`](references/procedural-fallbacks-and-budgets.md#26-เสียงประกอบ-mp3--wav--web-audio-api-synthesizer) |
| **ไม่มี Dataset จริง / Live DB / MCU** | ใช้ Synthetic Declarative Schemas, Documentation IPs (RFC 5737), Behavioral State Machine (`L_`), หรือ CPU–GPU Heightfield Parity | [`references/procedural-fallbacks-and-budgets.md`](references/procedural-fallbacks-and-budgets.md#25-dataset-จริง-packet-capture-live-db--mcu--synthetic-dataset--state-machines) |
| **ไม่มี WASM / Web Workers** | **ไม่ต้องใช้** (`0/10` เว็บต้นแบบไม่ใช้ WASM/Worker/COOP+COEP) ใช้ JS/SVG/WebGL2 + `MessageChannel` time-slicing แทน | [`references/procedural-fallbacks-and-budgets.md`](references/procedural-fallbacks-and-budgets.md#1-สถิติภาพรวมการพึ่งพา-asset-จากเว็บต้นแบบ-10-เว็บ) |

---

## 5. ผลลัพธ์ที่จะได้

เมื่อใช้สกิลนี้ (ดูขั้นตอนเต็มใน [`SKILL.md`](SKILL.md)) คุณจะได้:
1. **แผน Resource & Procedural Fallback ประจำโปรเจกต์** ที่กรอกครบตาม [`templates/resource-checklist-template.md`](templates/resource-checklist-template.md)
2. **สถาปัตยกรรมความทนทานของ Browser** (`.no-webgl` fallback, Boot Timeout Guard, `compileAsync`, Adaptive DPR, `prefers-reduced-motion`) จาก [`references/procedural-fallbacks-and-budgets.md`](references/procedural-fallbacks-and-budgets.md)
3. **ผลสแกนอัตโนมัติแบบ Zero-Dependency** จาก [`scripts/check-assets.mjs`](scripts/check-assets.mjs) ยืนยันว่าขนาดไฟล์/งบฟอนต์ไม่เกิน Budget และไม่มี External CDN หรือ API Key หลุดปน

---

## 6. Visualization และ Element ในหมวดนี้

สรุปโปรไฟล์ Asset, Browser Requirements และขนาด Transfer เริ่มต้นจาก **10 เว็บไซต์ต้นแบบ** (ใช้เป็นแรงบันดาลใจเท่านั้น ห้ามคัดลอกโค้ดหรือ asset):

| เว็บไซต์ (URL แรงบันดาลใจ) | 3D / Visual Assets `[Observed]` | Transfer เริ่มต้น & Requests `[Observed]` | Browser / Boot Guardrails `[Observed]` |
|---|---|---|---|
| [Backcountry 101](https://backcountry-101.vercel.app/) | Procedural Three.js + WebP Sprite Atlas (`textures.webp` ~1.1 MB) | `~1.6–1.7 MB` | WebGL2 + `#boot` fallback + `MessageChannel` time-slice + LRU cache |
| [Byte-Sized Algorithms](https://byte-sized-algorithms.vercel.app/) | 2.5D Isometric SVG + `<feTurbulence>` + WOFF2 (~114 KB) | `~295 KB` (`7` req) | ไม่ต้องใช้ WebGL2; `ResizeObserver` + `prefers-reduced-motion` |
| [Designed to Scale](https://designed-to-scale.vercel.app/) | 2.5D Isometric SVG + `<feTurbulence>` + `JetBrains Mono` (~40.7 KB) | `~300 KB` (`7` req) | ไม่ต้องใช้ WebGL2; CSS `light-dark()` |
| [Electronics 101](https://electronics-101-six.vercel.app/) | Procedural Three.js + `CanvasTexture` + Web Audio (`#tone`) | `~533 KB` | WebGL2 + `.no-webgl` fallback + timeout `20s` (ชนค้างตอน pre-render 68 thumbs) |
| [Fable Rover](https://fable-rover.vercel.app/) | Procedural Three.js + `InstancedMesh` + `IBM Plex Mono` (~46 KB) | `~276 KB` (`10` req) | WebGL2 + `compileAsync` (boot 4–7s) + Adaptive DPR + `#lost` fallback |
| [How It's Wired](https://how-its-wired.vercel.app/) | Procedural Three.js + Inline SVG (`svg.traces`) + WOFF2 (~123.5 KB) | `~456–554 KB` (`11` req) | WebGL2 + `.no-webgl` (`3D VIEW UNAVAILABLE`) + `prefers-reduced-motion` |
| [Learn Arduino](https://learn-arduino-red.vercel.app/) | Procedural Three.js + `InstancedMesh` + `CanvasTexture` + Web Audio | `~405 KB` | WebGL2 (4x MSAA); ค้างหน้า boot `>9s` จาก pre-render 16 thumbs |
| [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/) | Isometric/Sequence SVG (929 nodes) + `Noto Sans Mono` (~119.2 KB) | `~313 KB` (`6` req) | ไม่ต้องใช้ WebGL2/COOP+COEP; `<dialog>`, `element.animate()` |
| [Spark to Wheels](https://spark-to-wheels.vercel.app/) | Procedural Three.js + `DataTexture` + Offscreen thumbs + 7 WOFF2 (~160 KB) | `~810 KB` | WebGL2 + `.no-webgl` (`3D VIEW UNAVAILABLE`) |
| [Well-Structured Queries](https://well-structured-queries.vercel.app/) | HTML/CSS DOM + SVG Overlay + WOFF2 (~89.3 KB) | `~245 KB` (`7` req) | ไม่ต้องใช้ WebGL2/WebAudio; `ResizeObserver`, `element.animate()` |

---

## 7. ข้อจำกัดและความมั่นใจของข้อมูล

- **สถานะ License & Author Attribution (`[Observed]` / `[Unknown]`):** 9 จาก 10 เว็บระบุผู้สร้าง `@DilumSanjaya` ชัดเจน ส่วน `fable-rover` ไม่ปรากฏชื่อผู้สร้างในเอกสาร/bundle และยังไม่พบการระบุ Open-Source License ของซอร์สโค้ด/บทเรียนต้นแบบอย่างเป็นทางการ จึงต้องถือว่าห้ามคัดลอกโค้ดและเนื้อหาโดยเด็ดขาด `[Unknown]`
- **ความแตกต่างของตัวเลข Transfer Size ใน `how-its-wired` (`[Observed]`):** รายงาน §E ระบุรวม `~456 KB` แต่ผลรวม Transfer Size รายไฟล์ใน §G.3 ได้ `~554 KB` จึงบันทึกเป็นช่วง `~456–554 KB` เพื่อความโปร่งใส
- **พฤติกรรม WebGL บน Headless vs GPU จริง (`[Observed]` / `[Unknown]`):** `how-its-wired` และ `spark-to-wheels` เข้าโหมด `.no-webgl` ใน headless Chromium และ `learn-arduino` / `electronics-101` ติด boot pre-render 3D thumbnails บน software WebGL จึงยังไม่เห็นเฟรมเรตจริงบน Hardware GPU ในบางฉาก
- **ค่า Default Budget ใน `scripts/check-assets.mjs` (`[Inferred]`):** ตัวเลข `--max-file-kb 1200`, `--max-total-kb 2500`, `--max-font-kb 220` เป็นเกณฑ์สังเคราะห์ที่ตั้งจากค่าสูงสุดที่ตรวจพบจริงใน 10 เว็บต้นแบบ เพื่อใช้แจ้งเตือนก่อนที่โปรเจกต์ใหม่จะหนักเกินมาตรฐาน
