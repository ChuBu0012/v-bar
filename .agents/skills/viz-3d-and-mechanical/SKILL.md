---
name: viz-3d-and-mechanical
description: สร้างระบบแสดงผล 3D เชิงวิศวกรรมและกลไกด้วย Three.js (WebGL2) แบบ Procedural Assembly พร้อม Exploded View, Cutaway/X-Ray, 3D-to-2D Callout Leader Lines, Dual Viewport (Perspective + Orthographic Tri-View), Custom Shaders และ .no-webgl Fallback ใช้เมื่อผู้ใช้ขอสร้าง ฉาก 3D, โมเดลกลไก, เครื่องยนต์, ระบบส่งกำลัง, rover/vehicle, exploded view, dual viewport, WebGL cutaway, 3D callout labels หรือ interactive 3D engineering blueprint ที่ไม่ต้องพึ่งไฟล์ .glb/.gltf ภายนอก
---

# Viz: 3D Procedural & Mechanical Systems

Skill สำหรับออกแบบและสร้าง **Procedural 3D Mechanical / Engineering Stage** บน WebGL2 (Three.js) ที่เชื่อมโมเดล 3 มิติเข้ากับโหมดผ่าซีก (`X-RAY` / `LINE`), การแยกชิ้นส่วน (`EXPLODE`), เส้นชี้ชิ้นส่วน (`3D-to-2D Callout Leaders`), มุมมองคู่ (`Dual Viewport`), และแผนภาพสำรองเมื่อเบราว์เซอร์ไม่รองรับ WebGL (`.no-webgl`) `[Observed]`

> เอกสารเทคนิคเชิงลึกดูที่ [`references/procedural-3d-and-shaders.md`](references/procedural-3d-and-shaders.md) และไฟล์เริ่มต้นดูที่ [`templates/procedural-exploded-stage.js`](templates/procedural-exploded-stage.js)

## เมื่อไหร่ควรใช้ / ไม่ควรใช้

### ควรใช้เมื่อ
- ต้องการแสดงโครงสร้างกายภาพและการเคลื่อนที่สัมพันธ์ทางจลนศาสตร์ (kinematics) ของเครื่องจักร เครื่องยนต์ ระบบไฟฟ้า 3 มิติ หรือยานสำรวจ (`rover/vehicle`) ที่หมุนซูมสำรวจได้ทุกมุม `[Observed]`
- ต้องการฟีเจอร์วิศวกรรม: `EXPLODE` แยกชิ้นส่วน, `SHADED` / `LINE` / `X-RAY` โหมดผ่าซีกเห็นโครงสร้างภายใน, `Raycaster` คลิกตรวจชิ้นส่วน, หรือ `Orthographic Tri-View` (Front / Side / Top) คู่กับมุมมองหลัก `[Observed]`
- ไม่มีไฟล์ `.glb`/`.gltf` จากศิลปิน 3D และต้องการสร้างโมเดลจาก **Procedural Geometry** (`Box`, `Cylinder`, `ExtrudeGeometry`, `LatheGeometry`, `TubeGeometry`, `InstancedMesh`) เพื่อคุมขนาด bundle ให้เล็กและแก้รูปทรงด้วยพารามิเตอร์ได้ `[Observed]` `[Inferred]`

### ไม่ควรใช้เมื่อ
- งานเป็นแผนภาพ 2 มิติล้วน, sequence diagram, ผังเครือข่าย 2.5D isometric, หรือกราฟเวลา/ตารางความจริงที่ไม่จำเป็นต้องหมุนสำรวจ 3 มิติ — ให้ใช้ `Inline SVG` หรือ `HTML5 Canvas 2D` เพื่อลดภาระ GPU และ bundle (~150–317 KB สำหรับ Three.js + shader warm-up) `[Observed]`
- งานต้องแสดงโมเดลออร์แกนิกความละเอียดสูง (เช่น ตัวละคร สัตว์ สแกน 3D) ที่ปั้นด้วยโค้ดคณิตศาสตร์ไม่คุ้ม — ให้ปั้น `.glb` (Draco/Meshopt) แล้วใช้เพียงระบบ stage, callouts และ fallback จาก skill นี้ `[Inferred]`
- อุปกรณ์เป้าหมายปิด WebGL และไม่ต้องการแสดงเนื้อหา 2D สำรอง (ในกรณีนี้ควรเริ่มจาก 2D SVG/Canvas ก่อน แล้วค่อยเพิ่ม 3D เป็น progressive layer) `[Inferred]`

## ขั้นตอนทำงาน

