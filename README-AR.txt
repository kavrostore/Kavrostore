KAVRO STORE — نسخة Supabase

مهم:
- هذه نسخة واجهة متجر ولوحة تحكم أولية متصلة بـ Supabase.
- لا ترفع أي Secret key أو service_role key إلى ملفات الموقع.
- المفتاح Publishable فقط هو الذي يوضع في app.js.

خطوات الإعداد:
1) افتح app.js واستبدل PASTE_YOUR_NEW_PUBLISHABLE_KEY_HERE بمفتاح Supabase Publishable الجديد.
2) ارفع الملفات الموجودة داخل هذا المجلد إلى Cloudflare Workers & Pages كـ Static Assets (لا ترفع ملف ZIP نفسه؛ فك الضغط وارفع محتويات المجلد).
3) في Supabase > Authentication > Users أنشئ حساب البريد وكلمة المرور الذي ستستخدمه للوحة التحكم.
4) افتح SQL Editor وشغّل محتوى setup.sql.
5) في Authentication > Users افتح المستخدم الذي أنشأته وانسخ UUID الخاص به.
6) ارجع إلى SQL Editor وشغّل:
   insert into public.admin_users (user_id) values ('ضع-UUID-هنا');
7) افتح الموقع واضغط لوحة التحكم وسجّل الدخول بنفس البريد وكلمة المرور.

ملاحظات:
- يجب أن يكون bucket اسمه products ومفعّل Public، كما أن جدول public.products موجود.
- لوحة التحكم لن تسمح بالإدارة إلا للمستخدم الذي أُضيف UUID الخاص به إلى admin_users.
- هذه النسخة لا تتضمن بعد نظام طلبات/دفع أو ربط واتساب.
