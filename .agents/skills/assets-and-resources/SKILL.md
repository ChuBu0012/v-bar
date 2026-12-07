---
name: assets-and-resources
description: วางแผนทรัพยากร แนวทางทดแทนเมื่อไม่มีไฟล์จริง (procedural fallback), Browser Capability Gates (WebGL2/.no-webgl/boot timeout guard), License/Attribution และ Bundle Budget สำหรับเว็บสอนแบบ Interactive Learning. ใช้เมื่อผู้ใช้ถามเรื่อง เตรียม resource, เตรียม asset, ไม่มีไฟล์โมเดล 3D, ไม่มี GLB, procedural fallback, WebGL2 requirement, license/attribution, หรือ bundle budget ("เตรียม asset ยังไง", "ไม่มีไฟล์ 3D/GLB", "ลดขนาด bundle", "วางแผน resource interactive learning").
---

# Assets & Resources

ใช้สกิลนี้ก่อนลงมือเขียนโค้ดโปรเจกต์ Interactive Learning เพื่อวางแผนทรัพยากรทั้งหมดให้ทำงานแบบ Zero-Backend Static SPA ได้เบา เร็ว และมี Fallback รองรับเมื่อขาดไฟล์ 3D/Textures/Audio/Dataset หรือเปิดบนเครื่องที่ปิด WebGL2 โดยอ้างอิงหลักฐานจริงจากเว็บต้นแบบ 10 แห่ง (`[Observed]` / `[Inferred]` / `[Unknown]`)

## เมื่อไหร่ควรใช้ / ไม่ควรใช้

### ควรใช้เมื่อ
- ต้องการวางแผน **เตรียม resource / เตรียม asset** ก่อนเริ่มสร้างโปรเจกต์สอนโต้ตอบ 2D/Isometric หรือ 3D WebGL2
- **ไม่มีไฟล์โมเดล 3D (`.glb`/`.gltf`)**, ไม่มีไฟล์เสียง, ไม่มีรูป texture หรือไม่มี dataset จริง และต้องการใช้ **procedural fallback** (จาก 10 เว็บต้นแบบ ใช้ Procedural 3D ล้วน `6/6` และไม่พึ่งไฟล์ `.glb` เลย `0/10` `[Observed]`)
- ต้องออกแบบ **WebGL2 requirement** คู่กับ `.no-webgl` graceful fallback และ **Boot Preloader Timeout Guard** เพื่อกันหน้าเว็บค้างตอนเปิด
- ต้องคุม **bundle budget** (ช่วงที่พบจริง `~245 KB – 1.7 MB` transfer, `6–11` requests `[Observed]`), ตรวจ **license/attribution** และสแกนไม่ให้มี external CDN หรือ API key หลุดก่อน deploy

### ไม่ควรใช้เมื่อ
- ต้องการออกแบบเนื้อหาบทเรียน, ลำดับ step, หรือ routing/i18n (ให้ใช้ `lesson-architecture`)
- ต้องการเขียน shader, 3D geometry detail, หรือ graph/circuit engine เชิงลึกเฉพาะโดเมน (ให้ใช้ร่วมกับสกิลสาย Visualization และทำ pre-flight plan นี้ก่อนเริ่ม)
- เป็นแอปที่จำเป็นต้องโหลด CAD ระดับภาพยนตร์/BIM ขนาดหลายสิบ MB หรือรัน backend inference/database สด

---

## ขั้นตอนทำงาน

1. **ประเมินประเภทโปรเจกต์และงบประมาณเริ่มต้น (Budget Baseline)**
   - จัดประเภทงานตาม 4 กลุ่มจากหลักฐาน: 2D/Isometric (`~245–313 KB`), 3D Mechanical/Circuits (`~276–556 KB`), หรือ 3D Heavy + Pre-baked Atlas (`~810 KB–1.7 MB`) `[Observed]`
   - ยืนยันหลักการ **Zero External Runtime API/Keys (`0/10`)** และ **Zero WASM/Workers/COOP+COEP (`0/10`)** เว้นแต่มีเหตุผลจำเป็นเฉพาะทาง `[Observed]`

2. **จับคู่ Asset ที่ขาดกับ Procedural Fallback**
   - เปิดดูคู่มือเต็มใน [`references/procedural-fallbacks-and-budgets.md`](references/procedural-fallbacks-and-budgets.md) เพื่อเลือกเทคนิคทดแทนรายหมวด:
     - **ไม่มี `.glb`/`.gltf`**: สร้าง Procedural Geometry Factory (`Box`/`Cylinder`/`Lathe`/`Extrude`/`TubeGeometry`) คืน `{ group, anchors, hitboxes }` `[Observed]` `[Inferred]`
     - **วัตถุซ้ำจำนวนมาก (หิน/พิน/อนุภาค)**: ใช้ `THREE.InstancedMesh` + custom shader แทนการสร้าง Mesh แยก `[Observed]`
     - **Textures/Grain**: วาดลง `CanvasTexture`/`DataTexture` และใช้ Inline SVG `<feTurbulence>` data URI (`0 B` network) `[Observed]`
     - **Thumbnails จำนวนมาก**: ใช้ **Pre-baked Sprite Atlas WebP** (`backcountry-101`) แทนการเรนเดอร์ 3D บน main thread ตอน boot (`learn-arduino` ค้าง `>9s`, `electronics-101` ชน timeout `20s` `[Observed]`)
     - **Audio / Dataset / Icons / Fonts**: ใช้ Web Audio API (`OscillatorNode` + `GainNode`), Synthetic Dataset (RFC 5737 IPs / State Machine), Inline SVG Symbols, และ Self-hosted OFL-1.1 `.woff2` `[Observed]` `[Inferred]`

