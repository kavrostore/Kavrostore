// KAVRO store configuration. The publishable key is intended for browser use. 
const SUPABASE_URL = "https://vbmwrcngvskqtfngjnfl.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fvvYKVSl45YsycpWSLgw_Q_hUX8hsa0";
const db = (window.supabase && window.supabase.createClient)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  : null;
const $ = (id) => document.getElementById(id);
let currentProducts = [];

function message(id, text){ const el = $(id); if(el) el.textContent = text || ""; }
function money(value){ return `${Number(value).toLocaleString("en-US")} EGP`; }

async function loadProducts(){
  const host = $("products");
  if (!db) { host.innerHTML = '<p class="muted">تعذر تحميل مكتبة الاتصال. حدّث الصفحة أو جرّب لاحقًا.</p>'; return; }
  if(SUPABASE_PUBLISHABLE_KEY.includes("PASTE_YOUR")){
    host.innerHTML = '<p class="muted">المتجر جاهز للربط. أضف Publishable key في ملف app.js أولاً.</p>';
    return;
  }
  const {data,error} = await db.from("products").select("*").order("created_at",{ascending:false});
  if(error){ host.innerHTML = '<p class="muted">تعذر تحميل المنتجات. راجع إعدادات Supabase.</p>'; return; }
  currentProducts = data || [];
  $("product-count").textContent = `${currentProducts.length} منتج`;
  host.innerHTML = currentProducts.length ? currentProducts.map(p => `
    <article class="product">
      <img src="${escapeAttr(p.image_url || "https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=700")}" alt="${escapeAttr(p.name)}">
      <h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description || "")}</p>
      <span class="price">${money(p.price)}</span>
    </article>`).join("") : '<p class="muted">لسه مفيش منتجات. قريبًا هتظهر منتجات KAVRO هنا.</p>';
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(s){return escapeHtml(s);}

$("admin-open").onclick=()=>{
  $("admin-modal").classList.remove("hidden");
  if (!db) { message("auth-message","تعذر الاتصال بخدمة تسجيل الدخول. حدّث الصفحة."); return; }
  checkSession();
};
$("close-modal").onclick=()=>$("admin-modal").classList.add("hidden");
$("login-form").onsubmit=async e=>{
  e.preventDefault();
  if (!db) { message("auth-message","تعذر الاتصال بخدمة تسجيل الدخول. حدّث الصفحة."); return; } message("auth-message","جاري تسجيل الدخول...");
  const {error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
  message("auth-message",error ? error.message : "تم تسجيل الدخول.");
  if(!error) checkSession();
};
async function checkSession(){
  if (!db) return;
  const {data:{session}}=await db.auth.getSession();
  $("auth-view").classList.toggle("hidden",!!session);
  $("dashboard-view").classList.toggle("hidden",!session);
  if(session) await loadAdminProducts();
}
$("logout").onclick=async()=>{await db.auth.signOut();checkSession();};
async function isAdmin(){
  const {data:{user},error:userError}=await db.auth.getUser();

  if(userError || !user){
    message("dashboard-message","لم يتم التعرف على المستخدم. سجّل الدخول مرة أخرى.");
    return false;
  }

  const {data,error}=await db
    .from("admin_users")
    .select("user_id")
    .eq("user_id",user.id)
    .maybeSingle();

  if(error){
    message("dashboard-message","خطأ فحص المدير: "+error.message);
    return false;
  }

  if(!data){
    message("dashboard-message","المستخدم غير موجود في جدول المديرين.");
    return false;
  }

  return true;
}
async function loadAdminProducts(){
  if(!(await isAdmin())){message("dashboard-message","الحساب ده مش مضاف كمدير. راجع خطوة إضافة User ID في دليل الإعداد.");$("product-form").classList.add("hidden");return;}
  $("product-form").classList.remove("hidden");
  const {data,error}=await db.from("products").select("*").order("created_at",{ascending:false});
  if(error){message("dashboard-message",error.message);return;}
  $("admin-products").innerHTML=(data||[]).map(p=>`<div class="admin-row">
    <img src="${escapeAttr(p.image_url || "")}" alt="">
    <div class="details"><strong>${escapeHtml(p.name)}</strong><small>${money(p.price)} · المخزون: ${p.stock}</small></div>
    <button class="outline" data-edit="${p.id}">تعديل</button><button class="outline danger" data-delete="${p.id}">حذف</button>
  </div>`).join("") || '<p class="muted">لا توجد منتجات بعد.</p>';
  $("admin-products").querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editProduct(b.dataset.edit,data));
  $("admin-products").querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deleteProduct(b.dataset.delete));
}
function editProduct(id,data){
  const p=data.find(x=>x.id===id); if(!p)return;
  $("edit-id").value=p.id;$("p-name").value=p.name;$("p-description").value=p.description||"";
  $("p-price").value=p.price;$("p-stock").value=p.stock;$("cancel-edit").classList.remove("hidden");
  message("dashboard-message","عدّل البيانات ثم اضغط حفظ المنتج.");
}
$("cancel-edit").onclick=()=>{$("product-form").reset();$("edit-id").value="";$("cancel-edit").classList.add("hidden");};
async function deleteProduct(id){
  if(!confirm("متأكد إنك عايز تحذف المنتج؟"))return;
  const {error}=await db.from("products").delete().eq("id",id);
  message("dashboard-message",error?error.message:"تم حذف المنتج.");
  await loadAdminProducts();await loadProducts();
}
$("product-form").onsubmit=async e=>{
  e.preventDefault();message("dashboard-message","جاري الحفظ...");
  let image_url=null; const file=$("p-image").files[0];
  if(file){
    const ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
    const path=`${crypto.randomUUID()}.${ext}`;
    const {error:uploadError}=await db.storage.from("products").upload(path,file,{upsert:false,contentType:file.type});
    if(uploadError){message("dashboard-message",uploadError.message);return;}
    image_url=db.storage.from("products").getPublicUrl(path).data.publicUrl;
  }
  const id=$("edit-id").value;
  const payload={name:$("p-name").value.trim(),description:$("p-description").value.trim(),price:Number($("p-price").value),stock:Number($("p-stock").value)};
  if(image_url)payload.image_url=image_url;
  const result=id?await db.from("products").update(payload).eq("id",id):await db.from("products").insert(payload);
  if(result.error){message("dashboard-message",result.error.message);return;}
  message("dashboard-message","تم حفظ المنتج بنجاح.");
  $("product-form").reset();$("edit-id").value="";$("cancel-edit").classList.add("hidden");
  await loadAdminProducts();await loadProducts();
};
loadProducts();
