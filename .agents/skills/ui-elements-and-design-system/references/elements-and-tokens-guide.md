# คู่มือองค์ประกอบ UI และระบบ Design Tokens (Elements & Design Tokens Guide)

เอกสารอ้างอิงฉบับนี้สังเคราะห์รูปแบบ UI Elements, ระบบสี, Typography, ความหนาแน่นของเลย์เอาต์, การจัดการแอนิเมชัน และมาตรฐาน Accessibility จากเว็บ Interactive Learning ต้นแบบทั้ง 10 แห่ง (`[Observed]` / `[Inferred]` / `[Unknown]`) เพื่อใช้คู่กับ [`../templates/interactive-workbench.css`](../templates/interactive-workbench.css)

> [!NOTE]
> **คำอธิบายป้ายความมั่นใจ**
> - `[Observed]` พฤติกรรมหรือค่าที่ตรวจพบจริงในรายงานวิเคราะห์ 10 เว็บต้นแบบ (`analysis/sites/*`)
> - `[Inferred]` แนวทางการออกแบบหรือข้อสรุปเชิงวิศวกรรมที่กลั่นกรองขึ้นใหม่จากการสังเคราะห์ข้ามเว็บ
> - `[Unknown]` ส่วนที่ยังไม่มีหลักฐานยืนยันใน runtime หรือยังไม่เปิดใช้งานในเว็บต้นแบบ

---

## 1. Common Patterns (C1–C10) vs Domain-Specific Elements (D1–D12)

### 1.1 องค์ประกอบร่วมข้ามโดเมน (Common Patterns C1–C10)

| รหัส | องค์ประกอบ | พฤติกรรม State & Event หลัก | เมื่อไหร่ควรใช้ |
|---|---|---|---|
| **C1** | **Multi-Pane Workbench & Mobile Drawers** | Desktop แบ่ง 2–3 คอลัมน์; Mobile ยุบ Sidebar เป็น Slide Drawer หรือ Bottom Tab Bar + Sticky Footer โดยใช้ `ResizeObserver` หรือ Media Query สลับ `data-layout` / `.is-stacked` `[Observed]` | ทุกเว็บ Interactive Learning ที่ต้องแสดง Stage คู่กับคำอธิบายและสารบัญ `[Inferred]` |
| **C2** | **Step Bar / Timeline & Playback Bar** | แสดงขั้น `1..N`, สถานะ `visited`/`active`, ปุ่ม `Play/Pause`, `Replay`, `Back/Next`, สปีด (`0.5×–2×`), ซิงค์ URL/State `[Observed]` | บทเรียนโหมด `step-through` หรือโหมด `STEPS` tab `[Observed]` |
| **C3** | **Command Search Modal (`⌘K` / `/`)** | กรองบทเรียน/หมวด/step แบบ real-time; hover บนรายการสามารถ trigger preload chunk ล่วงหน้าได้ (`backcountry-101`) `[Observed]` | คลังบทเรียนขนาดกลาง–ใหญ่ (> 12–15 บท) `[Inferred]` |
| **C4** | **Theme Switcher & View Transitions** | สลับ `data-theme="dark"` / `light-dark()`, อัปเดต `<meta name="theme-color">`, เก็บลง `localStorage`; `protocol-explorer` ใช้ `document.startViewTransition` ทำ circular reveal (ข้ามเมื่อ reduced-motion) `[Observed]` | แพลตฟอร์มที่ต้องอ่านโค้ด/ตาราง/กราฟนาน หรือใช้งานในที่แสงน้อย `[Inferred]` |
| **C5** | **Lazy-Loaded i18n Switcher (+ RTL)** | Popover/Dropdown เลือกภาษา โหลด locale chunk แบบ `import()`, ตั้ง `<html dir="rtl">` สำหรับ `ar`/`he` `[Observed]` | เว็บที่รองรับหลายภาษาโดยไม่เพิ่มขนาด initial bundle `[Inferred]` |
| **C6** | **Inline Parameter Scrubbers & Part Controls** | ชุด control แบบ declarative (`choice`, `toggle`, `swatch`, `range`, `knob`, `press`, `button.param[data-param]`) ยิง callback อัปเดต simulation + 3D + 2D ทันที `[Observed]` | โหมด `what-if` หรือ `engineering-sandbox` ที่ให้ผู้เรียนทดลองปรับตัวแปรอย่างปลอดภัย `[Observed]` |
| **C7** | **3D-to-2D Callout Pins & Leader Lines** | Project พิกัด 3D world anchor ลง 2D screen space ทุกเฟรมใน `rAF`, หลบพื้นที่ HUD (`blockers()`), เปลี่ยนเป็นเส้นประ `.occluded` เมื่อถูกวัตถุบัง (`fable-rover`), คลิกเพื่อโฟกัสกล้อง `[Observed]` | ฉาก 3D/Isometric ที่ต้องชี้ชิ้นส่วนสำคัญโดยไม่รกสายตา `[Inferred]` |
| **C8** | **Modals / X-Ray / Lightbox / Help** | ขยายผังวงจร/SVG Lightbox (`.schem-big`), โหมด X-ray (`See through the parts`), หน้าต่างคู่มือ `#help` `[Observed]` | เนื้อหาที่มีรายละเอียดเล็กมาก เช่น PCB, Breadboard, หรือตารางคีย์ลัด `[Inferred]` |
| **C9** | **WebGL Graceful Degradation & Boot Preloader** | หาก WebGL2 ใช้ไม่ได้ ให้สลับเข้าสถานะ `.no-webgl` (`3D VIEW UNAVAILABLE`) เพื่อใช้ 2D/Tabs ได้ต่อ; `#app.inert = true` ระหว่างโหลดพร้อม fail-safe timeout กันค้าง `[Observed]` | ทุกเว็บที่ใช้ Three.js / WebGL2 `[Inferred]` |
| **C10** | **Brand Header, Progress Counter & Carousel/Tree** | แสดงตัวนับ `0/N` จาก `localStorage`, สารบัญแบบ Accordion Tree หรือ Horizontal Thumbnail Carousel (`Earlier/More lessons`) `[Observed]` | แพลตฟอร์มที่มีบทเรียนต่อเนื่องหลายบท `[Observed]` |

