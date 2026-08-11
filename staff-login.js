(function(){
  const LANG_KEY='luckyLang';
  const TEXT={
    th:{intro:'สำหรับเจ้าของร้านและพนักงานเท่านั้น',btn:'เข้าสู่ระบบ',working:'กำลังตรวจสอบ...',back:'กลับหน้าเว็บไซต์',fail:'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง หรือยังไม่ได้สร้างบัญชีพนักงานใน Supabase'},
    en:{intro:'For the owner and authorized staff only.',btn:'Sign in',working:'Checking...',back:'Back to website',fail:'Incorrect username/password, or this staff account has not been created in Supabase yet.'}
  };
  const q=s=>document.querySelector(s);
  const lang=(localStorage.getItem(LANG_KEY)||'th')==='en'?'en':'th';
  const t=TEXT[lang];
  q('#loginIntro').textContent=t.intro;q('#loginBtn').textContent=t.btn;q('#backText').textContent=t.back;
  const form=q('#staffLoginForm'),error=q('#loginError'),btn=q('#loginBtn');

  (async()=>{
    try{if(window.StaffAuth && await StaffAuth.ensureSession()){location.replace('admin.html')}}catch{}
  })();

  form.addEventListener('submit',async function(e){
    e.preventDefault();error.style.display='none';btn.disabled=true;btn.textContent=t.working;
    try{
      const result=await StaffAuth.login(q('#loginUsername').value.trim(),q('#loginPassword').value);
      if(result?.ok){form.reset();location.replace('admin.html');return}
      error.textContent=t.fail;error.style.display='block';
    }catch(err){error.textContent=t.fail;error.style.display='block'}
    finally{btn.disabled=false;btn.textContent=t.btn}
  });
})();
