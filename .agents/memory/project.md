# Virtual Coffee Bar — Project Memory

## Product Vision

เว็บ **Virtual Coffee Bar** แบบ Interactive 2D ที่ช่วยให้ผู้ใช้—แม้ไม่มีพื้นฐาน—เข้าใจกลไกและวิทยาศาสตร์เบื้องหลังการชงกาแฟผ่านแผนภาพหน้าตัด 2D SVG ที่สะอาดตาและตอบสนองแบบเรียลไทม์

- **Clean Interactive 2D Cross-Section**: แสดงกลไกการชงผ่าน 2D SVG หน้าตัดแบบเรียลไทม์ (ระดับน้ำ, แรงดันไอน้ำ, การแช่สกัด, ก้านกด Plunger, สายน้ำริน Gooseneck, Bloom CO2, Drawdown) ทั้งใน Light Mode และ Dark Mode
- **Two Learning Modes**:
  1. **ทีละขั้น (Step-by-step)**: อธิบายขั้นตอนการชงทีละขั้น พร้อม Scrubber / Play-Pause และทริกบาริสต้า
  2. **ทดลองปรับ (What-if)**: ปรับความหยาบผงกาแฟ, อุณหภูมิน้ำ, เวลาสกัด, และอัตราส่วน (Ratio) แล้วเห็นผลเปลี่ยนแปลงบนผัง 2D และผลลัพธ์ในแก้วทันที
- **Design & Language**: ใช้โทนสี **Warm Specialty Café & Roastery** (Morning Oat `#FBF7F0` + Terracotta Caramel `#C26430` ใน Light Mode และ Evening Roastery `#16110E` ใน Dark Mode) คู่กับฟอนต์ `Plus Jakarta Sans` + `Noto Sans Thai` + `JetBrains Mono` พร้อมภาษาไทยที่เป็นธรรมชาติและรองรับสลับ `TH/EN`

## Equipment Scope

### Current Equipment
1. **Moka Pot**: เติมน้ำไม่เกินวาล์ว → ใส่ผงกาแฟไม่กดอัด → แรงดันไอน้ำดันน้ำขึ้น → สกัดขึ้นโถบนพร้อม Crema
2. **French Press**: ตวงผงบดหยาบ → เทน้ำร้อนแช่สกัด → กดก้านกรองช้าๆ → รินเสิร์ฟบอดี้เต็ม
3. **V60 Drip**: ล้างกระดาษและอุ่นโถ (Rinse) → พรมน้ำปลุกกาแฟ (Bloom 30–45 วิ) → รินวนรอบแรก (Spiral Pour) → รินเป็นจังหวะ (Pulse Pour & Ratio 1:15–1:17) → น้ำไหลลงและเช็ก Flat Bed (Drawdown)

### Future Expansion
- **AeroPress**, **Espresso Machine** (เพิ่มผ่าน `src/data/equipment/` และ `src/stage2d/CrossSectionSVG.ts`)

## Tech Stack

- **Core**: Vite + TypeScript (Vanilla TS)
- **2D Stage**: Native SVG + CSS Design Tokens (`DESIGN.md`)
- **Animation**: GSAP (`gsap-core`) สำหรับ Step Tweening และ `prefers-reduced-motion`