### 1.2 องค์ประกอบเฉพาะโดเมน (Domain-Specific Elements D1–D12)

ใช้เลือกเสริมเฉพาะเมื่อโดเมนของงานต้องการ `[Observed]` / `[Inferred]`:

- **โดเมน Algorithm, SQL & Protocol (`D1`, `D2`, `D3`, `D10`)**:
  - `D1`: Read-only Code/SQL Highlighter พร้อมเลขบรรทัด, execution strip (`.hl-band`), หรือปุ่ม `button.param[data-param]` ฝังในโค้ด และลิ้นชักปรับขนาดได้ (`.grip` Serial Monitor) `[Observed]`
  - `D2`: Packet Flow Table ปล่อยแถวทีละ packet (`data-shown`) + Byte-Level Inspector (Layer Proportion Bar, Field Tree, Hex+ASCII dump) `[Observed]`
  - `D3`: OSI Layer Indicator Bar (`1`–`7`) บน Topbar พร้อม marker เคลื่อนที่ (ซ่อนอัตโนมัติที่ `<1360px`) `[Observed]`
  - `D10`: KPI Metric Strip (`tabular-nums`), What-Changed Diff (`+`, `~`), Checklist ที่ติ๊กอัตโนมัติ, และ Result Set Hover-Sync `[Observed]`
- **โดเมน Electronics & Embedded (`D4`, `D9`)**:
  - `D4`: Interactive SVG Schematic (`<g role="button" class="part is-adjustable">`) + Breadboard X-Ray Modal พร้อมจุดเรืองแสง `.bv-glow` `[Observed]`
  - `D9`: Resizable/Foldable Live Chart Card (`.chart-card` พร้อมปุ่มพับ, มุมลากปรับขนาด, ดับเบิลคลิกคืนขนาด) และ Canvas 2D 60fps สำหรับกราฟจลนศาสตร์ `[Observed]`
