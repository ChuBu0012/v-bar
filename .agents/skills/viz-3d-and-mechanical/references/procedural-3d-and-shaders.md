# Procedural 3D Assembly, Dual Viewport & Custom Shaders Reference

เอกสารอ้างอิงเชิงเทคนิคสำหรับสร้างฉาก 3 มิติเชิงวิศวกรรมและกลไกด้วย Three.js (WebGL2) โดยสังเคราะห์แนวทางจากเว็บต้นแบบ `spark-to-wheels`, `fable-rover`, `how-its-wired` และ `visualization-taxonomy.md` `[Observed]`

> **หมายเหตุด้านความมั่นใจ**: แท็ก `[Observed]` อ้างอิงจากพฤติกรรม/โครงสร้างที่ตรวจพบจริงในรายงานวิเคราะห์และ bundle ของเว็บต้นแบบ (หมายเหตุ: `spark-to-wheels` และ `how-its-wired` ติด `.no-webgl` ในภาพนิ่ง headless จึงอ้างอิงโครงสร้าง 3D จาก JS bundle เป็นหลัก `[Observed]` ส่วนภาพเรนเดอร์จริงบน GPU ของสองเว็บนั้นเป็น `[Unknown]`), `[Inferred]` คือแนวทางออกแบบซ้ำที่สังเคราะห์ขึ้น, และ `[Unknown]` คือส่วนที่ยังไม่สามารถยืนยันจากหลักฐานได้

---

## 1. Procedural Three.js Assembly (ไม่พึ่ง `.glb`/`.gltf`)

เว็บต้นแบบทั้ง 3 แห่งไม่โหลดไฟล์โมเดล `.glb`/`.gltf` หรือ texture ภายนอกเลย แต่ประกอบชิ้นส่วนด้วยโค้ด Three.js 100% เพื่อลดขนาด transfer (~276–810 KB รวมทั้งแอป) และเชื่อมชิ้นส่วนเข้ากับตัวแปรจลนศาสตร์ได้โดยตรง `[Observed]`

### การจับคู่ Geometry กับชิ้นส่วนเครื่องกล

| ประเภทชิ้นส่วน | Three.js Geometry ที่แนะนำ | ตัวอย่างการใช้งานจริงที่พบ |
|---|---|---|
| **แกนเพลา, ล้อ, ลูกสูบ, บูช** | `CylinderGeometry`, `LatheGeometry` | ลูกสูบ-เพลาข้อเหวี่ยง, ดุมล้อ Rover, หลอดไฟ `[Observed]` |
| **เฟือง, ตัวยึด, เสื้อสูบผ่าซีก** | `Shape` + `ExtrudeGeometry` | เฟืองดอกจอก, ตัวถังแบบมีช่องเปิด cutaway `[Observed]` |
| **ท่อเชื้อเพลิง, สายไฟ, คอยล์สปริง** | `CatmullRomCurve3` + `TubeGeometry` | สาย Live/Neutral/Earth และท่อร่วม `[Observed]` |
| **ชิ้นส่วนซ้ำจำนวนมาก** | `InstancedMesh` | ก้อนหิน (`fable-rover`), น็อต/ซี่ล้อ, อนุภาคกระแสไฟ `[Observed]` |
| **เส้นขอบแบบเขียนแบบ (`LINE`/`X-RAY`)** | `EdgesGeometry` + `LineSegments` | ขอบเส้นคู่ขนานกับทุก mesh เพื่อสลับโหมดเขียนแบบ `[Observed]` |

### โครงสร้าง Part Metadata & Material Mode Table

การรองรับหลายโหมด (`SHADED`, `LINE`, `X-RAY`) และการแยกชิ้นส่วน (`EXPLODE`) ทำได้สะอาดเมื่อเก็บตาราง metadata คู่กับ `Object3D` ของแต่ละชิ้นส่วน `[Observed]` `[Inferred]`:

- **Flag `isInterior`**: แยกชิ้นส่วนภายใน (เช่น ไส้ปฏิกรณ์, เพลาด้านใน) ออกจากเปลือกนอก (`chassis`, `housing`) เพื่อซ่อนในโหมดปกติหรือสลับแสดงผลด้วย `depthTest: false` และ `renderOrder` สูงเมื่อเข้าโหมด `X-RAY` `[Observed]`
- **Parallel `LineSegments`**: สร้าง `EdgesGeometry(mesh.geometry, thresholdAngle)` แปะเป็น child ของ mesh เดียวกัน แล้วใช้ material table สลับ visibility/opacity ของ `Mesh` และ `LineSegments` ตามโหมด:
  - `SHADED`: เปิด `MeshStandardMaterial` + ซ่อนหรือจางเส้นขอบ `[Observed]` `[Inferred]`
  - `LINE`: ซ่อนสีทึบ (หรือใส่สีพื้นกระดาษเขียนแบบ) + เปิด `LineSegments` สีหมึกเข้ม `[Observed]` `[Inferred]`
  - `X-RAY`: ลด opacity เปลือกนอก (`transparent: true, depthWrite: false`) + เปิดชิ้นส่วน `isInterior` ด้วยสีเน้น (เช่น ส้ม `#e65c2b`) และ `depthTest: false` `[Observed]` `[Inferred]`

> **กรณีทดแทนเมื่อไม่มีเวลาปั้นโค้ด Procedural ทั้งหมด**: สามารถปั้น low-poly modular mesh ใน Blender โดยตั้งชื่อ node ให้ตรงกัน (เช่น `housing`, `interior_core`, `wheel_fl`) แล้ว export เป็น `.glb` จากนั้นใช้ `EdgesGeometry` สร้างเส้นขอบทับใน Three.js ได้ผลลัพธ์ใกล้เคียงกัน `[Inferred]`

---

## 2. Exploded View Lerp & Reduced Motion

การแยกชิ้นส่วน (`EXPLODE`) ใน `fable-rover` ใช้หลักการกำหนดเวกเตอร์ชดเชย (`explodeOffset`) ให้แต่ละชิ้นส่วนย่อยแล้ว interpolate ค่าปัจจัย `explodeCurrent ∈ [0, 1]` แบบ smooth lerp ใน render loop `[Observed]` `[Inferred]`

```js
// Conceptual Explode Lerp (เขียนใหม่สำหรับ Stage loop)
const speed = prefersReducedMotion ? 1 : Math.min(1, dt * 8);
explodeCurrent += (explodeTarget - explodeCurrent) * speed;

for (const part of assemblyParts) {
  part.group.position
    .copy(part.basePosition)
    .addScaledVector(part.explodeOffset, explodeCurrent);
}
```

### แนวทางปฏิบัติที่ดี
1. **Explosion Axis**: กำหนด `explodeOffset` ให้พุ่งออกจากจุดศูนย์กลางของกลุ่มย่อย (radial หรือ axial เช่น ฝาครอบขึ้น `+Y`, แกนเพลาออก `+Z/-Z`, ล้อออก `±X`) เพื่อไม่ให้ชิ้นส่วนวิ่งชนกันเอง `[Inferred]`
2. **`prefers-reduced-motion`**: เมื่อผู้ใช้เปิดลดการเคลื่อนไหว ให้ตั้งค่า interpolation เป็น snap ทันที (หรือเกือบทันที) เช่นเดียวกับที่พบใน `spark-to-wheels` และ `how-its-wired` `[Observed]`
3. **Sync กับ Callout Anchor**: ต้องใช้ `part.anchorMesh.getWorldPosition(worldPos)` หลังอัปเดต `position` (หรือ `updateMatrixWorld`) เพื่อให้อัปเดตตำแหน่งเส้น leader ตรงกับชิ้นส่วนที่ถูก explode ออกมา `[Inferred]`

---

## 3. Callout 3D-to-2D Projection & SVG Leader Lines

ทั้ง `spark-to-wheels`, `fable-rover` และ `how-its-wired` ใช้ระบบ **Hybrid WebGL + SVG/DOM Overlay** เพื่อวาดป้ายชื่อที่ตัวอักษรคมชัดระดับ native font และทำ accessibility (`aria-*`, click/hover) ได้เต็มที่ `[Observed]`

### ขั้นตอนการฉายพิกัด (`Vector3.project`)
1. อ่านพิกัดโลกของจุดยึดบนชิ้นส่วน: `anchorWorld.setFromMatrixPosition(anchorNode.matrixWorld)` `[Inferred]`
2. ฉายลง Normalized Device Coordinates (NDC): `ndc.copy(anchorWorld).project(camera)` `[Observed]` `[Inferred]`
3. **Frustum & Behind-Camera Check**: ถ้า `ndc.z > 1` แปลว่าจุดนั้นอยู่ด้านหลังกล้อง — ให้ซ่อน callout และ leader line ทันที `[Inferred]`
4. แปลงเป็นพิกัด SVG/CSS pixel (ใช้ขนาดจาก `ResizeObserver` แทนการเรียก `getBoundingClientRect()` ทุกเฟรมเพื่อกัน layout thrashing):
   - `x = (ndc.x * 0.5 + 0.5) * width`
   - `y = (-ndc.y * 0.5 + 0.5) * height` `[Inferred]`

