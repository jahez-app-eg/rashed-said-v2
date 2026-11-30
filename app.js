(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
gsap.registerPlugin(ScrollTrigger);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

// smooth scroll (desktop only; native feel on touch)
let lenis=null;
if(fine&&!reduce&&window.Lenis){
  lenis=new Lenis({duration:1.15,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t))});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();
  lenis?lenis.scrollTo(t,{offset:0}):t.scrollIntoView({behavior:reduce?'auto':'smooth'});
}));

// initial states for split lines
gsap.set('.hero .ln>span',{yPercent:110});
gsap.set(['.hero .eyebrow','.hero .lead','.hero .cta-row','.nav'],{autoAlpha:0,y:24});
gsap.set('.hero-photo',{autoAlpha:0,scale:1.08});

// loader
const count=$('#count'),bar=$('#bar'),state={n:0};
function intro(){
  const tl=gsap.timeline({defaults:{ease:'expo.out'}});
  tl.to('.loader-name span',{y:0,yPercent:0,duration:1,stagger:.12,startAt:{y:'110%'}})
    .to('.loader-count,.loader-bar',{opacity:1},0)
    .to(state,{n:100,duration:1.4,ease:'power2.inOut',onUpdate(){count.textContent=Math.round(state.n);bar.style.transform='scaleX('+state.n/100+')'}},0.1)
    .to('.loader-name span',{yPercent:-110,duration:.7,ease:'expo.in',stagger:.06},'+=.15')
    .to('.loader',{yPercent:-100,duration:.9,ease:'expo.inOut'},'-=.25')
    .to('.hero-photo',{autoAlpha:1,scale:1,duration:1.6},'-=.5')
    .to('.hero .ln>span',{yPercent:0,duration:1.2,stagger:.1},'-=1.3')
    .to(['.nav','.hero .eyebrow','.hero .lead','.hero .cta-row'],{autoAlpha:1,y:0,duration:1,stagger:.1},'-=.9')
    .set('.loader',{display:'none'});
}
const go=()=>reduce?(gsap.set('.loader',{display:'none'}),gsap.set(['.hero .ln>span'],{yPercent:0}),gsap.set(['.nav','.hero .eyebrow','.hero .lead','.hero .cta-row','.hero-photo'],{autoAlpha:1,y:0,scale:1})):intro();
(document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).then(go);

// hero parallax
if(!reduce){
  gsap.to('.hero-photo',{yPercent:8,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.giant',{yPercent:-18,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.r1',{scale:1.25,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.utils.toArray('.r2,.r3').forEach((r,i)=>gsap.to(r,{scale:1.1+i*.05,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}}));
}

// split-line reveals for other headings
$$('.split').forEach(h=>{
  if(h.closest('.hero'))return;
  const spans=$$('.ln>span',h);
  gsap.set(spans,{yPercent:reduce?0:110});
  if(!reduce)gsap.to(spans,{yPercent:0,duration:1.1,stagger:.12,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 85%'}});
});
// generic fade-ups
['.about-copy .body','.ticks li','.goals .fine','.proof .body','.contact .lead','.socials a','.contact .eyebrow'].forEach(sel=>{
  $$(sel).forEach((el,i)=>{if(reduce)return;gsap.from(el,{y:30,opacity:0,duration:.9,ease:'power3.out',delay:(i%4)*.08,scrollTrigger:{trigger:el,start:'top 92%'}})});
});

// image reveal
$$('[data-reveal-img]').forEach(w=>{
  const img=$('img',w);
  if(reduce){w.style.clipPath='none';img.style.transform='none';return}
  gsap.to(w,{clipPath:'inset(0 0 0% 0)',duration:1.4,ease:'expo.inOut',scrollTrigger:{trigger:w,start:'top 80%'}});
  gsap.to(img,{scale:1,duration:1.8,ease:'expo.out',scrollTrigger:{trigger:w,start:'top 80%'}});
  gsap.to(img,{yPercent:-6,ease:'none',scrollTrigger:{trigger:w,start:'top bottom',end:'bottom top',scrub:true}});
});

// goals accordion
const goals=$$('.goal');
function open(g){goals.forEach(x=>x.classList.toggle('open',x===g&&!x.classList.contains('open')))}
goals.forEach(g=>{
  g.addEventListener('click',e=>{if(e.target.closest('a'))return;open(g)});
  g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(g)}});
  if(fine)g.addEventListener('mouseenter',()=>{goals.forEach(x=>x.classList.toggle('open',x===g))});
});
if(fine)$('#goalList').addEventListener('mouseleave',()=>goals.forEach(x=>x.classList.remove('open')));
goals[0].classList.add('open');

// method steps + progress
const steps=$$('.step'),prog=$('#mProg');
steps.forEach((s,i)=>ScrollTrigger.create({trigger:s,start:'top 62%',end:'bottom 62%',onToggle:self=>{if(self.isActive){steps.forEach(x=>x.classList.toggle('on',x===s))}}}));
ScrollTrigger.create({trigger:'.m-steps',start:'top 60%',end:'bottom 70%',scrub:true,onUpdate:s=>prog.style.transform='scaleX('+s.progress+')'});

// tilt card
const tilt=$('#tilt');
if(fine&&!reduce){
  tilt.addEventListener('mousemove',e=>{
    const r=tilt.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    gsap.to(tilt,{rotationY:(x-.5)*16,rotationX:-(y-.5)*16,duration:.5,ease:'power2.out',transformPerspective:900});
    tilt.style.setProperty('--gx',x*100+'%');tilt.style.setProperty('--gy',y*100+'%');
  });
  tilt.addEventListener('mouseleave',()=>gsap.to(tilt,{rotationX:0,rotationY:0,duration:.8,ease:'elastic.out(1,.6)'}));
}
if(!reduce)gsap.from(tilt,{y:80,opacity:0,rotate:2,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:tilt,start:'top 85%'}});

// cursor + magnetic
if(fine){
  const cur=$('.cursor'),xTo=gsap.quickTo(cur,'x',{duration:.25,ease:'power3'}),yTo=gsap.quickTo(cur,'y',{duration:.25,ease:'power3'});
  addEventListener('mousemove',e=>{xTo(e.clientX);yTo(e.clientY)});
  $$('a,.goal,.tilt').forEach(el=>{el.addEventListener('mouseenter',()=>cur.classList.add('big'));el.addEventListener('mouseleave',()=>cur.classList.remove('big'))});
  $$('[data-mag]').forEach(el=>{
    const s=el.classList.contains('wa')?.35:.25;
    el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();gsap.to(el,{x:(e.clientX-r.left-r.width/2)*s,y:(e.clientY-r.top-r.height/2)*s,duration:.4,ease:'power3.out'})});
    el.addEventListener('mouseleave',()=>gsap.to(el,{x:0,y:0,duration:.9,ease:'elastic.out(1,.4)'}));
  });
  // spotlight follows cursor in hero rings
  const hero=$('#hero');
  hero.addEventListener('mousemove',e=>{
    const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    gsap.to('.hero-photo',{x:x*-18,y:y*-12,duration:.8,ease:'power2.out',overwrite:'auto'});
    gsap.to('.ring',{x:x*30,y:y*20,duration:1.2,ease:'power2.out',overwrite:'auto'});
  });
}

// nav hide/show
const nav=$('#nav');let last=0;
ScrollTrigger.create({start:0,end:'max',onUpdate:s=>{
  const y=s.scroll();nav.classList.toggle('solid',y>60);
  nav.classList.toggle('hide',y>last&&y>400);last=y;
}});
})();