- **โดเมน 3D Hardware, Automotive & Terrain (`D5`, `D6`, `D7`, `D8`, `D11`, `D12`)**:
  - `D5`: 3-View Orthographic Mini-Viewport (`#mini`) แบ่ง `FRONT`/`SIDE`/`TOP` ด้วย `setViewport`/`setScissor` (ซ่อนบนมือถือและจอเตี้ย `<=800px`) `[Observed]`
  - `D6`: Drafting Sheet Frame (`#frame` กริด `1–6`/`A–D`), Fold Creases, Dynamic Scalebar 1-2-5 sequence (ใช้ `pointer-events: none` บนกรอบ) `[Observed]`
  - `D7`: Mechanical Controls จำลอง H-Gate, PRNDL Quadrant, Paddle Shifters พร้อม `<output>` readout `[Observed]`
  - `D8`: System Toggles, Terrain Radio Group, Time-of-Day/SOL Control และ Throttle Slider `-100..100` `[Observed]`
  - `D11`: 3D Subject Explorer Card พร้อมป้าย Verdict (`safe` / `caution` / `danger`) + Raycast auto-frame หลบการ์ดขวา `[Observed]`
  - `D12`: 3D Camera Control Dock (Left/Right, Zoom +/-, Compass needle หมุนตาม azimuth, Top-down, Turntable) `[Observed]`

> **หมายเหตุด้านประสิทธิภาพ Thumbnail Boot (`[Observed]` / `[Inferred]`)**: ใน `electronics-101` (68 บท) และ `learn-arduino` (16 บท) การ pre-render 3D thumbnails แบบ synchronous ตอน boot ทำให้เครื่องไร้ GPU ค้าง 9–22 วินาที — แนวทางที่ดีกว่าคือใช้ **Pre-baked WebP Sprite Atlas + Canvas2D Slicer** แบบ `backcountry-101` `[Observed]` `[Inferred]`

---

## 2. Typography Pairing (Sans + Mono & Technical Sheet)

จากการสำรวจทั้ง 10 เว็บ พบการจัดคู่ฟอนต์ **3 Archetypes** `[Observed]`:

1. **Triad (Condensed Display + Humanist Sans + Mono)** — เช่น `Barlow Condensed` + `Barlow` + `JetBrains Mono` (`electronics-101`, `spark-to-wheels`), `Sofia Sans` + `JetBrains Mono` (`how-its-wired`), `Asap` + `JetBrains Mono` (`learn-arduino`):
   - Condensed ใช้กับหัวข้อแคบ, 3D callout labels และ HUD badges เพื่อประหยัดพื้นที่แนวนอน `[Inferred]`
   - Humanist/Grotesque Sans ใช้กับเนื้อหาอธิบายให้อ่านลื่นตา `[Inferred]`
   - Monospace ใช้กับค่าไฟฟ้า, สูตร, hex และโค้ด `[Observed]`
2. **Dual (UI Sans + Technical Mono)** — เช่น `Inter Variable` + `JetBrains Mono Variable` (`byte-sized-algorithms`, `well-structured-queries`):
   - แยก "คำอธิบายแนวคิด" ออกจาก "รหัสคำสั่งและ readout" ได้ชัดเจนในสายตาเดียว `[Inferred]`
3. **Monospace-Only Technical Sheet** — เช่น `JetBrains Mono` (`designed-to-scale`), `IBM Plex Mono` (`fable-rover`), `Noto Sans Mono` (`protocol-explorer`):
   - ให้ความรู้สึกเป็นเอกสารเขียนแบบวิศวกรรม / Terminal Lab เต็มรูปแบบ `[Observed]` `[Inferred]`

### กฎการใช้งาน Typography ที่บังคับใช้ใน Template
- **Self-Hosted `.woff2`**: โหลดฟอนต์แบบ self-hosted `.woff2` (1–7 ไฟล์ ~40–160 KB) แทนการรอ CDN ภายนอก เพื่อลด FOUT `[Observed]`
- **Tabular Numerals (`tabular-nums`)**: ตัวเลขสดที่เปลี่ยนค่าตาม simulation (`RPS`, `mA`, `RPM`, `Timer`, `Step 1/8`) ต้องใส่ `font-variant-numeric: tabular-nums` เพื่อป้องกันความกว้างตัวเลขสั่น `[Observed]`
- **Non-Latin Script Fallback**: เตรียม `--font-script-fallback` สำหรับชุดอักขระที่ไม่ใช่ Latin (เช่น Thai, CJK, Arabic, Hebrew, Devanagari) `[Observed]` `[Inferred]`

---

