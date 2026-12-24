# loan_tracker

เว็บแอปจัดการและติดตามหนี้ ทำงานในเบราว์เซอร์ทั้งหมด ข้อมูลเก็บใน localStorage ของเครื่องผู้ใช้

## ไฟล์

- `index.html` ตัวแอปทั้งหมด
- `offers.html` หน้าเทียบข้อเสนอสินเชื่อ (สไตล์อยู่ในไฟล์เอง ข้อมูลเก็บแยกที่ `loan_tracker_offers_v1`)
- `app.css` สไตล์ที่สร้างจาก Tailwind (ห้ามแก้มือ)
- `sw.js`, `manifest.webmanifest`, `icons/` ใช้ติดตั้งเป็นแอปและใช้ออฟไลน์
- `vendor/` ไลบรารีที่ฝังไว้: Chart.js, Phosphor Icons, ฟอนต์ Prompt, Tesseract.js (อ่านสลิปในเครื่อง)

## เมื่อแก้ index.html

ถ้าใช้ class ของ Tailwind ที่ไม่เคยใช้มาก่อน ต้องสร้าง `app.css` ใหม่:

```
npx tailwindcss@3 --content index.html -o app.css --minify
```

ถ้าเปลี่ยนไฟล์ใน `vendor/` ให้เพิ่มเลขเวอร์ชัน `VENDOR` ใน `sw.js`

เปิดทดสอบผ่านเว็บเซิร์ฟเวอร์ เช่น `python3 -m http.server` เพราะการอ่านสลิปและโหมดออฟไลน์ใช้ไม่ได้เมื่อเปิดไฟล์ตรง ๆ