3. **กำหนด Browser Capability Gates & Boot Resilience**
   - แยก Boundary ระหว่าง WebGL2 Canvas กับ 2D Narrative/Schematic UI เพื่อเข้าโหมด `.no-webgl` (`3D VIEW UNAVAILABLE`) ได้เมื่อ WebGL ล้มเหลว (`how-its-wired`, `spark-to-wheels` `[Observed]`)
   - ใส่ **Boot Preloader Timeout Guard** (`8–20s`), `KHR_parallel_shader_compile` + `compileAsync`, `MessageChannel` time-slicing (`6–12 ms/frame`), LRU Cache `.dispose()` และ Adaptive DPR (`0.25` step) `[Observed]` `[Inferred]`

4. **กรอก Pre-flight Plan และตรวจสอบลิขสิทธิ์ (License & Attribution)**
   - คัดลอก [`templates/resource-checklist-template.md`](templates/resource-checklist-template.md) ไปกรอกแผน Asset, Fallback, Budgets และ Notice ลิขสิทธิ์สำหรับโปรเจกต์
   - ยึดกฎ Attribution: 9/10 เว็บต้นแบบระบุ `@DilumSanjaya` ส่วน `fable-rover` ไม่ปรากฏชื่อผู้สร้าง และสถานะ Open-Source License ของซอร์สโค้ดต้นแบบยังเป็น `[Unknown]` `[Observed]` / `[Unknown]` — **ห้ามคัดลอกโค้ด/เนื้อหา/asset ต้นแบบ** ใช้ได้เฉพาะแนวคิดสถาปัตยกรรมและระบุแหล่งแรงบันดาลใจ `[Inferred]`

5. **สแกนตรวจโปรเจกต์ก่อน Build/Deploy ด้วย Script**
   - รันสคริปต์ zero-dependency [`scripts/check-assets.mjs`](scripts/check-assets.mjs) ตรวจขนาดไฟล์เดี่ยว, งบรวม, งบฟอนต์, external CDN URLs และ API keys ที่อาจหลุดปนมา

---

## สิ่งที่ต้องเตรียม

- **รายการทรัพยากรเป้าหมาย**: ระบุสิ่งที่จำเป็นในบทเรียน (โมเดล 3D, ลายพื้นผิว, เสียง, ข้อมูลจำลอง, ฟอนต์, ไอคอน) เพื่อตัดสินใจว่าจะสร้างแบบ Procedural หรือ Pre-bake
- **Self-Hosted Open-Source Fonts (`.woff2`)**: เลือกตระกูล OFL-1.1 (เช่น `Inter`, `JetBrains Mono`, `IBM Plex Mono`, `Barlow`, `Asap`, `Sofia Sans`, `Noto Sans Mono`) พร้อม subset ให้ไม่เกินงบ (`~41–211 KB` `[Observed]`)
- **Runtime สำหรับสคริปต์ตรวจ**: Node.js `>= 18` สำหรับรัน `scripts/check-assets.mjs` (ไม่ต้องติดตั้ง npm package เพิ่ม)
- **Browser เป้าหมาย**: Modern Browser ที่รองรับ ES Modules, SVG 1.1+, `ResizeObserver`, `localStorage`, และ WebGL2 (สำหรับงาน 3D โดยต้องมี `.no-webgl` fallback เสมอ) `[Observed]`

---

## ข้อผิดพลาดที่พบบ่อย

- **Pre-render 3D Thumbnails บน Main Thread ตอน Boot**: ทำให้หน้าค้าง `"DRAWING THE LESSONS"` `9–20+ วินาที` บน Software GPU/Headless (`learn-arduino`, `electronics-101` `[Observed]`) → *ทางแก้*: Pre-bake เป็น WebP Sprite Atlas ตอน build แล้ว slice ด้วย Canvas 2D (`backcountry-101` `[Observed]`)
- **ไม่มี `.no-webgl` Boundary**: ปล่อยให้ `new THREE.WebGLRenderer()` throw error จนแอปขาวทั้งหน้าแทนที่จะ fallback ไปแสดง 2D SVG Schematic (`how-its-wired`, `spark-to-wheels` `[Observed]`)
- **ลืม `.dispose()` และ Adaptive DPR**: สลับบทเรียน 3D หลายครั้งแล้ว GPU memory รั่ว หรือ frame rate ตกจนกราฟ/ODE solver (`dt`) แกว่ง `[Observed]` `[Inferred]`
- **ดึง Google Fonts / CDN Script / `.env` เข้า Build**: เพิ่ม external network failures และเสี่ยงทำ API key หลุดเข้า static bundle (`[Observed]` 10/10 เว็บต้นแบบ self-host 100%)
- **พึ่ง `html.compact` CSS Media Query อย่างเดียวโดยไม่เทส**: กรณี `how-its-wired` ที่ `@media (width<=600px)` ไม่สลับเข้า compact mode ในบาง viewport `[Observed]`

---

## เกณฑ์ตรวจว่างานเสร็จ

- [ ] กรอก [`templates/resource-checklist-template.md`](templates/resource-checklist-template.md) ครบทุกหมวด Resource, Fallback, Capability Gate และ Attribution
- [ ] มีแผนทดแทนชัดเจนสำหรับทุก asset ที่ไม่มีไฟล์จริง (0 external `.glb`/CDN dependencies เว้นแต่ระบุเหตุผลและผ่าน review)
- [ ] ระบุ `.no-webgl` fallback (ถ้าเป็น 3D), Boot Timeout Guard, และ `prefers-reduced-motion` ในแผนสถาปัตยกรรม
- [ ] รัน `node scripts/check-assets.mjs --self-test` ผ่าน และรันสแกนโฟลเดอร์โปรเจกต์ (`--dir <path>`) ได้ผล `PASS` (exit code `0`)