## 3. ระบบสี `light-dark()` และ OKLCH Design Tokens

### 3.1 อัตลักษณ์สีหลัก: Warm Parchment vs Blueprint White
- **9 ใน 10 เว็บ** ใช้พื้นผิวโทน **กระดาษอุ่น / กระดาษเขียนแบบ (Warm Parchment)** ช่วง `#ebe5d4` ถึง `#fbfaf6` แทนสีขาวสว่างจ้า `[Observed]`
- **1 ใน 10 เว็บ** (`protocol-explorer`) ใช้ **Crisp Blueprint White (`#fdfdfe`) คู่หมึกน้ำเงิน (`#0032a0`)** เพื่อความคมชัดของ Hex Dump และ Packet Inspector `[Observed]`
- **Dark Mode**: พบปุ่มสลับชัดเจนใน 4 เว็บ (`byte-sized-algorithms`, `designed-to-scale`, `protocol-explorer`, `well-structured-queries`) และพบตัวแปร `--lightningcss-light`/`--lightningcss-dark` ในอีก 4 เว็บ (`electronics-101`, `how-its-wired`, `learn-arduino`, `spark-to-wheels`) แม้ยังไม่พบปุ่มสลับใน UI (`[Unknown]`) `[Observed]`

### 3.2 แนวทางใช้ `light-dark()` ร่วมกับ OKLCH (`[Inferred]`)
ใน `templates/interactive-workbench.css` ใช้ `color-scheme: light dark` ร่วมกับฟังก์ชัน CSS `light-dark(lightVal, darkVal)` และค่าสีแบบ **OKLCH** (`oklch(L C H)`) เพื่อให้:
1. **Perceptual Uniformity**: ปรับความสว่าง (`L`) ระหว่างโหมด Light และ Dark โดยรักษา Hue (`H`) และ Chroma (`C`) ให้คอนทราสต์สม่ำเสมอ `[Inferred]`
2. **Dual Control**: รองรับทั้ง OS setting (`prefers-color-scheme`) และการสลับธีมด้วยมือผ่าน `data-theme="light" | "dark"` ที่ตั้งค่า `color-scheme` บน `:root` `[Inferred]`
3. **Strict Semantic Roles (`[Observed]`)**:
   - **Primary Ink**: หมึกเข้มอมน้ำเงิน/น้ำตาล (`#18213d`, `#1f1d1a`, `#0032a0`) สำหรับข้อความและ Ink Outline `[Observed]`
   - **Primary Action / Entity A**: ส้มอิฐ / คอรัล (`#d95d43` / `oklch(0.62 0.16 32)`) `[Observed]` `[Inferred]`
   - **Secondary / Entity B**: เขียวอมฟ้า (`#1c8c89` / `oklch(0.58 0.10 192)`) `[Observed]` `[Inferred]`
   - **Status Colors**: `safe` (เขียว), `warn` (อำพัน), `danger` (แดง), `ghost` (เทาอุ่นสำหรับ NULL/disabled) — **ต้องใช้คู่กับสัญลักษณ์หรือข้อความ (`+`, `~`, ไอคอน) เสมอ ไม่พึ่งสีอย่างเดียว** `[Observed]` `[Inferred]`

### 3.3 Hard-Edge Tactile Elevation & Procedural Paper Grain
- ใช้ **Hard-offset border/shadow** (`2px 3px 0 var(--stroke-strong)`) หรือขอบล่างหนา (`--edge`) แทนเงาฟุ้งแบบ SaaS เพื่อให้สัมผัสแบบคู่มือกระดาษแข็ง/2.5D `[Observed]`
- ใช้ **Inline SVG `<feTurbulence type="fractalNoise">` Data URI** ที่ `opacity` ต่ำ (0.03–0.05) + `pointer-events: none` เพื่อสร้างเนื้อกระดาษโดยใช้ `0` network bytes `[Observed]`

---

## 4. Dual-Pane Density & Responsive Strategy

