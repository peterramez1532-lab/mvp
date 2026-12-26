# eddly Marketplace — Phase 2

منصة Marketplace عربية RTL مبنية على Next.js 15 وReact 19 وSupabase. هذه الحزمة امتداد مباشر للمرحلة الأولى وتحافظ على صفحاتها وهوية التصميم.

## ما تم تنفيذه في المرحلة الثانية
- تفعيل Creator من حساب Buyer عبر `enable_creator()`؛ يظل دور Buyer موجودًا ولا يمكن للمستخدم منح نفسه Admin.
- لوحة Creator بإحصائيات المنتجات وقائمة الحالات والتواريخ والأسعار وأسباب الرفض.
- إنشاء منتج ورفع PDF/PPT/PPTX/ZIP حتى 50 MiB، مع حفظ الملف في Storage خاص.
- إرسال المنتج للمراجعة عبر RPC محمي؛ لا يستطيع Creator تغيير حالة المنتج مباشرة.
- تعديل المسودات والمنتجات المرفوضة وإعادة إرسالها للمراجعة.
- لوحة مراجعة للإدارة على `/admin/reviews`، ولا تعمل إلا للمستخدم الذي يحمل دور `admin` في قاعدة البيانات، مع رابط معاينة موقّع مؤقت للملف أثناء المراجعة فقط.
- Explore وصفحة التفاصيل تقرآن المنتجات المنشورة فقط من Supabase.
- لا يوجد دفع أو شراء فعلي في هذه المرحلة، ولا توجد روابط عامة لملفات المنتج.

## المتطلبات
- Node.js 20.9+
- npm
- مشروع Supabase

## التشغيل
```bash
npm install
cp .env.example .env.local
# أضف بيانات Supabase إلى .env.local
npm run dev
```
افتح `http://localhost:3000`.

## إعداد Supabase
1. أنشئ مشروع Supabase.
2. نفّذ بالترتيب:
   - `supabase/migrations/001_initial_schema.sql` (إذا لم يكن منفذًا سابقًا).
   - `supabase/migrations/002_creator_marketplace.sql`.
3. تأكد من تفعيل Email Auth وضبط Site URL وRedirect URLs.
4. ضع `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_ANON_KEY` في `.env.local`.
5. لا تضف Service Role Key إلى المتصفح أو إلى أي متغير `NEXT_PUBLIC_*`.
6. امنح دور الإدارة يدويًا من SQL Editor لمستخدم موثوق بعد إنشاء حسابه، مع استبدال UUID:
```sql
insert into public.user_roles(user_id, role)
values ('YOUR_AUTH_USER_UUID', 'admin')
on conflict (user_id, role) do nothing;
```
لا توجد شاشة عامة لإنشاء Admin عمدًا. بعد ذلك يستطيع المسؤول فتح `/admin/reviews`.

## ملاحظات قاعدة البيانات والتخزين
- Migration 002 تضيف أنواع المنتجات الجديدة مع الإبقاء على `course` للتوافق مع المرحلة الأولى.
- RPC `enable_creator` تضيف دور Creator للمستخدم الحالي فقط.
- RPC `submit_product_for_review` تسمح للمالك بإرسال مسودة/منتج مرفوض.
- RPC `review_product` تتحقق من دور Admin قبل الاعتماد أو الرفض، وتفرض سببًا للرفض.
- Bucket `product-files` خاص، بحد 50 MiB وأنواع MIME مسموحة.
- مسار الملف: `USER_ID/PRODUCT_ID/UNIQUE_FILENAME`.
- لا توجد `getPublicUrl` أو روابط عامة للملفات. سياسة Storage تقصر الرفع والقراءة والحذف على مالك المنتج، وتمنع القراءة المجهولة.
- التحقق من الامتداد وMIME والحجم في الواجهة، وتعيد Storage فرض حد الحجم وMIME والامتداد والسياسات عند الرفع. لا يمكن لسياسة Storage فحص البايتات الداخلية لكل صيغة؛ يظل فحص malware/content scanning وقيود الأرشيف المتداخل تحسينًا مطلوبًا قبل إطلاق عام واسع.

## Routes
- `/` الصفحة الرئيسية الأصلية.
- `/explore` السوق العام (منشور فقط).
- `/product/[id]` تفاصيل منتج منشور.
- `/dashboard` لوحة الحساب.
- `/dashboard/creator` لوحة صانع المحتوى وتفعيل الدور.
- `/dashboard/creator/new` إضافة منتج.
- `/dashboard/creator/[id]/edit` تعديل المسودة أو المنتج المرفوض.
- `/admin/reviews` مراجعة الإدارة.

## الدفع والتحميل
زر الشراء معطل عمدًا. لا توجد مدفوعات أو طلبات أو روابط تنزيل عامة في Phase 2. يلزم بناء تدفق طلب/دفع وتسليم خاص بعد التحقق من مزود الدفع والالتزامات التجارية والقانونية.

## الاختبارات
راجع `PHASE_2_CHECKLIST.md`. اختبارات قاعدة البيانات الحقيقية تتطلب مشروع Supabase وبيانات دخول وأدوارًا فعلية؛ لم تُعتبر ناجحة بمجرد كتابة الكود.


## K SPACE branding and QR option
- Brand assets: `public/k-space-logo.jpg`
- Apply the new database migration `supabase/migrations/003_product_qr_option.sql` in the Supabase SQL Editor.
- Creators can enable or disable QR availability per product. The buyer-facing product page indicates whether QR access is offered.
- Important: this repository still has no checkout/payment/order fulfillment flow. Per-order QR generation and the buyer's final QR-vs-standard choice must be implemented with the trusted checkout/order flow before QR delivery can be considered live.
