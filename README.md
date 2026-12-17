# ดาวโชแปง (Chopin Stars)

แอพติดตามดาวทำความดีของโชแปง ให้พ่อกับแม่ใช้ร่วมกันจากมือถือคนละเครื่อง ข้อมูล sync ผ่าน Supabase กลาง

Tech stack: Next.js (App Router) + TypeScript + Tailwind CSS + Supabase, deploy บน Vercel

## 1. ตั้งค่า Supabase

1. สร้างโปรเจคใหม่ที่ [supabase.com](https://supabase.com) (แผนฟรีพอ)
2. เปิด **SQL Editor** ในโปรเจค แล้ววางเนื้อหาไฟล์ [`supabase/schema.sql`](./supabase/schema.sql) ทั้งหมด แล้วกด Run
   - สร้างตาราง `star_logs` (บันทึกทุกการเปลี่ยนแปลงของดาว) และ `rewards` (ของรางวัลที่ตั้งเอง)
   - เปิด Row Level Security พร้อม policy ให้ anon key อ่าน/เขียนได้ (แอพนี้กันคนนอกด้วย passcode ฝั่ง client แทน ไม่มีระบบ auth ผู้ใช้)
3. ไปที่ **Project Settings → API** คัดลอกค่า:
   - `Project URL` → ใช้เป็น `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → ใช้เป็น `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 2. รันโปรเจคบนเครื่อง

```bash
cp .env.local.example .env.local
```

แก้ไข `.env.local` ใส่ค่า 3 ตัว:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxx
NEXT_PUBLIC_APP_PASSCODE=1234
```

`NEXT_PUBLIC_APP_PASSCODE` คือรหัสผ่านง่ายๆ กันคนนอกเข้าลิงก์มั่วๆ (เช็คฝั่ง client เท่านั้น ไม่ใช่ระบบความปลอดภัยจริงจัง) ถ้าปล่อยว่างไว้แอพจะไม่ล็อกเลย

จากนั้นติดตั้งแพ็กเกจและรันเซิร์ฟเวอร์:

```bash
npm install
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

## 3. Deploy ขึ้น Vercel

1. Push โค้ดขึ้น GitHub repo
2. Import repo เข้า [Vercel](https://vercel.com/new)
3. ในหน้า Environment Variables ของ Vercel ใส่ค่า 3 ตัวเดียวกับ `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_PASSCODE`
4. ตั้ง **Production Branch** เป็น `main` และใช้ค่า default ของ **Ignored Build Step**
5. Push ขึ้น `origin main` เพื่อ deploy อัตโนมัติ ไม่ต้องกด Redeploy เอง

หลัง deploy เสร็จ ลองเปิดจากมือถือ 2 เครื่อง (ป๊า/หม่ามี๊) กดปุ่ม +/- ฝั่งนึง แล้ว refresh อีกฝั่ง ควรเห็นตัวเลขดาวตรงกัน

## โครงสร้างข้อมูล

ดูรายละเอียดที่ [`supabase/schema.sql`](./supabase/schema.sql) — ยอดดาวปัจจุบันคำนวณสดจาก `sum(star_logs.delta)` เสมอ ไม่มีการเก็บยอดรวมแยกไว้ที่อื่น เพื่อกันข้อมูลเพี้ยน คำนวณที่ฐานข้อมูลด้วยฟังก์ชัน `star_total()` (ส่งกลับตัวเลขเดียว) ถ้าฟังก์ชันยังไม่มีหรือเรียกไม่สำเร็จ แอพจะดึงทีละ 1000 แถวจนครบแทน เพราะ Supabase ส่งได้ไม่เกิน 1000 แถวต่อครั้ง

โปรเจกต์ที่สร้างไว้ก่อนแล้ว: รัน [`supabase/migrations/20261217_star_total.sql`](./supabase/migrations/20261217_star_total.sql) ใน SQL Editor ครั้งเดียว (สร้างฟังก์ชันอย่างเดียว ไม่แก้ตาราง ไม่เขียนข้อมูล)

## ฟีเจอร์

- หน้าแรก: ตัวเลขดาวตัวใหญ่ตรงกลาง แตะเพื่อแก้ไขตรงๆ, ปุ่ม +1 +2 +5 / -1 -2 -5 ที่อัปเดตยอดรวมบนหน้าจอทันที (ระหว่างบันทึกปุ่มจะกดไม่ได้ กันกดซ้ำ บันทึกเสร็จแล้วอ่านยอดจริงจากฐานข้อมูลอีกครั้ง ถ้าบันทึกไม่สำเร็จจะขึ้นข้อความแจ้งค้างไว้จนกดปิด), เสียงประกอบที่เปิดตลอด, toast แจ้งเตือน
- `/calendar`: ปฏิทินรายเดือน ดูยอดสุทธิรายวัน แตะวันเพื่อดูประวัติละเอียด
- `/rewards`: ตารางของรางวัลที่ตั้งเอง เพิ่ม/แก้ไข/ลบได้ พร้อม emoji picker แลกดาวเป็นรางวัล

เสียงตอบรับจะเล่นทุกครั้งเมื่อกดหรือทำรายการที่รองรับ โดยไม่มีปุ่มปิดเสียงและไม่มีการบันทึกสถานะ mute ในเบราว์เซอร์