### 4.1 โครงสร้างหน้าจอมาตรฐาน (Desktop)
1. **2-Pane Spatial + Tabbed Inspector + Bottom Dock** (`backcountry-101`, `electronics-101`, `how-its-wired`, `learn-arduino`, `spark-to-wheels`, `well-structured-queries`): Left Icon Rail หรือ Drawer + Stage กว้าง + การ์ดขวาแบบ 3–4 แท็บ + แถบ Stepper/Carousel ด้านล่าง `[Observed]`
2. **3-Column Engineering Workbench** (`byte-sized-algorithms`, `designed-to-scale`, `protocol-explorer`, `fable-rover`): Left Curriculum/Systems Tree + Center Visual Stage + Right Narrative/Inspector/Telemetry `[Observed]`

### 4.2 กฎ Safe-Area & UI Collision Avoidance
- **HUD Pill Isolation**: แยกปุ่มกล้อง/Playback เป็น Floating Pill บนขอบบนหรือขอบล่างของ Stage เพื่อไม่บังตัววัตถุกลางฉาก `[Observed]`
- **Obstacle Awareness (`blockers()`)**: ตำแหน่ง Callout pins, Diagram auto-fit, และ floating cards ต้องรับรู้ขอบเขต HUD ด้านบน/ล่าง/ขวา (เหมือน `cardClear` ใน `designed-to-scale` และ `blockers()` ใน `backcountry-101` / `electronics-101`) `[Observed]`

### 4.3 Responsive Breakpoints (`[Observed]` / `[Inferred]`)
จุดตัดที่พบใน 10 เว็บอยู่ระหว่าง `<= 600px`, `<= 860px`, `<= 999px` และ `>= 1360px` `[Observed]`:
- **Tablet / Small Desktop (`<= 960px`)**: ยุบ Left Sidebar เป็น Slide-over Drawer (เปิดด้วยปุ่ม Menu, ปิดด้วย `Escape` หรือคลิกฉากหลัง); ลดขนาด Inspector หรือย้ายลงด้านล่างเมื่อพื้นที่ Stage เหลือน้อย `[Inferred]`
- **Mobile (`<= 640px`)**:
  - เรียงจากบนลงล่าง: **Top Header → Visual Stage (กำหนด `min-height` คงที่) → Step/Playback Bar → Tabbed Inspector / Code Cards** `[Observed]`
  - ซ่อน Secondary Decorative HUD ที่กินพื้นที่เกินความจำเป็นบนจอเล็ก (เช่น `#mini`, `#scalebar`, OSI Bar `<1360px`) แต่ **ห้ามซ่อน Controls หลักที่ใช้เรียน** `[Observed]` `[Inferred]`
  - พิจารณา Sticky Footer สำหรับ `Back` / `Next` บนมือถือ (แบบ `byte-sized-algorithms`) `[Observed]`

---

## 5. Motion & `prefers-reduced-motion` Dual Guard

| กลไก | การใช้งานที่เหมาะสม | ข้อกำหนด Reduced Motion `[Observed]` / `[Inferred]` |
|---|---|---|
| **`requestAnimationFrame` (`rAF`)** | Camera orbit/tween, 3D kinematics, packet flight `[0..1]`, bead flow `[Observed]` | อ่าน `matchMedia('(prefers-reduced-motion: reduce)')` และ user setting เพื่อปรับ tween duration เป็น `<= 1ms` (ข้ามไปตำแหน่งปลายทางทันที) `[Observed]` |
| **Web Animations API (`element.animate`)** | DOM/SVG diffing transitions ระหว่างเปลี่ยน step `[Observed]` | ถ้า `reduceMotion` เป็นจริง ให้ตั้ง `duration: 0` หรือข้าม `animate()` `[Inferred]` |
| **View Transitions API (`startViewTransition`)** | Theme reveal หรือ Language cross-fade (`protocol-explorer`) `[Observed]` | ตรวจ `reduceMotion` ก่อนเรียก หากเปิดอยู่ให้สลับ attribute ทันทีโดยไม่เรียก `startViewTransition` `[Observed]` |
| **CSS `@keyframes` & Transitions** | Micro-feedback (`value-in`, `chip-flash`, `tag-pulse`) `[Observed]` | ประกาศ `@media (prefers-reduced-motion: reduce)` และ `[data-reduce-motion="true"]` ปิด pulse/infinite animations และลด `--dur-*` เป็น `1ms` `[Observed]` `[Inferred]` |

---

## 6. Keyboard Navigation & ARIA Checklist