### สถานะถูกบัง (`.occluded`) และกันป้ายซ้อนทับ
- **Occlusion Check**: ใน `fable-rover` เมื่อจุดยึดถูกตัวรถบัง เส้น leader SVG จะเปลี่ยนเป็นเส้นประ (`.occluded`) `[Observed]` ทำได้โดยยิง `Raycaster` จากตำแหน่งกล้องไปยัง `anchorWorld` หากชน mesh อื่นที่ระยะใกล้กว่าระยะ `camera → anchorWorld` (หัก epsilon เล็กน้อย) ให้ติด class `.occluded` `[Inferred]`
- **2D Collision Avoidance**: เว็บต้นแบบอย่าง `how-its-wired` ใช้ตัวจัดตำแหน่ง 2D เพื่อป้องกันป้าย DOM ทับกันเองและทับ HUD `[Observed]` วิธีเริ่มต้นที่เบาคือวางป้ายด้านซ้าย/ขวาตามตำแหน่ง `x` เทียบศูนย์กลาง แล้ววนปรับ `y` แบบ greedy vertical relaxation ขั้นต่ำ (min gap เช่น `24px`) และวาดเส้นหักข้อศอก `<path d="M ax ay L kx ky L lx ly">` `[Inferred]`

---

## 4. Dual-Renderer (Perspective + Orthographic Tri-View)

ใน `fable-rover` มีหน้าต่าง `ORTHOGRAPHIC // LIVE` (`#mini`) ที่เรนเดอร์มุมฉาย Front, Side, Top แบบเรียลไทม์ควบคู่กับ viewport หลัก (`#gl`) `[Observed]`

### สถาปัตยกรรม Dual Viewport
- **Main Renderer (`#gl`)**: ใช้ `PerspectiveCamera` + `OrbitControls` + Shadow Map + `ACESFilmicToneMapping` + `setScissorTest(true)` สำหรับวาดฉากหลักพร้อมพื้นภูมิประเทศและเอฟเฟกต์ `[Observed]`
- **Secondary Renderer (`#mini`)**: ใช้ `WebGLRenderer` ตัวที่สอง (เบากว่า) ร่วมกับ `OrthographicCamera` 3 ตัว (Front, Side, Top) เรนเดอร์ลง canvas เดียวโดยแบ่งพื้นที่ด้วย `setViewport` และ `setScissor` `[Observed]`
- **การประหยัดงบ GPU**:
  - เรนเดอร์ลง `#mini` เฉพาะกลุ่มวัตถุหลัก (เช่น ตัวรถ) โดยไม่รวม terrain/particles และใช้โหมด `LINE` เพื่อความคมชัดแบบเขียนแบบวิศวกรรม `[Observed]`
  - หากซ่อนการ์ด `#mini` บนหน้าจอมือถือหรือจอเตี้ย (`height <= 800px` หรือ `width <= 999px`) ต้องเช็ก flag ให้ข้ามการเรียก `miniRenderer.render(...)` เพื่อไม่ให้เสีย GPU ฟรี `[Observed]` `[Inferred]`
  - *ข้อควรระวัง WebGL Context Limit*: เบราว์เซอร์มักจำกัดจำนวน active WebGL contexts (~8–16 contexts ต่อแท็บ) — ถ้าต้องมี thumbnail preview จำนวนมาก (แบบ `spark-to-wheels` 32 บท) ให้ใช้ offscreen snapshot หรือ build-time sprite atlas แทนการเปิดหลาย `<canvas>` ค้างไว้ `[Observed]` `[Inferred]`

---

## 5. Custom GLSL (`onBeforeCompile`, Cel/Toon, Ink-Outline)

จาก `visualization-taxonomy.md` และ `fable-rover.md` พบเทคนิค shader สำคัญ 4 แบบที่ใช้ในกลุ่ม 3D Procedural Workbench `[Observed]`:

1. **`onBeforeCompile` Vertex Displacement + Contour Lines (`fwidth()`)**:
   - ใช้ใน `fable-rover` เพื่อดัน vertex ของพื้นภูมิประเทศตามสูตร heightfield และวาดเส้นชั้นความสูง (contour lines) ใน fragment shader ด้วย `fwidth()` เพื่อให้ความหนาเส้นสม่ำเสมอไม่ว่าซูมใกล้หรือไกล `[Observed]`
   - **กฎเหล็ก CPU–GPU Parity**: สมการ `getHeight(x, z)` ใน JS (สำหรับคำนวณล้อสัมผัสพื้นและ A*) ต้องตรงกับใน GLSL 100% หรือคำนวณบน CPU เป็น `Float32Array` แล้วส่งขึ้น GPU ผ่าน `DataTexture` ให้ vertex shader อ่านค่าเดียวกันโดยตรง `[Observed]` `[Inferred]`
2. **Inverted-Hull Outline บน `InstancedMesh`**:
   - `fable-rover` วาดก้อนหินด้วย `InstancedMesh` 2 ชั้นที่แชร์ `instanceMatrix`: ชั้นตัวหินแบบ flat-shaded และชั้น outline ที่ใช้ `side: THREE.BackSide` แล้วดัน vertex ตาม normal ใน `onBeforeCompile` (เช่นขยายออกเล็กน้อยตามแนว normal) ช่วยสร้างขอบหมึกคมโดยไม่เสีย draw call เพิ่มมาก `[Observed]`
3. **Cel / Toon & Normal+Depth Ink-Outline Pass**:
   - กลุ่มเว็บใน taxonomy (`backcountry-101`, `electronics-101`, `learn-arduino`) ใช้ Toon shading ร่วมกับ post-processing Normal+Depth outline (แยก `layers.set(1)` สำหรับเอฟเฟกต์โปร่งใสหรืออนุภาคไม่ให้โดนเส้นขอบหมึก) `[Observed]`
4. **Shader Warm-up & Adaptive DPR Governor**:
   - เรียก `renderer.compileAsync` ล่วงหน้าช่วงโหลดสำหรับโหมด `xray`, `line`, `shaded` (ตรวจ `KHR_parallel_shader_compile`) เพื่อลดอาการค้างเฟรมแรก `[Observed]`
   - ติดตาม frame time หลังโหลด (หลัง grace period เช่น 4 วินาที) หาก frame time สูงเกินเป้า ให้ลด `renderer.setPixelRatio` ลงทีละ `0.25` (ไม่ต่ำกว่า `1`) และปรับเพิ่มกลับเมื่อลื่นต่อเนื่อง 30 เฟรม `[Observed]`

---

## 6. Fallback `.no-webgl` และการกู้คืน Context

ทั้ง `spark-to-wheels` และ `how-its-wired` แสดงให้เห็นความสำคัญของการออกแบบ **Graceful Degradation** เมื่อเบราว์เซอร์ปิด WebGL หรือเปิดในสภาพแวดล้อมที่ไม่มี GPU acceleration `[Observed]`

### กลไก Fallback ที่ควรมีทุกโปรเจกต์
1. **Initial Probe & Try/Catch**: ครอบการสร้าง `new THREE.WebGLRenderer({ canvas, antialias: true })` ด้วย `try/catch` (และตรวจ `canvas.getContext('webgl2')` ก่อน) `[Observed]` `[Inferred]`
2. **Toggle Class `.no-webgl`**:
   - เมื่อ init ล้มเหลว ให้เพิ่ม class `.no-webgl` ที่ stage container (หรือ `<html>`)
   - ซ่อน `<canvas>` และ floating 3D-only buttons (เช่น `Labels`, `Play/Pause` 3D)
   - แสดงการ์ด fallback (`3D VIEW UNAVAILABLE`) พร้อมข้อความอธิบายสั้นๆ และยังคงเปิดให้ใช้งานแผงเนื้อหา, รายการชิ้นส่วน (`KEY PARTS`), และแผนภาพ SVG 2D / Controls ได้ตามปกติ `[Observed]`
3. **Runtime Context Loss (`webglcontextlost`)**:
   - ผูก `canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ... })` เพื่อหยุด `requestAnimationFrame` และแสดง modal แจ้งเตือน (แบบ `#lost` ใน `fable-rover`) รวมถึงรองรับ `webglcontextrestored` หากต้องการกู้คืน `[Observed]` `[Inferred]`
