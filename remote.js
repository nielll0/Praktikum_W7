function $(q,all){return all?document.querySelectorAll(q):document.querySelector(q)}
function $$(q,all){return all?document.querySelectorAll(q):document.querySelector(q)}

document.addEventListener("DOMContentLoaded", ()=>{
  const navLinks=$$('nav a',true)
  const sections=[...navLinks].map(a=>$(a.getAttribute("href"))).filter(Boolean)
  const lightbox=$("#lightbox")
  const lightImg=lightbox.querySelector("img")
  const snack=$("#snackbar")
  const form=$("#fanForm")
  const nama=$("#nama"), pesan=$("#pesan")
  const namaHint=$("#namaHint"), pesanHint=$("#pesanHint")
  const hasil=$("#hasil"), greetText=$("#greetText"), greetMsg=$("#greetMsg")
  const list=$("#riwayatList")
  const clearBtn=$("#clearHistory")
  const LS_KEY="birthdayMessages"

  navLinks.forEach(a=>{
    a.addEventListener("click",e=>{
      e.preventDefault()
      const id=a.getAttribute("href")
      const t=$(id)
      if(t) t.scrollIntoView({behavior:"smooth",block:"start"})
    })
  })

  const io=new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      const id="#"+entry.target.id
      const link=document.querySelector(`nav a[href="${id}"]`)
      if(!link) return
      if(entry.isIntersecting){
        navLinks.forEach(l=>l.classList.remove("active"))
        link.classList.add("active")
      }
    })
  },{threshold:.6})
  sections.forEach(s=>io.observe(s))

  const avatar=$("#avatarImg")
  if(avatar){
    avatar.addEventListener("click",()=>{
      lightImg.src=avatar.src
      lightImg.alt=avatar.alt||"Foto"
      lightbox.classList.add("show")
    })
  }
  lightbox.addEventListener("click",e=>{
    if(e.target===lightbox||e.target===lightImg) lightbox.classList.remove("show")
  })
  document.addEventListener("keydown",e=>{ if(e.key==="Escape") lightbox.classList.remove("show") })

  function validate(){
    let ok=true
    namaHint.textContent=""
    pesanHint.textContent=""
    const n=(nama.value||"").trim()
    const p=(pesan.value||"").trim()
    if(n.length<2){namaHint.textContent="Nama minimal 2 huruf";namaHint.classList.add("error");ok=false}else{namaHint.classList.remove("error")}
    if(p.length<8){pesanHint.textContent="Ucapan minimal 8 karakter";pesanHint.classList.add("error");ok=false}else{pesanHint.classList.remove("error")}
    return ok
  }

  form.addEventListener("submit",(e)=>{
    e.preventDefault()
    if(!validate()) return
    const n=nama.value.trim()
    const p=pesan.value.trim()
    greetText.textContent=`${n} selamat ulang tahun 🎉`
    greetMsg.textContent=p
    hasil.classList.remove("hidden")
    showSnack("Ucapan dibuat. Lihat bagian Hasil.")
    saveMessage({nama:n,pesan:p,at:new Date().toISOString()})
    renderHistory()
    fireConfetti({duration:3200,count:200,gravity:0.15,linger:1000,fadeMs:900})
    form.reset()
    $("#hasil").scrollIntoView({behavior:"smooth",block:"start"})
  })

  clearBtn.addEventListener("click",()=>{
    localStorage.removeItem(LS_KEY)
    renderHistory()
    showSnack("Riwayat dibersihkan.")
  })

  function saveMessage(obj){
    try{
      const arr = safeRead()
      arr.unshift(obj)
      if (arr.length > 50) arr.length = 50
      localStorage.setItem(LS_KEY, JSON.stringify(arr))
    }catch{}
  }

  function renderHistory(){
    const arr=safeRead()
    list.innerHTML=""
    if(!arr.length){
      const li=document.createElement("li")
      li.textContent="Belum ada ucapan."
      list.append(li)
      return
    }
    arr.forEach(({nama,pesan,at})=>{
      const li=document.createElement("li")
      const who=document.createElement("div")
      who.className="who"
      who.textContent=`${nama} selamat ulang tahun 🎉`
      const when=document.createElement("div")
      when.className="when"
      when.textContent=formatTime(at)
      const msg=document.createElement("div")
      msg.textContent=pesan
      li.append(who,when,msg)
      list.append(li)
    })
  }

  function safeRead(){
    try{
      const arr=JSON.parse(localStorage.getItem(LS_KEY)||"[]")
      return Array.isArray(arr)?arr:[]
    }catch{return []}
  }

  function formatTime(iso){
    try{
      const d=new Date(iso)
      const pad=n=>String(n).padStart(2,"0")
      return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
    }catch{return ""}
  }

  function showSnack(text){
    snack.textContent=text
    snack.classList.add("show")
    clearTimeout(showSnack.tid)
    showSnack.tid=setTimeout(()=>snack.classList.remove("show"),2200)
  }

  function fireConfetti(opts = {}) {
    const canvas = $("#confetti");
    const ctx = canvas.getContext("2d");

    if (fireConfetti._raf) cancelAnimationFrame(fireConfetti._raf);
    if (fireConfetti._onResize) window.removeEventListener("resize", fireConfetti._onResize);

    const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
    const Wcss = window.innerWidth, Hcss = window.innerHeight;
    canvas.width = Wcss * dpr; canvas.height = Hcss * dpr;
    canvas.style.width = Wcss + "px"; canvas.style.height = Hcss + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const duration = opts.duration ?? 3200;
    const count    = opts.count ?? 200;
    const gravity  = opts.gravity ?? 0.15;
    const drag     = 0.002;
    const spinMin  = -0.2, spinMax = 0.2;
    const linger   = opts.linger ?? 1000;
    const fadeMs   = opts.fadeMs ?? 900;

    canvas.style.opacity = 1;

    const colors = ["#00bcd4","#0284c7","#22a6f2","#38bdf8","#67e8f9","#0ea5e9"];
    const rand = (a,b)=>a + Math.random()*(b-a);

    const parts = Array.from({length: count}, () => ({
      x: rand(0, Wcss),
      y: rand(-Hcss*0.3, -20),
      vx: rand(-1.1, 1.1),
      vy: rand(1.0, 2.3),
      size: rand(4, 8),
      rot: Math.random()*Math.PI*2,
      vrot: rand(spinMin, spinMax),
      life: 0,
      ttl: duration + rand(-500, 500),
      color: colors[(Math.random()*colors.length)|0],
    }));

    let t0 = performance.now();

    function step(t){
      const dt = Math.min((t - t0), 32);
      t0 = t;
      ctx.clearRect(0, 0, Wcss, Hcss);

      let alive = 0;
      for (const p of parts){
        p.life += dt;
        if (p.life >= p.ttl || p.y > Hcss + 30) continue;
        alive++;

        p.vy += gravity;
        p.vx *= (1 - drag);
        p.rot += p.vrot;

        p.x += p.vx * (dt/16);
        p.y += p.vy * (dt/16);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - (p.life / p.ttl));
        ctx.fillStyle = p.color;
        const s = p.size;
        ctx.fillRect(-s/2, -s/2, s, s);
        ctx.restore();
      }

      if (alive > 0){
        fireConfetti._raf = requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          canvas.style.opacity = 0;
          setTimeout(() => {
            ctx.clearRect(0,0,Wcss,Hcss);
            if (fireConfetti._onResize) window.removeEventListener("resize", fireConfetti._onResize);
            fireConfetti._raf = null;
            fireConfetti._onResize = null;
          }, fadeMs);
        }, linger);
      }
    }

    fireConfetti._onResize = () => {
      const W = window.innerWidth, H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener("resize", fireConfetti._onResize, { passive: true });

    fireConfetti._raf = requestAnimationFrame(step);
  }

  renderHistory()
})
