# Phase 2 — Test & Release Checklist

## Build / static checks
- [ ] `npm install`
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] إعداد `.env.local` بقيم Supabase صحيحة.
- [ ] تنفيذ Migration 001 ثم Migration 002 في Supabase.

## Authentication
- [ ] تسجيل مستخدم جديد من `/signup`.
- [ ] تأكيد البريد إذا كان Email Confirmation مفعّلًا.
- [ ] تسجيل الدخول من `/login`.
- [ ] مستخدم غير مسجل يفتح `/dashboard/creator/new` فيتم تحويله إلى `/login`.

## Creator role
- [ ] بعد تسجيل الدخول، افتح `/dashboard/creator` كمستخدم Buyer.
- [ ] اضغط تفعيل Creator.
- [ ] تحقق من وجود الدورين `buyer` و`creator` في `public.user_roles`.
- [ ] تحقق أن استدعاء `enable_creator` لا يمنح `admin`.
- [ ] مستخدم Creator يستطيع الوصول إلى نموذج إضافة منتج.

## Product submission and upload
- [ ] إنشاء منتج بعنوان ووصف وتصنيف وسعر صالح.
- [ ] تفعيل/إلغاء خيار QR من نموذج الإضافة والتحقق من حفظ qr_enabled.
- [ ] تعديل مسودة/منتج مرفوض وتغيير خيار QR والتحقق من حفظه.
- [ ] رفع PDF صالح أقل من 50 MiB.
- [ ] كرر الاختبار مع PPT وPPTX وZIP.
- [ ] جرّب EXE أو صورة؛ يجب رفضها في الواجهة.
- [ ] جرّب ملفًا أكبر من 50 MiB؛ يجب رفضه في الواجهة وStorage.
- [ ] تحقق من وجود صف `products` بحالة `pending`.
- [ ] تحقق من وجود صف `product_assets` ومسار يبدأ بـ `USER_ID/PRODUCT_ID/`.
- [ ] تحقق أن Bucket `product-files` مضبوط على Private.
- [ ] حاول قراءة مسار ملف مستخدم آخر بحساب مختلف؛ يجب أن تمنع RLS/Storage ذلك.
- [ ] حاول قراءة الملف دون جلسة؛ يجب أن يُرفض.

## Review workflow
- [ ] قبل الاعتماد، لا يظهر المنتج في `/explore` ولا صفحة التفاصيل العامة.
- [ ] Creator لا يستطيع تعديل حالة المنتج مباشرة عبر REST.
- [ ] Creator لا يستطيع استدعاء `review_product` بنجاح.
- [ ] امنح مستخدمًا موثوقًا دور `admin` يدويًا من SQL.
- [ ] افتح `/admin/reviews` بهذا الحساب.
- [ ] اعتماد المنتج؛ يجب أن تصبح الحالة `published` ويظهر في Explore.
- [ ] أرسل منتجًا آخر وارفضه مع سبب؛ يظهر السبب في Creator Dashboard.
- [ ] عدّل المنتج المرفوض وأعد إرساله؛ يجب أن تعود الحالة `pending`.

## Explicitly not implemented / not tested
- لا يوجد دفع أو Checkout أو طلبات أو تنزيل للمشتري في هذه المرحلة؛ لذلك لا يتم إصدار QR فعلي خاص بعملية شراء حتى الآن. خيار QR يُحفظ ويُعرض كإتاحة مستقبلية فقط.
- لم يتم اختبار تكامل Supabase حيًا في بيئة هذا التسليم لعدم توفر URL/Anon Key وحسابات اختبار.
- لم يتم اختبار إرسال البريد/تأكيد الحساب أو إعدادات OAuth.
- لا يوجد فحص برمجيات خبيثة أو فحص عميق لمحتوى الملفات/ZIP.
- لا تدّعِ نجاح أي بند من البنود السابقة إلا بعد تنفيذه على مشروع Supabase فعلي.