### 6.1 แผนผังคีย์ลัดมาตรฐาน (`[Observed]` ข้าม 10 เว็บ)
- **ค้นหา / เปิดสารบัญ**: `Cmd/Ctrl + K` หรือ `/` (เปิด Command Search Modal), `KeyL` (`backcountry-101`) `[Observed]`
- **เดินบทเรียน / Step**: `←` / `→` (เปลี่ยน step), `[` / `]` (เปลี่ยน lesson/packet/SOL), `Space` (Play/Pause — เฉพาะเมื่อโฟกัสไม่ได้อยู่ใน input/button), `R` (Replay/Reset) `[Observed]`
- **กล้อง 3D / Stage**: `WASD` หรือ Arrows (Pan), `Q` / `E` (Rotate), `+` / `-` / `PageUp` / `PageDown` (Zoom), `Home` (Reset view), `C` / `K` (Toggle callout labels) `[Observed]`
- **ปิด Overlay / ช่วยเหลือ**: `Escape` (ปิด Modal/Drawer/Inspector เสมอ), `?` (เปิด Help dialog) `[Observed]`

### 6.2 รายการตรวจ ARIA Semantics (`[Observed]` + `[Inferred]`)
- [ ] **Landmarks**: ใช้ `<header>`, `<nav>`, `<main>` (ครอบ Visual Stage), `<aside>` (Inspector) และ `aria-label` แยกแต่ละภูมิภาค `[Inferred]`
- [ ] **Modals / Drawers**: ใช้ native `<dialog>` หรือ `role="dialog"` + `aria-modal="true"`; ตั้ง `#app.inert = true` เฉพาะตอน boot พร้อม fail-safe timeout กันจอล็อก (`electronics-101`) `[Observed]`
- [ ] **Tabs (`OVERVIEW`, `PARTS`, `CONTROLS`, `MATHS`)**: `role="tablist"`, `role="tab"` + `aria-selected="true|false"`, `role="tabpanel"` + `aria-labelledby` `[Observed]`
- [ ] **Language / Theme Menus**: `aria-expanded` บนปุ่มเปิด, `role="menu"` + `role="menuitemradio"` + `aria-checked`, รองรับ Arrow/Home/End/Escape `[Observed]`
- [ ] **Toggle & Parameter Controls**: `aria-pressed="true|false"` บนปุ่ม Toggle (`Labels`, `Turntable`, `Flow`), `role="radiogroup"` / `role="radio"` บน choice pills, `<output>` สำหรับค่า readout ที่อัปเดตสด (`aria-live="polite"` เมื่อเหมาะสม) `[Observed]` `[Inferred]`
- [ ] **Interactive SVG / Tree**: `<g role="button" tabindex="0">` + handler ทั้ง `click` และ `keydown` (`Enter` / `Space`) สำหรับชิ้นส่วน SVG; `role="treeitem"` + `aria-current="page"` สำหรับสารบัญบทเรียน `[Observed]`

---

## 7. จุดที่ข้อมูลยังไม่สมบูรณ์ (`[Unknown]`)

1. **Dark Mode ที่ซ่อนใน 4 เว็บ**: `electronics-101`, `how-its-wired`, `learn-arduino`, `spark-to-wheels` มีตัวแปร `--lightningcss-light`/`--lightningcss-dark` ใน CSS bundle แต่ไม่พบปุ่มสลับธีมใน UI จึงไม่ยืนยันว่าตั้งใจรองรับ Dark Mode หรือเป็นเพียง compiler output `[Unknown]`
2. **ฟีเจอร์ที่ปิดสถานะ `soon`**: แท็บ `Practice`, `Cheatsheets`, `Challenges`, `Progress`, `Design Lab` รวมถึง `readAloud` (`designed-to-scale`) และการ์ดที่ซ่อนไว้ (`#nav-card`, `#power-card` ใน `fable-rover`) ยังไม่เปิดใช้งานจริง จึงประเมินรายละเอียด UI/ARIA ไม่ได้ `[Unknown]`
3. **Mobile `.compact` ใน `how-its-wired`**: มี CSS rule `@media (width<=600px)` แต่ในภาพทดสอบจริง class `html.compact` ไม่ถูกติด ทำให้หน้าจอมือถือย่อ artboard แทนการ stack `[Observed]` / `[Unknown]`