1. **วาง WebGL Boundary & `.no-webgl` Fallback ก่อนสร้างฉาก**
   - ตรวจความพร้อมของ WebGL2 และดักจับ `try { new THREE.WebGLRenderer(...) }` พร้อม `webglcontextlost` `[Observed]`
   - หากล้มเหลว ให้ใส่ class `.no-webgl` ที่ stage container เพื่อซ่อน `<canvas>` และเปิดการ์ดแจ้งเตือน (เช่น `3D VIEW UNAVAILABLE`) โดยยังให้แท็บเนื้อหา 2D SVG/Canvas และตัวควบคุมใช้งานต่อได้ครบ `[Observed]`
2. **ออกแบบ Part Hierarchy และ Procedural Geometry Kit**
   - แยกกลุ่มชิ้นส่วนเป็น tree ที่ชัดเจน (เช่น `housing`, `shaft`, `interior`, `wheels`, `attachments`) และกำหนด `userData`: `partId`, `label`, `explodeOffset`, `anchorLocal`, และ `isInterior` `[Observed]` `[Inferred]`
   - สร้างทรงเรขาคณิตด้วย Three.js primitives, `LatheGeometry` (ชิ้นส่วนกลึงสมมาตร), `ExtrudeGeometry` (เฟือง/โครง), `TubeGeometry` + `CatmullRomCurve3` (ท่อ/สายไฟ) และ `InstancedMesh` (น็อต/หิน/อนุภาค) `[Observed]`
   - สร้าง `EdgesGeometry` -> `LineSegments` คู่ขนานกับทุก mesh เพื่อให้สลับโหมด `SHADED` / `LINE` / `X-RAY` ได้ทันที (ชิ้นส่วน `isInterior` ตั้ง `depthTest: false`, `renderOrder` สูงเมื่อเข้าโหมด `X-RAY`) `[Observed]`
3. **ตั้งค่าระบบ Exploded View และ Kinematics**
   - ควบคุม `explodeTarget` (0..1) ผ่านปุ่ม/slider แล้ว `lerp` ค่า `explodeCurrent` ใน `requestAnimationFrame` โดยตั้งตำแหน่งแต่ละชิ้นเป็น `basePos + explodeOffset * explodeCurrent` `[Observed]` `[Inferred]`
   - หากผู้ใช้เปิด `prefers-reduced-motion` ให้ปรับการเปลี่ยนมุมกล้องและค่า `explodeCurrent` เป็นแบบ snap ทันทีหรือใกล้เคียงทันที `[Observed]`
   - หากมีภูมิประเทศหรือพื้นผิว dynamic ให้คำนวณ heightfield จากฟังก์ชัน/ตารางเดียวกันทั้ง CPU (kinematics) และ GPU (`onBeforeCompile` / `DataTexture`) เพื่อกันล้อลอยหรือจม `[Observed]` `[Inferred]`
4. **เชื่อม 3D-to-2D Callout Pins & SVG Leader Lines**
   - ใช้ `anchorWorld.project(camera)` แปลงเป็นพิกัดหน้าจอ `(x, y)` ทุกเฟรมที่กล้องหรือชิ้นส่วนขยับ เพื่ออัปเดต `<svg>` `<path>` + `<circle>` และป้าย DOM `[Observed]`
   - ตรวจจุดที่อยู่หลังกล้อง (`ndc.z > 1`) และทำ raycast/occlusion check เพื่อสลับเส้นประ `.occluded` เมื่อจุดยึดถูกตัวถังบัง รวมถึงแยก collision 2D ไม่ให้ป้ายซ้อนทับกัน `[Observed]` `[Inferred]`
5. **เพิ่ม Dual Viewport, Custom Shaders และ Performance Governor (ถ้าต้องการ)**
   - สำหรับแบบเขียนแบบวิศวกรรม ให้เพิ่ม secondary `WebGLRenderer` (หรือ viewport pass) เรนเดอร์ 3 `OrthographicCamera` (Front, Side, Top) ผ่าน `setViewport` + `setScissor` และซ่อนอัตโนมัติบนจอเล็ก/เตี้ย `[Observed]`
   - ใช้ `onBeforeCompile` สำหรับเส้น contour (`fwidth()`), Inverted-Hull `BackSide` บน `InstancedMesh` หรือ Normal+Depth outline สำหรับสไตล์ลายเส้นหมึก `[Observed]`
   - รัน `renderer.compileAsync` ช่วง boot warm-up (เช็ก `KHR_parallel_shader_compile`) และใช้ Adaptive DPR Governor ลด/เพิ่ม `devicePixelRatio` ตาม frame time `[Observed]`

## สิ่งที่ต้องเตรียม

