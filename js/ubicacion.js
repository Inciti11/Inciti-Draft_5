(function(){
  /* foco: punto donde se centra la cámara (% de la imagen)
     dot:  punto exacto marcado en la imagen, donde late el halo
     zoom: acercamiento (1 = foto a la altura del visor) */
  const lugares = [
    {n:"ALRÍO",                   nEn:"ALRÍO",                   d:"El proyecto",        dEn:"The project",        foco:[74,50],  dot:[73.1,33.0], movil:[67.5,33.0], zoom:1.35},
    {n:"Luna del Río",            nEn:"Luna del Río",            d:"A pasos",            dEn:"Steps away",         foco:[16,36],  dot:[10.5,28.7], movil:[16,28.7], zMovil:1.25, zoom:1.7},
    {n:"Kristal Mall",            nEn:"Kristal Mall",            d:"A pasos",            dEn:"Steps away",         foco:[46,42],  dot:[46.4,40.0], zoom:1.7},
    {n:"Estatua de Sofía Vergara",nEn:"Sofía Vergara statue",    d:"A pasos",            dEn:"Steps away",         foco:[24,58],  dot:[29.6,58.3], movil:[21.5,58.3], zMovil:1.25, zoom:1.7},
    {n:"Canchas deportivas",      nEn:"Sports courts",           d:"Al frente",          dEn:"On the waterfront",  foco:[38,70],  dot:[43.5,73.5], movil:[33.5,73.5], zMovil:1.25, zoom:1.7},
    {n:"Av. del Río",             nEn:"Av. del Río",             d:"Frente al proyecto", dEn:"At the door",        foco:[50,64],  dot:[52.7,68.1], zoom:1.7},
    {n:"Calle 72",                nEn:"Calle 72",                d:"A una cuadra",       dEn:"One block",          foco:[34,32],  dot:[32.4,31.2], zoom:1.7},
    {n:"Vía 40",                  nEn:"Vía 40",                  d:"A una cuadra",       dEn:"One block",          foco:[56,34],  dot:[58.5,30.9], zoom:1.7}
  ];

  const visor=document.getElementById('visor'),capa=document.getElementById('capa'),
        foto=document.getElementById('foto'),halo=document.getElementById('halo'),
        centro=document.getElementById('centro'),puntos=document.getElementById('puntos');
  if(!visor||!capa||!foto||!halo||!centro||!puntos) return;
  let actual=0, ratio=16/9, visible=false;
  const en=()=>document.body.getAttribute('data-lang')==='en';
  const nom=L=>en()?L.nEn:L.n;
  const dis=L=>en()?L.dEn:L.d;

  const lista=document.getElementById('lista');
  lugares.forEach((L,i)=>{
    puntos.appendChild(document.createElement('span'));
    const li=document.createElement('li'), b=document.createElement('button');
    b.className='ubic__item';
    b.innerHTML=`<span class="num">${String(i+1).padStart(2,'0')}</span><span class="txt"><span class="nom"></span><span class="dis"></span></span>`;
    const nomEl=b.querySelector('.nom'), disEl=b.querySelector('.dis');
    nomEl.textContent=L.n; nomEl.setAttribute('data-en',L.nEn); nomEl.dataset.es=L.n;
    disEl.textContent=L.d; disEl.setAttribute('data-en',L.dEn); disEl.dataset.es=L.d;
    b.onclick=()=>ir(i); li.appendChild(b); lista.appendChild(li);
  });
  // Flechas del teclado en escritorio
  addEventListener('keydown',e=>{
    if(!visible)return;
    if(e.key==='ArrowRight'){ e.preventDefault(); ir(actual+1); }
    if(e.key==='ArrowLeft'){ e.preventDefault(); ir(actual-1); }
  });

  // En móvil se encuadra para que quepa la etiqueta; en escritorio se usa el foco
  function esMobil(){
    return visor.clientWidth / visor.clientHeight <= 1.2;
  }
  function objetivo(L){
    return esMobil() ? (L.movil || L.dot) : L.foco;
  }
  function acercar(L){
    return esMobil() && L.zMovil ? L.zMovil : L.zoom;
  }

  // Calcula la posición de cámara para un foco y zoom dados
  function camara(fx,fy,z){
    const W=visor.clientWidth, H=visor.clientHeight;
    if(W/H>1.2) z=Math.max(1,z*.85);                    // en escritorio se acerca un poco menos
    const w=H*ratio*z, h=H*z;
    let x=W/2 - w*fx/100, y=H/2 - h*fy/100;
    x=Math.min(0,Math.max(W-w,x)); y=Math.min(0,Math.max(H-h,y));   // no mostrar bordes
    return `translate(${x}px,${y}px) scale(${z})`;
  }

  let anim=null, previo=null;
  function encuadrar(animar){
    const L=lugares[actual], H=visor.clientHeight;
    capa.style.width=H*ratio+'px'; capa.style.height=H+'px';
    halo.style.left=L.dot[0]+'%'; halo.style.top=L.dot[1]+'%';
    const tgt=objetivo(L);
    const destino=camara(tgt[0],tgt[1],acercar(L));
    const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;

    if(animar && previo && !quieto){
      const desde=getComputedStyle(capa).transform;
      if(anim) anim.cancel();
      const prevT=objetivo(previo) || tgt;
      const dx=tgt[0]-prevT[0], dy=tgt[1]-prevT[1];
      const dist=Math.hypot(dx,dy);                       // en % de la imagen
      const dur=Math.min(2600, 1100 + dist*28);
      const cuadros=[{transform:desde}];
      if(dist>15){
        const zMin=Math.min(acercar(L),acercar(previo)), alejar=Math.max(1, zMin - Math.min(.55, dist/90));
        cuadros.push({transform:camara((tgt[0]+prevT[0])/2,(tgt[1]+prevT[1])/2,alejar), offset:.5});
      }
      cuadros.push({transform:destino});
      anim=capa.animate(cuadros,{duration:dur, easing:'cubic-bezier(.45,.05,.25,1)'});
    }
    capa.style.transform=destino;
    previo=L;
  }

  function pintarTextos(){
    const L=lugares[actual];
    document.getElementById('nombre').textContent=nom(L);
    document.getElementById('dist').textContent=dis(L);
    lista.querySelectorAll('.ubic__item').forEach((b,j)=>{
      const Lj=lugares[j];
      b.querySelector('.nom').textContent=nom(Lj);
      b.querySelector('.dis').textContent=dis(Lj);
    });
    document.getElementById('prev').setAttribute('aria-label',en()?'Previous place':'Lugar anterior');
    document.getElementById('next').setAttribute('aria-label',en()?'Next place':'Lugar siguiente');
  }

  function ir(i){
    actual=(i+lugares.length)%lugares.length;
    halo.classList.remove('is-on'); void halo.offsetWidth; halo.classList.add('is-on');
    encuadrar(true);
    [...puntos.children].forEach((p,j)=>p.classList.toggle('is-on',j===actual));
    lista.querySelectorAll('.ubic__item').forEach((b,j)=>{b.classList.toggle('is-on',j===actual);b.setAttribute('aria-current',j===actual?'true':'false');});
    centro.classList.remove('entra'); centro.classList.add('sale');
    setTimeout(()=>{
      pintarTextos();
      centro.classList.remove('sale'); void centro.offsetWidth; centro.classList.add('entra');
    },200);
  }

  document.getElementById('prev').onclick=()=>ir(actual-1);
  document.getElementById('next').onclick=()=>ir(actual+1);

  // Deslizar con el dedo sobre la foto
  let x0=null;
  visor.addEventListener('pointerdown',e=>x0=e.clientX);
  visor.addEventListener('pointerup',e=>{ if(x0===null)return; const dx=e.clientX-x0; if(Math.abs(dx)>40) ir(actual+(dx<0?1:-1)); x0=null; });

  // Al cargar: foto completa. Al llegar con el scroll: vuela hacia el proyecto.
  const listo=()=>{
    if(foto.naturalWidth) ratio=foto.naturalWidth/foto.naturalHeight;
    const H=visor.clientHeight;
    capa.style.width=H*ratio+'px'; capa.style.height=H+'px';
    capa.style.transform=camara(50,50,1);
    previo={foco:[50,50],dot:[50,50],zoom:1};
    pintarTextos();
    let arrancó=false;
    new IntersectionObserver(([e])=>{
      visible=e.isIntersecting;
      if(e.intersectionRatio>=.5 && !arrancó){ arrancó=true; setTimeout(()=>ir(0),250); }
    },{threshold:[0,.5]}).observe(visor);
  };
  foto.complete?listo():foto.addEventListener('load',listo);
  addEventListener('resize',()=>encuadrar(false));
  new MutationObserver(()=>pintarTextos()).observe(document.body,{attributes:true,attributeFilter:['data-lang']});
})();
