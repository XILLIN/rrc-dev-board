# GlassBoard — Liquid Glass Post-it Workspace

แอพบอร์ด Post-it สไตล์ Trello สำหรับทำงานร่วมกันหลายผู้ใช้ สร้างด้วย **Svelte 5 (Runes) + Vite 6 + Apple Liquid Glass Design + Pure Supabase REST API (`fetch` 100%, Zero SDK)**

## ฟีเจอร์หลัก
- **Liquid Glass Design**: Floating Glass Sidebar, Pill Toolbar, Specular Rim Highlights, Ambient Light Orbs และ Post-it กระดาษสีพาสเทลคมชัดอ่านง่าย (รองรับ Accessibility: Reduce Transparency / Contrast / Motion)
- **Pure Supabase REST API (Zero SDK)**: ยิง `fetch()` ตรงไปที่ GoTrue (`/auth/v1/...`) และ PostgREST (`/rest/v1/...`, `/rest/v1/rpc/...`) พร้อม Auto JWT Refresh และ Auto-Sync Polling ทุก 4 วินาที (+ ซิงค์ทันทีเมื่อกลับมาที่หน้าแท็บ)
- **Multi-User Auth & Profile**: สมัครสมาชิก / เข้าสู่ระบบด้วยอีเมล พร้อมตั้งชื่อ ตำแหน่ง และไอคอนโปรไฟล์ (แก้ไขได้ตลอดเวลา)
- **Multi-Board & Invite Link/Code**: สร้างได้หลายบอร์ดจาก 4 เทมเพลต (`Kanban`, `Sprint`, `Design & 3D`, `Blank`), แชร์รหัสเชิญ (`GB-XXXXXX`) หรือลิงก์เชิญ (`?join=CODE`), และกำหนดสิทธิ์สมาชิก (`Owner` / `Editor` / `Viewer`)
- **Theme Studio (Live Preview)**: 6 ธีมสำเร็จรูป + ออกแบบธีมใหม่ได้เองแบบเห็นผลสดทันที (เลือกเก็บส่วนตัวหรือแชร์สาธารณะได้)

## REST API Endpoints ที่ใช้งาน
| หมวด | Method & Endpoint |
| :--- | :--- |
| Auth Login / Refresh | `POST /auth/v1/token?grant_type=password` · `?grant_type=refresh_token` |
| Auth Register / User / Logout | `POST /auth/v1/signup` · `GET/PUT /auth/v1/user` · `POST /auth/v1/logout` |
| Boards / Profiles / Themes | `GET / POST / DELETE /rest/v1/{profiles,app_boards,app_board_members,app_board_activity,app_custom_themes}` |
| Board Actions (RPC) | `POST /rest/v1/rpc/{create_app_board,join_board_by_code,save_app_board,update_board_member_role}` |

## การรันบนเครื่อง (Local Dev)
```bash
cp .env.example .env
# ใส่ VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY ใน .env (หรือปล่อยว่างเพื่อใช้โหมด Local)
npm install
npm run dev
```

## การตั้งค่าฐานข้อมูล Supabase
นำไฟล์ [`supabase-schema.sql`](./supabase-schema.sql) ไปรันใน **Supabase Dashboard → SQL Editor** เพื่อสร้างตาราง, RLS Policies และ RPCs ที่รองรับ PostgREST เต็มรูปแบบ

## การ Deploy ขึ้น GitHub Pages + `.env` Secrets
โปรเจกต์มี GitHub Actions Workflow ใน `.github/workflows/deploy.yml` พร้อมใช้งานแล้ว:
1. ไปที่ GitHub Repo → **Settings → Pages** → เลือก Source เป็น **GitHub Actions**
2. ไปที่ **Settings → Secrets and variables → Actions** → เพิ่ม:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. ทุกครั้งที่ `git push` ขึ้น `main` ระบบจะ `npm run build` พร้อมฉีดค่า `.env` อัตโนมัติโดยไม่ต้อง Commit ไฟล์ `.env` ขึ้น Repo!