- **Library หลัก**: `three` (ES Module, tree-shakeable) — ไม่มี dependency บังคับอื่น ใช้ Vanilla DOM + SVG ได้โดยตรง `[Observed]`
- **โหมดไม่มี `.glb`/`.gltf`**: เตรียม spec มิติเชิงกลคร่าวๆ (รัศมี ความยาว จำนวนซี่เฟือง จุดหมุน pivot ทิศทางการระเบิด `explodeOffset`) เพื่อประกอบจาก Procedural Primitives ใน `templates/procedural-exploded-stage.js` `[Inferred]`
- **ฟอนต์และโทนเขียนแบบ (แนะนำ)**: ฟอนต์ monospace (`IBM Plex Mono` หรือ `JetBrains Mono`) สำหรับค่า telemetry/สเปก และพื้นหลังโทน warm paper / blueprint พร้อม token สีขอบหมึกและสีเน้น `[Observed]`
- **Browser Requirement**: WebGL2 (จำเป็นสำหรับ shader/instancing สมัยใหม่) พร้อมชุด 2D SVG/Canvas fallback สำหรับเครื่องที่ปิด hardware acceleration `[Observed]`

## ข้อผิดพลาดที่พบบ่อย

1. **ไม่ทำ `.no-webgl` Fallback ทำให้ทั้งหน้าพัง**: เมื่อ WebGL initialize ไม่สำเร็จหรือเกิด `webglcontextlost` หากไม่จับ exception แอปจะค้างที่ preloader หรือหน้าขาวแทนที่จะเปิดให้ใช้งานเนื้อหาและ 2D schematics ต่อได้ `[Observed]`
2. **CPU–GPU Heightfield ไม่ตรงกัน (Parity Drift)**: เขียนสูตรภูมิประเทศใน GLSL `onBeforeCompile` แยกจากฟังก์ชัน JS ที่คำนวณการสัมผัสพื้น ทำให้ล้อรถลอยเหนือพื้นหรือจมดิน `[Observed]` `[Inferred]`
3. **Shader Compilation Freeze ตอนกดสลับโหมด**: ไม่ได้ warm-up โหมด `SHADED` / `LINE` / `X-RAY` ล่วงหน้าด้วย `compileAsync` ทำให้จอกระตุกหลายวินาทีเมื่อผู้ใช้คลิกเปลี่ยนโหมดครั้งแรก `[Observed]`
4. **DOM Layout Thrashing ในลูป 3D Callouts**: อ่าน `getBoundingClientRect()` ของ container ทุกเฟรมใน `rAF` แทนการใช้ขนาดจาก `ResizeObserver` หรืออัปเดตเฉพาะเมื่อ matrix กล้อง/วัตถุเปลี่ยน `[Inferred]`
5. **Secondary Ortho Viewport กินเฟรมเรตบนจอเล็ก**: เปิด renderer ที่ 2 ตลอดเวลาแม้บนมือถือหรือจอเตี้ย (`height <= 800px`) แทนที่จะซ่อนและหยุด render loop เมื่อ container ถูกซ่อน `[Observed]` `[Inferred]`

## เกณฑ์ตรวจว่างานเสร็จ

- [ ] เว็บโหลดขึ้นได้สมบูรณ์ทั้งกรณีมี WebGL2 และกรณีปิด WebGL (แสดง `.no-webgl` fallback card ชัดเจนโดย UI ที่เหลือยังใช้งานได้) `[Observed]`
- [ ] ชิ้นส่วน 3D ทุกชิ้นประกอบกันเป็น hierarchy ที่มี `partId`, หมุน/ซูม/รีเซ็ตมุมมองได้ลื่น และไม่มี console error หรือ WebGL shader compile warning
- [ ] ตัวควบคุม `EXPLODE` เลื่อนแยกและหุบชิ้นส่วนได้ตามแกนที่กำหนด พร้อมรองรับ `prefers-reduced-motion` `[Observed]`
- [ ] ป้าย Callout และเส้น leader SVG ชี้ตรงตำแหน่ง anchor บนชิ้นส่วนเมื่อหมุน/ซูมกล้อง และซ่อนอย่างถูกต้องเมื่อจุดยึดหลุดออกนอกระยะหน้ากล้อง `[Observed]` `[Inferred]`
- [ ] มีการเรียก `dispose()` สำหรับ geometries/materials/renderers เมื่อเปลี่ยนบทเรียนหรือ unmount เพื่อป้องกัน memory leak
- [ ] ลิงก์อ้างอิงภายในชี้ตรงกับ [`references/procedural-3d-and-shaders.md`](references/procedural-3d-and-shaders.md) และ [`templates/procedural-exploded-stage.js`](templates/procedural-exploded-stage.js)
