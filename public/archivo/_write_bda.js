const fs = require('fs');
const path = require('path');

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<meta name="description" content="Buenos dias, Aracely — una experiencia artistica interactiva llena de luz, paz y amor centrado en Dios.">
<title>Buenos dias, Aracely &#127799;</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;1,400&family=Nunito:wght@300;400;600&family=Dancing+Script:wght@700&display=swap" rel="stylesheet">
<style>
/* =============================================================
   TOKENS GLOBALES — Variables CSS
   ============================================================= */
:root{
  --dawn-deep:#1a0f2e;
  --dawn-gold:#ffe082;
  --dawn-rose:#f48fb1;
  --dawn-peach:#ffccbc;
  --glass-warm:rgba(255,248,240,0.08);
  --glass-border:rgba(255,200,150,0.20);
  --ease-spring:cubic-bezier(.34,1.56,.64,1);
  --ease-soft:cubic-bezier(.25,.46,.45,.94);
}
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
html{scroll-behavior:smooth;overflow-x:hidden;}
body{font-family:'Nunito',sans-serif;background:var(--dawn-deep);color:#fff8f0;overflow-x:hidden;min-height:100vh;-webkit-font-smoothing:antialiased;}

/* =============================================================
   LOADER
   ============================================================= */
#loader{position:fixed;inset:0;z-index:9999;background:var(--dawn-deep);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;transition:opacity .8s,visibility .8s;}
#loader.hidden{opacity:0;visibility:hidden;pointer-events:none;}
.loader-sun{width:60px;height:60px;border-radius:50%;background:radial-gradient(circle,#ffe082 0%,#ff8f00 60%,#e65100 100%);box-shadow:0 0 40px rgba(255,152,0,.8),0 0 80px rgba(255,152,0,.4);animation:ldrPulse 1.6s ease-in-out infinite;}
@keyframes ldrPulse{0%,100%{transform:scale(.9);}50%{transform:scale(1.1);box-shadow:0 0 70px rgba(255,152,0,.9);}}
.loader-text{font-family:'Dancing Script',cursive;font-size:clamp(1.4rem,5vw,2rem);color:var(--dawn-gold);letter-spacing:2px;}
.loader-bar{width:180px;height:3px;background:rgba(255,255,255,.1);border-radius:99px;overflow:hidden;}
.loader-bar-fill{height:100%;width:0;background:linear-gradient(90deg,var(--dawn-gold),var(--dawn-rose));border-radius:99px;animation:ldrFill 2.4s var(--ease-soft) forwards;}
@keyframes ldrFill{0%{width:0;}100%{width:100%;}}

/* =============================================================
   ESCENA JARDIN
   ============================================================= */
#scene-garden{width:100%;height:100vh;min-height:600px;position:relative;overflow:hidden;}
#canvas-sky{position:absolute;inset:0;width:100%;height:100%;z-index:1;}
#canvas-petals{position:absolute;inset:0;z-index:7;pointer-events:none;}

/* NUBES */
#clouds-layer{position:absolute;inset:0;width:100%;height:55%;z-index:2;pointer-events:none;overflow:hidden;}
.cloud-svg{position:absolute;filter:blur(1.8px);}
.cloud-svg:nth-child(1){top:8%;opacity:.52;animation:cldDrift 90s linear infinite;}
.cloud-svg:nth-child(2){top:21%;opacity:.30;animation:cldDrift 125s linear -52s infinite;}
.cloud-svg:nth-child(3){top:13%;opacity:.38;animation:cldDrift 155s linear -82s infinite;}
@keyframes cldDrift{from{transform:translateX(-310px);}to{transform:translateX(calc(100vw + 310px));}}

/* JARDIN SVG */
#garden-layer{position:absolute;bottom:0;left:0;width:100%;height:55%;z-index:3;pointer-events:none;}

/* TULIPAN CONTENEDOR */
#tulip-container{position:absolute;bottom:27%;left:50%;transform:translateX(-50%);z-index:5;cursor:pointer;touch-action:none;width:clamp(88px,22vw,148px);height:clamp(176px,42vw,296px);}
#tulip-svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 8px 22px rgba(0,0,0,.38));}
#tulip-stem-group{transform-origin:50% 100%;}
#tulip-leaf-left{transform-origin:70% 80%;}
#tulip-leaf-right{transform-origin:30% 80%;}
.tulip-petal{transform-origin:50% 100%;animation:ptlBreathe 4s ease-in-out infinite;}
.tulip-petal:nth-child(1){animation-delay:0s}
.tulip-petal:nth-child(2){animation-delay:.4s}
.tulip-petal:nth-child(3){animation-delay:.8s}
.tulip-petal:nth-child(4){animation-delay:1.2s}
.tulip-petal:nth-child(5){animation-delay:.2s}
.tulip-petal:nth-child(6){animation-delay:.6s}
.tulip-petal:nth-child(7){animation-delay:1s}
@keyframes ptlBreathe{0%,100%{transform:scale(1);}50%{transform:scale(1.028);}}

/* MARIPOSAS */
#butterflies-layer{position:absolute;inset:0;z-index:6;pointer-events:none;}
.butterfly{position:absolute;width:clamp(24px,6.5vw,38px);height:clamp(19px,5vw,30px);}
.bwing{animation:bwFlap .36s ease-in-out infinite alternate;transform-origin:50% 60%;}
.bwing.r{animation:bwFlapR .36s ease-in-out infinite alternate;transform-origin:50% 60%;}
@keyframes bwFlap{from{transform:scaleX(1);}to{transform:scaleX(.1);}}
@keyframes bwFlapR{from{transform:scaleX(-1);}to{transform:scaleX(-.1);}}

/* UI OVERLAY */
#scene-ui{position:absolute;top:0;left:0;right:0;z-index:8;padding:clamp(18px,5vw,36px) clamp(16px,5vw,32px);display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;}
#scene-greeting{font-family:'Dancing Script',cursive;font-size:clamp(2rem,8vw,4rem);color:#fff;text-shadow:0 2px 20px rgba(255,120,50,.8),0 0 60px rgba(255,200,100,.5);line-height:1.1;text-align:center;opacity:0;transform:translateY(-12px);animation:uiReveal 1.2s 2.6s var(--ease-spring) forwards;}
#scene-subtitle{font-size:clamp(.68rem,2.2vw,.85rem);letter-spacing:3px;text-transform:uppercase;color:var(--dawn-gold);opacity:0;animation:uiReveal 1s 3.1s ease forwards;}
@keyframes uiReveal{to{opacity:1;transform:translateY(0);}}

/* BOTON CARTA */
#btn-letter{position:absolute;bottom:clamp(22px,5.5vw,42px);left:50%;transform:translateX(-50%);z-index:9;padding:13px 30px;background:rgba(255,248,240,.10);border:1.5px solid rgba(255,220,160,.35);border-radius:50px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;font-family:'Nunito',sans-serif;font-size:clamp(.78rem,2.3vw,.92rem);font-weight:600;letter-spacing:2px;cursor:pointer;transition:all .35s ease;white-space:nowrap;opacity:0;animation:uiReveal 1s 3.6s ease forwards;box-shadow:0 0 28px rgba(255,152,0,.18);}
#btn-letter:hover,#btn-letter:focus{background:rgba(255,180,80,.22);border-color:rgba(255,200,100,.65);box-shadow:0 0 44px rgba(255,152,0,.45);transform:translateX(-50%) scale(1.04);outline:none;}
#btn-letter:active{transform:translateX(-50%) scale(.96);}

/* SCROLL HINT */
#scroll-hint{position:absolute;bottom:clamp(82px,15vw,108px);left:50%;transform:translateX(-50%);z-index:9;display:flex;flex-direction:column;align-items:center;gap:6px;opacity:0;animation:hintReveal 1s 4.3s ease forwards;pointer-events:none;}
@keyframes hintReveal{to{opacity:.58;}}
.hint-arrow{width:1.5px;height:28px;background:linear-gradient(to bottom,transparent,var(--dawn-gold));animation:hintBounce 1.8s ease-in-out infinite;}
@keyframes hintBounce{0%,100%{transform:translateY(0);opacity:.58;}50%{transform:translateY(6px);opacity:1;}}
.hint-text{font-size:.63rem;letter-spacing:2px;text-transform:uppercase;color:var(--dawn-gold);}

/* =============================================================
   ESCENA CARTA
   ============================================================= */
#scene-letter{position:relative;z-index:2;padding:clamp(40px,8vw,80px) clamp(16px,5vw,40px);background:linear-gradient(180deg,rgba(26,15,46,0) 0%,rgba(26,15,46,.94) 7%,rgba(18,10,30,1) 38%,rgba(12,5,20,1) 100%);}
.letter-wrapper{max-width:680px;margin:0 auto;}
.letter-header{text-align:center;margin-bottom:36px;}
.letter-icon{font-size:clamp(2rem,6vw,3rem);margin-bottom:8px;display:block;}
.letter-date{font-size:.75rem;letter-spacing:3px;text-transform:uppercase;color:var(--dawn-gold);opacity:.72;}
.letter-title{font-family:'Dancing Script',cursive;font-size:clamp(1.8rem,6vw,2.8rem);color:var(--dawn-gold);margin-top:6px;text-shadow:0 0 22px rgba(255,200,80,.5);}
.letter-body{display:flex;flex-direction:column;gap:28px;}
.letter-paragraph{font-family:'Lora',serif;font-size:clamp(.9rem,2.5vw,1.05rem);line-height:1.9;color:rgba(255,240,220,.9);opacity:0;transform:translateY(14px);transition:opacity .7s ease,transform .7s ease;}
.letter-paragraph.visible{opacity:1;transform:translateY(0);}
.tw-cursor{display:inline-block;width:2px;height:1em;background:var(--dawn-gold);margin-left:2px;vertical-align:middle;animation:twBlink .8s step-end infinite;}
@keyframes twBlink{0%,100%{opacity:1;}50%{opacity:0;}}
.letter-signature{margin-top:36px;text-align:right;font-family:'Dancing Script',cursive;font-size:clamp(1.2rem,4vw,1.7rem);color:var(--dawn-rose);opacity:0;transform:translateY(10px);transition:opacity .8s ease .3s,transform .8s ease .3s;}
.letter-signature.visible{opacity:1;transform:translateY(0);}

/* =============================================================
   ESCENA VERSICULOS
   ============================================================= */
#scene-verses{padding:clamp(40px,8vw,80px) clamp(16px,5vw,40px);background:linear-gradient(180deg,rgba(12,5,20,1) 0%,rgba(30,10,40,1) 100%);}
.verse-wrapper{max-width:680px;margin:0 auto;display:flex;flex-direction:column;gap:28px;}
.verse-section-title{font-family:'Dancing Script',cursive;font-size:clamp(1.4rem,5vw,2.2rem);color:var(--dawn-gold);text-align:center;margin-bottom:10px;}
.verse-card{background:var(--glass-warm);border:1px solid var(--glass-border);border-radius:20px;padding:clamp(20px,5vw,32px);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transform:translateY(20px);transition:opacity .7s ease,transform .7s ease;}
.verse-card.visible{opacity:1;transform:translateY(0);}
.verse-ref{font-size:.72rem;letter-spacing:3px;text-transform:uppercase;color:var(--dawn-gold);margin-bottom:10px;opacity:.82;}
.verse-text{font-family:'Lora',serif;font-style:italic;font-size:clamp(.88rem,2.5vw,1rem);line-height:1.86;color:rgba(255,235,210,.93);}

/* =============================================================
   ESCENA FRASES
   ============================================================= */
#scene-phrases{padding:clamp(40px,8vw,80px) clamp(16px,5vw,40px);background:linear-gradient(180deg,rgba(30,10,40,1) 0%,rgba(40,15,20,1) 100%);}
.phrases-wrapper{max-width:680px;margin:0 auto;}
.phrases-title{font-family:'Dancing Script',cursive;font-size:clamp(1.4rem,5vw,2.2rem);color:var(--dawn-rose);text-align:center;margin-bottom:28px;}
#phrase-display{min-height:100px;display:flex;align-items:center;justify-content:center;text-align:center;}
#phrase-text{font-family:'Lora',serif;font-style:italic;font-size:clamp(1rem,3vw,1.25rem);line-height:1.75;color:rgba(255,235,210,.95);opacity:0;transform:scale(.96);transition:opacity .6s ease,transform .6s ease;}
#phrase-text.active{opacity:1;transform:scale(1);}
.phrase-dots{display:flex;justify-content:center;gap:8px;margin-top:24px;}
.phrase-dot{width:6px;height:6px;border-radius:50%;background:rgba(255,200,100,.25);cursor:pointer;border:none;padding:0;transition:background .3s,transform .3s;}
.phrase-dot.active{background:var(--dawn-gold);transform:scale(1.38);}

/* =============================================================
   PIE DE PAGINA
   ============================================================= */
#scene-footer{padding:clamp(30px,6vw,60px) clamp(16px,5vw,40px) clamp(50px,10vw,80px);background:rgba(12,5,20,1);text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;}
.footer-flower{font-size:clamp(2.5rem,7vw,4rem);animation:ftPulse 4s ease-in-out infinite;}
@keyframes ftPulse{0%,100%{transform:scale(1);}50%{transform:scale(1.08) rotate(3deg);}}
.footer-text{font-family:'Dancing Script',cursive;font-size:clamp(1rem,3.5vw,1.5rem);color:var(--dawn-gold);opacity:.84;}
.footer-sub{font-size:.7rem;letter-spacing:3px;text-transform:uppercase;color:rgba(255,200,100,.35);}

/* =============================================================
   MODAL CARTA COMPLETA
   ============================================================= */
#modal-letter{position:fixed;inset:0;z-index:1000;background:rgba(10,5,20,.96);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);display:flex;align-items:center;justify-content:center;padding:clamp(12px,4vw,32px);opacity:0;visibility:hidden;transition:opacity .5s ease,visibility .5s;}
#modal-letter.open{opacity:1;visibility:visible;}
.modal-inner{width:100%;max-width:660px;max-height:90vh;background:rgba(30,15,50,.92);border:1px solid rgba(255,200,100,.2);border-radius:24px;padding:clamp(24px,6vw,48px);overflow-y:auto;position:relative;scrollbar-width:thin;scrollbar-color:rgba(255,200,100,.3) transparent;}
.modal-inner::-webkit-scrollbar{width:4px;}
.modal-inner::-webkit-scrollbar-thumb{background:rgba(255,200,100,.3);border-radius:99px;}
#modal-close{position:absolute;top:16px;right:16px;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);color:#fff;font-size:1rem;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .2s;}
#modal-close:hover{background:rgba(255,100,50,.3);}
.modal-letter-title{font-family:'Dancing Script',cursive;font-size:clamp(1.8rem,6vw,2.6rem);color:var(--dawn-gold);text-align:center;margin-bottom:28px;}
.modal-body p{font-family:'Lora',serif;font-size:clamp(.9rem,2.5vw,1rem);line-height:1.95;color:rgba(255,238,210,.92);margin-bottom:20px;}
.modal-sig{font-family:'Dancing Script',cursive;font-size:clamp(1.1rem,3.5vw,1.5rem);color:var(--dawn-rose);text-align:right;margin-top:28px;}

/* =============================================================
   EFECTOS INTERACCION
   ============================================================= */
.petal-burst{position:fixed;pointer-events:none;z-index:10000;border-radius:50% 0 50% 0;animation:ptlFall 1.8s ease-out forwards;}
@keyframes ptlFall{0%{transform:translate(0,0) rotate(0deg) scale(1);opacity:.9;}100%{transform:translate(var(--tx),var(--ty)) rotate(var(--tr)) scale(.12);opacity:0;}}
.tulip-glow{position:fixed;pointer-events:none;z-index:10001;border-radius:50%;background:radial-gradient(circle,rgba(255,200,80,.65) 0%,rgba(255,150,50,0) 70%);animation:glowFade 1.2s ease-out forwards;}
@keyframes glowFade{0%{transform:scale(.28);opacity:1;}100%{transform:scale(2);opacity:0;}}

/* =============================================================
   RESPONSIVE
   ============================================================= */
@media(min-width:430px){#tulip-container{bottom:25%;width:clamp(100px,20vw,148px);}}
@media(min-width:768px){#scene-garden{height:100vh;}#tulip-container{bottom:24%;width:clamp(118px,15vw,168px);height:clamp(236px,38vw,336px);}}
@media(min-width:1024px){#tulip-container{bottom:22%;width:152px;height:306px;}}
@media(min-width:1920px){#tulip-container{width:198px;height:396px;}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms !important;transition-duration:.01ms !important;}}
</style>
</head>
<body>

<!-- =========================================================
     LOADER
     ========================================================= -->
<div id="loader">
  <div class="loader-sun"></div>
  <div class="loader-text">Buenos dias, Aracely</div>
  <div class="loader-bar"><div class="loader-bar-fill"></div></div>
</div>

<!-- =========================================================
     ESCENA 1 — JARDIN
     ========================================================= -->
<section id="scene-garden">
  <canvas id="canvas-sky"></canvas>
  <canvas id="canvas-petals"></canvas>

  <!-- NUBES -->
  <div id="clouds-layer">
    <svg class="cloud-svg" width="230" height="72" viewBox="0 0 230 72" fill="none" style="top:8%">
      <ellipse cx="72" cy="52" rx="68" ry="28" fill="rgba(255,245,235,.72)"/>
      <ellipse cx="115" cy="40" rx="56" ry="33" fill="rgba(255,245,235,.76)"/>
      <ellipse cx="162" cy="50" rx="52" ry="25" fill="rgba(255,245,235,.72)"/>
      <ellipse cx="98" cy="30" rx="40" ry="27" fill="rgba(255,250,245,.82)"/>
    </svg>
    <svg class="cloud-svg" width="165" height="56" viewBox="0 0 165 56" fill="none" style="top:21%">
      <ellipse cx="57" cy="39" rx="52" ry="22" fill="rgba(255,235,210,.62)"/>
      <ellipse cx="93" cy="29" rx="44" ry="27" fill="rgba(255,240,220,.67)"/>
      <ellipse cx="130" cy="37" rx="39" ry="21" fill="rgba(255,235,210,.62)"/>
    </svg>
    <svg class="cloud-svg" width="142" height="50" viewBox="0 0 142 50" fill="none" style="top:13%">
      <ellipse cx="46" cy="34" rx="43" ry="20" fill="rgba(255,220,200,.48)"/>
      <ellipse cx="82" cy="25" rx="37" ry="22" fill="rgba(255,225,205,.53)"/>
      <ellipse cx="112" cy="32" rx="34" ry="18" fill="rgba(255,220,200,.48)"/>
    </svg>
  </div>

  <!-- JARDIN SVG -->
  <svg id="garden-layer" viewBox="0 0 390 220" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs>
      <linearGradient id="soilGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5d4037"/>
        <stop offset="100%" stop-color="#3e2723"/>
      </linearGradient>
      <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#66bb6a"/>
        <stop offset="100%" stop-color="#2e7d32"/>
      </linearGradient>
      <filter id="sfBlur"><feGaussianBlur stdDeviation="1.5"/></filter>
    </defs>

    <!-- Suelo base -->
    <rect x="0" y="158" width="390" height="62" fill="url(#soilGrad)"/>

    <!-- Cesped ondulado superior -->
    <path d="M0,160 Q20,147 40,160 Q60,147 80,160 Q100,149 120,160 Q140,149 160,160 Q180,149 200,160 Q220,148 240,160 Q260,149 280,160 Q300,149 320,160 Q340,148 360,160 Q375,149 390,160 L390,176 Q360,167 330,177 Q300,167 270,177 Q240,167 210,177 Q180,167 150,177 Q120,167 90,177 Q60,167 30,177 Q15,170 0,177 Z" fill="url(#grassGrad)"/>

    <!-- Briznas izquierda -->
    <g opacity=".9">
      <path d="M14,161 C11,143 9,130 13,117 C17,130 17,143 19,161" fill="#43a047"/>
      <path d="M24,161 C23,145 25,132 21,120 C19,133 21,146 22,161" fill="#388e3c"/>
      <path d="M35,161 C33,141 32,124 36,110 C39,124 40,141 39,161" fill="#4caf50"/>
      <path d="M7,161 C5,144 6,134 3,122 C1,135 3,145 4,161" fill="#2e7d32"/>
      <path d="M49,161 C51,143 48,130 52,118 C55,130 54,143 53,161" fill="#388e3c"/>
      <path d="M60,161 C59,146 61,133 58,122 C56,134 58,147 57,161" fill="#4caf50"/>
    </g>

    <!-- Briznas derecha -->
    <g opacity=".9">
      <path d="M341,161 C339,143 337,130 341,117 C344,130 344,143 346,161" fill="#43a047"/>
      <path d="M356,161 C357,145 359,132 355,120 C353,133 355,146 354,161" fill="#388e3c"/>
      <path d="M369,161 C368,141 367,124 371,110 C374,124 374,141 374,161" fill="#4caf50"/>
      <path d="M379,161 C378,144 379,134 376,122 C374,135 376,145 377,161" fill="#2e7d32"/>
      <path d="M387,161 C389,143 386,130 390,118 C393,130 392,143 392,161" fill="#388e3c"/>
      <path d="M332,161 C331,146 333,133 330,122 C328,134 330,147 329,161" fill="#4caf50"/>
    </g>

    <!-- Planta izquierda -->
    <g transform="translate(58,108)" opacity=".92">
      <line x1="0" y1="50" x2="0" y2="5" stroke="#388e3c" stroke-width="1.5"/>
      <ellipse cx="-8" cy="22" rx="9" ry="5" fill="#43a047" transform="rotate(-25,-8,22)"/>
      <ellipse cx="8" cy="15" rx="8" ry="4.5" fill="#4caf50" transform="rotate(20,8,15)"/>
      <ellipse cx="0" cy="6" rx="7" ry="4" fill="#66bb6a" transform="rotate(-5,0,6)"/>
    </g>

    <!-- Margarita derecha -->
    <g transform="translate(318,114)" opacity=".92">
      <line x1="0" y1="42" x2="0" y2="3" stroke="#388e3c" stroke-width="1.2"/>
      <ellipse cx="-6" cy="21" rx="7" ry="4" fill="#43a047" transform="rotate(-20,-6,21)"/>
      <ellipse cx="6" cy="15" rx="6" ry="3.5" fill="#4caf50" transform="rotate(15,6,15)"/>
      <circle cx="0" cy="3" r="4" fill="#fff9c4"/>
      <ellipse cx="0" cy="-2" rx="2.5" ry="4" fill="white" opacity=".85"/>
      <ellipse cx="4" cy="0" rx="2.5" ry="4" fill="white" opacity=".85" transform="rotate(72,4,0)"/>
      <ellipse cx="3" cy="5" rx="2.5" ry="4" fill="white" opacity=".85" transform="rotate(144,3,5)"/>
      <ellipse cx="-3" cy="5" rx="2.5" ry="4" fill="white" opacity=".85" transform="rotate(216,-3,5)"/>
      <ellipse cx="-4" cy="0" rx="2.5" ry="4" fill="white" opacity=".85" transform="rotate(288,-4,0)"/>
      <circle cx="0" cy="3" r="2.5" fill="#ffca28"/>
    </g>

    <!-- Florecitas pequenas -->
    <g transform="translate(100,141)" opacity=".68">
      <line x1="0" y1="17" x2="0" y2="2" stroke="#388e3c" stroke-width="1"/>
      <circle cx="0" cy="2" r="3.5" fill="#f48fb1"/>
      <circle cx="0" cy="2" r="1.5" fill="#ffd54f"/>
    </g>
    <g transform="translate(278,143)" opacity=".68">
      <line x1="0" y1="14" x2="0" y2="2" stroke="#388e3c" stroke-width="1"/>
      <circle cx="0" cy="2" r="3" fill="#ce93d8"/>
      <circle cx="0" cy="2" r="1.2" fill="#ffd54f"/>
    </g>
    <g transform="translate(145,152)" opacity=".5">
      <line x1="0" y1="8" x2="0" y2="1" stroke="#388e3c" stroke-width=".8"/>
      <circle cx="0" cy="1" r="2.2" fill="#ef9a9a"/>
    </g>
    <g transform="translate(245,150)" opacity=".5">
      <line x1="0" y1="9" x2="0" y2="1" stroke="#388e3c" stroke-width=".8"/>
      <circle cx="0" cy="1" r="2" fill="#fff9c4"/>
    </g>

    <!-- Sombra bajo tulipan -->
    <ellipse cx="195" cy="164" rx="26" ry="6.5" fill="rgba(0,0,0,.2)" filter="url(#sfBlur)"/>
  </svg>

  <!-- TULIPAN SVG PROFESIONAL -->
  <div id="tulip-container" role="button" aria-label="Tocar el tulipan" tabindex="0">
    <svg id="tulip-svg" viewBox="0 0 100 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="stGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#2e7d32"/>
          <stop offset="40%" stop-color="#43a047"/>
          <stop offset="100%" stop-color="#1b5e20"/>
        </linearGradient>
        <linearGradient id="llGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#66bb6a"/>
          <stop offset="100%" stop-color="#2e7d32"/>
        </linearGradient>
        <linearGradient id="lrGrad" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#81c784"/>
          <stop offset="100%" stop-color="#388e3c"/>
        </linearGradient>
        <linearGradient id="poGrad" x1=".5" y1="0" x2=".5" y2="1">
          <stop offset="0%" stop-color="#ef5350"/>
          <stop offset="60%" stop-color="#e53935"/>
          <stop offset="100%" stop-color="#b71c1c"/>
        </linearGradient>
        <linearGradient id="piGrad" x1=".5" y1="0" x2=".5" y2="1">
          <stop offset="0%" stop-color="#ff8a80"/>
          <stop offset="50%" stop-color="#f06292"/>
          <stop offset="100%" stop-color="#c62828"/>
        </linearGradient>
        <radialGradient id="pShine" cx="40%" cy="25%" r="55%">
          <stop offset="0%" stop-color="rgba(255,255,255,.36)"/>
          <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
        </radialGradient>
        <radialGradient id="cGrad" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#fff59d"/>
          <stop offset="60%" stop-color="#ffd54f"/>
          <stop offset="100%" stop-color="#f9a825"/>
        </radialGradient>
        <radialGradient id="iShadow" cx="50%" cy="80%" r="50%">
          <stop offset="0%" stop-color="rgba(0,0,0,.22)"/>
          <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
        </radialGradient>
        <radialGradient id="dLight" cx="30%" cy="20%" r="65%">
          <stop offset="0%" stop-color="rgba(255,200,120,.28)"/>
          <stop offset="100%" stop-color="rgba(255,200,120,0)"/>
        </radialGradient>
      </defs>

      <g id="tulip-stem-group">
        <!-- Tallo con nervio -->
        <path d="M50,198 C49,175 48,155 50,130 C51,110 50,90 50,70" stroke="url(#stGrad)" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path d="M50,198 C50,175 50,155 50.4,130 C51,110 50.4,90 50.4,70" stroke="rgba(100,180,80,.36)" stroke-width=".9" stroke-linecap="round" fill="none"/>

        <!-- Hoja izquierda -->
        <g id="tulip-leaf-left">
          <path d="M48,138 C38,128 22,118 12,102 C10,96 14,90 20,95 C30,104 40,118 49,130" fill="url(#llGrad)"/>
          <path d="M48,138 C40,126 28,112 18,100" stroke="rgba(100,180,80,.44)" stroke-width=".7" fill="none" stroke-linecap="round"/>
        </g>

        <!-- Hoja derecha -->
        <g id="tulip-leaf-right">
          <path d="M52,125 C62,113 76,102 88,88 C92,82 88,76 82,82 C72,92 62,108 51,120" fill="url(#lrGrad)"/>
          <path d="M52,125 C64,111 76,98 86,86" stroke="rgba(120,200,100,.44)" stroke-width=".7" fill="none" stroke-linecap="round"/>
        </g>

        <!-- Caliz -->
        <path d="M38,72 C40,65 45,60 50,58 C55,60 60,65 62,72 C60,75 55,78 50,78 C45,78 40,75 38,72 Z" fill="#2e7d32"/>
        <path d="M38,72 C40,68 45,63 50,61" stroke="rgba(100,200,80,.38)" stroke-width=".8" fill="none"/>

        <!-- Petalos exteriores -->
        <path class="tulip-petal" d="M42,72 C35,55 30,35 32,18 C34,8 40,4 44,10 C47,20 47,45 50,65" fill="url(#poGrad)" opacity=".74"/>
        <path class="tulip-petal" d="M58,72 C65,55 70,35 68,18 C66,8 60,4 56,10 C53,20 53,45 50,65" fill="url(#poGrad)" opacity=".74"/>
        <path class="tulip-petal" d="M40,75 C28,62 20,42 22,22 C24,10 32,7 37,15 C42,26 43,52 48,70" fill="#e53935" opacity=".84"/>
        <path class="tulip-petal" d="M60,75 C72,62 80,42 78,22 C76,10 68,7 63,15 C58,26 57,52 52,70" fill="#e53935" opacity=".84"/>

        <!-- Petalos interiores -->
        <path class="tulip-petal" d="M45,75 C40,60 38,38 42,20 C44,10 49,7 51,14 C52,25 52,52 50,70" fill="url(#piGrad)"/>
        <path class="tulip-petal" d="M55,75 C60,60 62,38 58,20 C56,10 51,7 49,14 C48,25 48,52 50,70" fill="url(#piGrad)"/>
        <path class="tulip-petal" d="M44,76 C43,60 44,38 50,20 C52,10 55,8 56,15 C57,28 54,54 52,72" fill="#f06292" opacity=".68"/>

        <!-- Efectos de luz y sombra -->
        <ellipse cx="45" cy="38" rx="18" ry="32" fill="url(#pShine)" opacity=".56"/>
        <ellipse cx="50" cy="65" rx="14" ry="10" fill="url(#iShadow)"/>
        <ellipse cx="42" cy="30" rx="22" ry="38" fill="url(#dLight)"/>

        <!-- Estambres -->
        <ellipse cx="50" cy="66" rx="8" ry="5" fill="url(#cGrad)"/>
        <line x1="47" y1="65" x2="45" y2="58" stroke="#f9a825" stroke-width=".7"/>
        <line x1="50" y1="64" x2="50" y2="56" stroke="#ffd54f" stroke-width=".7"/>
        <line x1="53" y1="65" x2="55" y2="58" stroke="#f9a825" stroke-width=".7"/>
        <circle cx="45" cy="57.5" r="1.1" fill="#fff176"/>
        <circle cx="50" cy="55.5" r="1.1" fill="#fff59d"/>
        <circle cx="55" cy="57.5" r="1.1" fill="#fff176"/>
      </g>
    </svg>
  </div>

  <!-- MARIPOSAS -->
  <div id="butterflies-layer" aria-hidden="true">
    <svg class="butterfly" id="butterfly-1" viewBox="0 0 42 34" fill="none">
      <path class="bwing"   d="M21,17 C16,8 4,4 2,12 C0,20 10,24 21,17 Z"  fill="#ce93d8" opacity=".86"/>
      <path class="bwing r" d="M21,17 C26,8 38,4 40,12 C42,20 32,24 21,17 Z" fill="#ab47bc" opacity=".86"/>
      <path class="bwing"   d="M21,17 C14,22 6,28 8,32 C10,36 18,30 21,22 Z" fill="#e1bee7" opacity=".72"/>
      <path class="bwing r" d="M21,17 C28,22 36,28 34,32 C32,36 24,30 21,22 Z" fill="#ce93d8" opacity=".72"/>
      <ellipse cx="21" cy="18" rx="1.5" ry="6" fill="#4a148c" opacity=".68"/>
      <path d="M20,12 C18,8 15,5 14,2" stroke="#4a148c" stroke-width=".8" fill="none"/>
      <path d="M22,12 C24,8 27,5 28,2" stroke="#4a148c" stroke-width=".8" fill="none"/>
      <circle cx="14" cy="2" r="1.2" fill="#7b1fa2"/>
      <circle cx="28" cy="2" r="1.2" fill="#7b1fa2"/>
    </svg>
    <svg class="butterfly" id="butterfly-2" viewBox="0 0 42 34" fill="none">
      <path class="bwing"   d="M21,17 C16,8 4,4 2,12 C0,20 10,24 21,17 Z"  fill="#ffcc80" opacity=".86"/>
      <path class="bwing r" d="M21,17 C26,8 38,4 40,12 C42,20 32,24 21,17 Z" fill="#ffa726" opacity=".86"/>
      <path class="bwing"   d="M21,17 C14,22 6,28 8,32 C10,36 18,30 21,22 Z" fill="#ffe0b2" opacity=".72"/>
      <path class="bwing r" d="M21,17 C28,22 36,28 34,32 C32,36 24,30 21,22 Z" fill="#ffcc80" opacity=".72"/>
      <ellipse cx="21" cy="18" rx="1.5" ry="6" fill="#e65100" opacity=".68"/>
      <path d="M20,12 C18,8 15,5 14,2" stroke="#bf360c" stroke-width=".8" fill="none"/>
      <path d="M22,12 C24,8 27,5 28,2" stroke="#bf360c" stroke-width=".8" fill="none"/>
      <circle cx="14" cy="2" r="1.2" fill="#e64a19"/>
      <circle cx="28" cy="2" r="1.2" fill="#e64a19"/>
    </svg>
  </div>

  <!-- UI OVERLAY -->
  <div id="scene-ui" aria-hidden="true">
    <h1 id="scene-greeting">Buenos dias, Aracely</h1>
    <p id="scene-subtitle">Salmo 143:8</p>
  </div>

  <button id="btn-letter">Leer mi carta &#127799;</button>
  <div id="scroll-hint" aria-hidden="true">
    <div class="hint-arrow"></div>
    <span class="hint-text">Descender</span>
  </div>
</section>

<!-- =========================================================
     ESCENA 2 — CARTA
     ========================================================= -->
<section id="scene-letter">
  <div class="letter-wrapper">
    <div class="letter-header">
      <span class="letter-icon">&#127799;</span>
      <div class="letter-date" id="letter-date-display"></div>
      <h2 class="letter-title">Para ti, Aracely</h2>
    </div>
    <div class="letter-body" id="letter-body"></div>
    <div class="letter-signature" id="letter-signature">Con amor, siempre.</div>
  </div>
</section>

<!-- =========================================================
     ESCENA 3 — VERSICULOS
     ========================================================= -->
<section id="scene-verses">
  <div class="verse-wrapper">
    <h2 class="verse-section-title">Palabras que Dios te envia</h2>
    <div class="verse-card" data-verse="1">
      <div class="verse-ref">Salmo 143:8</div>
      <p class="verse-text">"Hazme oir por la manana tu misericordia, porque en ti he confiado; hazme conocer el camino por donde ande, porque a ti he elevado mi alma."</p>
    </div>
    <div class="verse-card" data-verse="2">
      <div class="verse-ref">Isaias 40:31</div>
      <p class="verse-text">"Pero los que esperan en el SENOR renovaran sus fuerzas; levantaran alas como las aguilas, correran y no se cansaran, caminaran y no se fatigaran."</p>
    </div>
    <div class="verse-card" data-verse="3">
      <div class="verse-ref">Numeros 6:24-26</div>
      <p class="verse-text">"El SENOR te bendiga y te guarde; el SENOR haga resplandecer su rostro sobre ti y tenga de ti misericordia; el SENOR alce sobre ti su rostro y te de paz."</p>
    </div>
    <div class="verse-card" data-verse="4">
      <div class="verse-ref">Salmo 121</div>
      <p class="verse-text">"Mi socorro viene del SENOR, que hizo los cielos y la tierra. No permitira que tu pie resbale; no se dormira el que te guarda. El SENOR guardara tu salida y tu entrada desde ahora y para siempre."</p>
    </div>
    <div class="verse-card" data-verse="5">
      <div class="verse-ref">Proverbios 31:30</div>
      <p class="verse-text">"Enganosa es la gracia y vana la hermosura, pero la mujer que teme al SENOR, esa sera alabada."</p>
    </div>
  </div>
</section>

<!-- =========================================================
     ESCENA 4 — FRASES
     ========================================================= -->
<section id="scene-phrases">
  <div class="phrases-wrapper">
    <h2 class="phrases-title">Cosas que quiero que sepas</h2>
    <div id="phrase-display"><p id="phrase-text"></p></div>
    <div class="phrase-dots" id="phrase-dots"></div>
  </div>
</section>

<!-- =========================================================
     PIE
     ========================================================= -->
<footer id="scene-footer">
  <div class="footer-flower">&#127799;</div>
  <p class="footer-text">Que tu dia florezca como este jardin</p>
  <p class="footer-sub">Hecho con amor &middot; Para Aracely</p>
</footer>

<!-- =========================================================
     MODAL CARTA COMPLETA
     ========================================================= -->
<div id="modal-letter" role="dialog" aria-modal="true" aria-labelledby="modal-letter-title">
  <div class="modal-inner">
    <button id="modal-close">&#x2715;</button>
    <h2 class="modal-letter-title" id="modal-letter-title">Para ti, Aracely &#127799;</h2>
    <div class="modal-body" id="modal-body"></div>
  </div>
</div>

<!-- =========================================================
     JAVASCRIPT
     ========================================================= -->
<script>
(function(){
'use strict';

/* ===================================================================
   UTILIDADES MATEMATICAS
   =================================================================== */
function lerp(a,b,t){return a+(b-a)*t;}
function clamp(v,mn,mx){return Math.max(mn,Math.min(mx,v));}

/* ===================================================================
   MODULO: PERFORMANCE DETECTOR
   Detecta dispositivos lentos y ajusta calidad automaticamente
   =================================================================== */
var Perf=(function(){
  var slow=false;
  if((navigator.deviceMemory||4)<=2||(navigator.hardwareConcurrency||4)<=2)slow=true;
  return{
    isSlow:function(){return slow;},
    pc:function(base){return slow?Math.floor(base*.4):base;}
  };
})();

/* ===================================================================
   MODULO: LOADER
   =================================================================== */
(function(){
  var el=document.getElementById('loader');
  setTimeout(function(){el&&el.classList.add('hidden');},2750);
})();

/* ===================================================================
   MODULO: FECHA
   =================================================================== */
(function(){
  var m=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var d=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'];
  var n=new Date();
  var s=d[n.getDay()]+', '+n.getDate()+' de '+m[n.getMonth()]+' de '+n.getFullYear();
  var el=document.getElementById('letter-date-display');
  if(el)el.textContent=s;
})();

/* ===================================================================
   MODULO: SKY CANVAS — Cielo amanecer + particulas flotantes
   =================================================================== */
var SkyModule=(function(){
  var c=document.getElementById('canvas-sky');
  var cx=c.getContext('2d');
  var W,H,parts=[],mX=-999,mY=-999,pressing=false,pTime=0;
  var dawn=0,wAng=0,wBase=.3,lt=0;

  function resize(){
    var g=document.getElementById('scene-garden');
    W=c.width=g.offsetWidth; H=c.height=g.offsetHeight;
  }

  function drawSky(t,boost){
    var p=Math.min(1,dawn),b=boost?.18:0;
    var tR=lerp(26,85,p)+b*28,tG=lerp(15,32,p)+b*10,tB=lerp(46,85,p)+b*18;
    var mR=lerp(65,205,p)+b*38,mG=lerp(20,105,p)+b*22,mB=lerp(85,145,p)+b*18;
    var hR=lerp(155,255,p)+b*18,hG=lerp(62,162,p)+b*18,hB=lerp(42,82,p)+b*10;
    var gr=cx.createLinearGradient(0,0,0,H*.65);
    gr.addColorStop(0,'rgb('+Math.round(tR)+','+Math.round(tG)+','+Math.round(tB)+')');
    gr.addColorStop(.45,'rgb('+Math.round(mR)+','+Math.round(mG)+','+Math.round(mB)+')');
    gr.addColorStop(1,'rgb('+Math.round(hR)+','+Math.round(hG)+','+Math.round(hB)+')');
    cx.fillStyle=gr; cx.fillRect(0,0,W,H*.65);
    cx.fillStyle='rgba(22,10,8,'+(.36+(1-p)*.26)+')'; cx.fillRect(0,H*.6,W,H*.4);
    drawSun(t,p,boost);
    if(p>.18&&!Perf.isSlow())drawRays(t,p,boost);
  }

  function drawSun(t,p,boost){
    var sx=W*.5,sy=H*(.46-p*.26);
    var sr=clamp(W*.065,16,54)*(.72+p*.28);
    var ga=.32+p*.34+(boost?.14:0);
    var h=cx.createRadialGradient(sx,sy,sr*.5,sx,sy,sr*4.5);
    h.addColorStop(0,'rgba(255,200,80,'+ga+')');
    h.addColorStop(.4,'rgba(255,120,40,'+(ga*.38)+')');
    h.addColorStop(1,'rgba(255,80,20,0)');
    cx.beginPath();cx.arc(sx,sy,sr*4.5,0,Math.PI*2);cx.fillStyle=h;cx.fill();
    var gr=cx.createRadialGradient(sx-sr*.2,sy-sr*.2,0,sx,sy,sr);
    gr.addColorStop(0,'#fff9c4');gr.addColorStop(.4,'#ffe082');
    gr.addColorStop(.8,'#ff8f00');gr.addColorStop(1,'#e65100');
    cx.beginPath();cx.arc(sx,sy,sr,0,Math.PI*2);cx.fillStyle=gr;cx.fill();
    var pulse=.5+.5*Math.sin(t*.8);
    cx.beginPath();cx.arc(sx,sy,sr*(1.1+pulse*.05),0,Math.PI*2);
    cx.strokeStyle='rgba(255,230,150,'+(.17+pulse*.1)+')';cx.lineWidth=2;cx.stroke();
  }

  function drawRays(t,p,boost){
    var sx=W*.5,sy=H*(.46-p*.26),rc=6;
    cx.save();cx.globalAlpha=(.04+p*.06)*(boost?1.4:1);
    for(var i=0;i<rc;i++){
      var a=(i/rc)*Math.PI*2+t*.05,l=H*.9,sp=.08;
      cx.beginPath();cx.moveTo(sx,sy);
      cx.lineTo(sx+Math.cos(a-sp)*l,sy+Math.sin(a-sp)*l);
      cx.lineTo(sx+Math.cos(a+sp)*l,sy+Math.sin(a+sp)*l);
      cx.closePath();cx.fillStyle='rgba(255,200,100,1)';cx.fill();
    }
    cx.restore();
  }

  function mkPart(){
    return{x:Math.random()*W,y:Math.random()*H*.68,
      vx:(Math.random()-.5)*.34,vy:-(Math.random()*.27+.04),
      r:Math.random()*2.2+.4,a:Math.random()*.54+.1,
      col:Math.random()>.5?'rgba(255,220,120,':'rgba(255,180,200,',
      life:1,decay:Math.random()*.0018+.0004,wind:Math.random()*.14+.04};
  }

  function initParts(){
    var n=Perf.pc(55);
    for(var i=0;i<n;i++){var p=mkPart();p.life=Math.random();parts.push(p);}
  }

  function updParts(dt){
    var wx=Math.cos(wAng)*wBase,wy=Math.sin(wAng)*.07,mx=Perf.pc(55);
    for(var i=parts.length-1;i>=0;i--){
      var p=parts[i];
      p.vx=lerp(p.vx,wx*p.wind,.02);p.vy=lerp(p.vy,wy-.07,.02);
      var dx=p.x-mX,dy=p.y-mY,d=Math.sqrt(dx*dx+dy*dy);
      if(d<80&&mX>0){var f=(80-d)/80*.44;p.vx+=(dx/d)*f;p.vy+=(dy/d)*f;}
      p.x+=p.vx*dt*60;p.y+=p.vy*dt*60;p.life-=p.decay*dt*60;
      if(p.life<=0||p.x<-10||p.x>W+10||p.y<-10){parts[i]=mkPart();parts[i].y=Math.random()*H*.68;}
    }
    while(parts.length<mx)parts.push(mkPart());
  }

  function drwParts(){
    for(var i=0;i<parts.length;i++){
      var p=parts[i];
      cx.beginPath();cx.arc(p.x,p.y,p.r,0,Math.PI*2);
      cx.fillStyle=p.col+(p.a*p.life).toFixed(2)+')';cx.fill();
    }
  }

  function loop(ts){
    requestAnimationFrame(loop);
    var dt=Math.min((ts-lt)/1000,.05);lt=ts;
    dawn=Math.min(1,dawn+dt*.016);
    wAng+=dt*.11;wBase=.24+.14*Math.sin(ts/1000*.28);
    var bst=pressing&&(performance.now()-pTime>420);
    cx.clearRect(0,0,W,H);drawSky(ts/1000,bst);updParts(dt);drwParts();
  }

  function init(){resize();initParts();loop(0);window.addEventListener('resize',resize);}

  return{
    init:init,
    setMouse:function(x,y){mX=x;mY=y;},
    setPressing:function(v){pressing=v;if(v)pTime=performance.now();}
  };
})();

/* ===================================================================
   MODULO: PETALS CANVAS — Petalos flotantes + burst al tocar
   =================================================================== */
var PetalsModule=(function(){
  var c=document.getElementById('canvas-petals');
  var cx=c.getContext('2d');
  var W,H,ptls=[],lt=0,wAng=0;
  var COLS=['#ef9a9a','#f48fb1','#ffccbc','#fff9c4','#ce93d8','#ffab91','#f8bbd0','#ffe082'];

  function resize(){
    var g=document.getElementById('scene-garden');
    W=c.width=g.offsetWidth;H=c.height=g.offsetHeight;
  }

  function mkPtl(x,y,burst){
    var a=Math.random()*Math.PI*2,sp=burst?(Math.random()*3+1.4):(Math.random()*.55+.18);
    return{x:x!=null?x:Math.random()*W,y:y!=null?y:Math.random()*H*.52,
      vx:Math.cos(a)*sp*(burst?1:.27),vy:burst?(Math.sin(a)*sp-.9):-(Math.random()*.17),
      rot:Math.random()*Math.PI*2,rotV:(Math.random()-.5)*.038,
      w:Math.random()*10+5,h:Math.random()*7+4,
      col:COLS[Math.floor(Math.random()*COLS.length)],
      life:1,decay:burst?(Math.random()*.012+.006):(Math.random()*.0025+.0008),
      grav:burst?.038:.004,sw:Math.random()*Math.PI*2,swS:Math.random()*.028+.01};
  }

  function init(){
    resize();
    var n=Perf.pc(16);
    for(var i=0;i<n;i++){var p=mkPtl(null,null,false);p.life=Math.random();ptls.push(p);}
    loop(0);
    window.addEventListener('resize',resize);
  }

  function burst(x,y){
    var n=Perf.isSlow()?5:11;
    for(var i=0;i<n;i++)ptls.push(mkPtl(x,y,true));
  }

  function drwOne(p){
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.globalAlpha=p.life;
    cx.beginPath();cx.ellipse(0,0,p.w*.5,p.h*.5,0,0,Math.PI*2);cx.fillStyle=p.col;cx.fill();
    cx.beginPath();cx.ellipse(-p.w*.1,-p.h*.15,p.w*.2,p.h*.15,0,0,Math.PI*2);
    cx.fillStyle='rgba(255,255,255,.3)';cx.fill();cx.restore();
  }

  function loop(ts){
    requestAnimationFrame(loop);
    var dt=Math.min((ts-lt)/1000,.05);lt=ts;
    wAng+=dt*.1;var wx=Math.cos(wAng)*.38;
    cx.clearRect(0,0,W,H);
    var mn=Perf.pc(16);
    for(var i=ptls.length-1;i>=0;i--){
      var p=ptls[i];
      p.sw+=p.swS;p.vx=lerp(p.vx,wx+Math.sin(p.sw)*.14,.028);
      p.vy+=p.grav;p.x+=p.vx*dt*60;p.y+=p.vy*dt*60;p.rot+=p.rotV;
      p.life-=p.decay*dt*60;
      if(p.life<=0||p.y>H+20){
        if(ptls.length<=mn){ptls[i]=mkPtl(null,null,false);ptls[i].life=.08;}
        else ptls.splice(i,1);
        continue;
      }
      drwOne(p);
    }
    while(ptls.length<mn)ptls.push(mkPtl(null,null,false));
  }

  return{init:init,burst:burst};
})();

/* ===================================================================
   MODULO: TULIP PHYSICS — viento organico con spring damping
   =================================================================== */
var TulipPhysics=(function(){
  var sG=document.getElementById('tulip-stem-group');
  var lL=document.getElementById('tulip-leaf-left');
  var lR=document.getElementById('tulip-leaf-right');
  var sr=0,sv=0,st=0,llr=0,llv=0,llt=0,lrr=0,lrv=0,lrt=0,lt=0,wt=0;

  function spring(c,tg,v,k,d,dt){
    var f=(tg-c)*k;v=(v+f*dt)*(1-d*dt);c+=v*dt;return{c:c,v:v};
  }

  function loop(ts){
    requestAnimationFrame(loop);
    var dt=Math.min((ts-lt)/1000,.05);lt=ts;wt+=dt;
    var w=Math.sin(wt*.7)*1.7+Math.sin(wt*1.35)*.85+Math.sin(wt*.22)*1.15;
    st=w*.55;llt=w*(-2.4);lrt=w*2.7;
    var r1=spring(sr,st,sv,4,5,dt);sr=r1.c;sv=r1.v;
    var r2=spring(llr,llt,llv,6,6,dt);llr=r2.c;llv=r2.v;
    var r3=spring(lrr,lrt,lrv,5.2,5.5,dt);lrr=r3.c;lrv=r3.v;
    if(sG)sG.style.transform='rotate('+sr.toFixed(2)+'deg)';
    if(lL)lL.style.transform='rotate('+llr.toFixed(2)+'deg)';
    if(lR)lR.style.transform='rotate('+lrr.toFixed(2)+'deg)';
  }

  function triggerTouch(){sr+=(Math.random()-.5)*6;sv+=(Math.random()-.5)*4;llv+=(Math.random()-.5)*12;lrv+=(Math.random()-.5)*12;}
  function init(){loop(0);}
  return{init:init,triggerTouch:triggerTouch};
})();

/* ===================================================================
   MODULO: BUTTERFLIES — trayectorias organicas, nunca repetitivas
   =================================================================== */
var ButterfliesModule=(function(){
  var b1=document.getElementById('butterfly-1');
  var b2=document.getElementById('butterfly-2');
  var gEl=document.getElementById('scene-garden');
  var bf=[
    {el:b1,t:0,ox:.34,oy:.34,ax:.22,ay:.17,fx:.27,fy:.36,fp:.8,sp:.17},
    {el:b2,t:Math.PI*1.3,ox:.64,oy:.41,ax:.17,ay:.13,fx:.21,fy:.3,fp:1.5,sp:.13}
  ];
  var gW=0,gH=0,lt=0;
  function sz(){gW=gEl.offsetWidth;gH=gEl.offsetHeight;}
  function loop(ts){
    requestAnimationFrame(loop);
    var dt=Math.min((ts-lt)/1000,.05);lt=ts;
    for(var i=0;i<bf.length;i++){
      var b=bf[i];b.t+=dt*b.sp;var t=b.t;
      var x=(b.ox+b.ax*Math.sin(b.fx*t)+b.ax*.34*Math.sin(b.fx*2.2*t+.5))*gW;
      var y=(b.oy-b.ay*Math.abs(Math.sin(b.fy*t+b.fp))-.07*Math.sin(b.fy*.65*t))*gH;
      var px=(b.ox+b.ax*Math.sin(b.fx*(t-.05)))*gW,dir=x>px?1:-1;
      b.el.style.left=(x-b.el.offsetWidth*.5)+'px';
      b.el.style.top=(y-b.el.offsetHeight*.5)+'px';
      b.el.style.transform='scaleX('+dir+') rotate('+(3*Math.sin(t*1.4))+'deg)';
    }
  }
  function init(){sz();loop(0);window.addEventListener('resize',sz);}
  return{init:init};
})();

/* ===================================================================
   MODULO: CARTA TYPEWRITER — maquina de escribir parrafo a parrafo
   =================================================================== */
var LetterModule=(function(){
  var paras=[
    "Buenos dias, Aracely. Hoy el sol salio pensando en ti, lo se porque la luz tiene tu nombre.",
    "Hay algo en ti que Dios diseno con tanto cuidado, con tanto amor, que cada vez que te veo me quedo sin palabras y solo puedo dar gracias.",
    "Tu fe es real. Tu corazon es puro. La forma en que buscas al Senor con todo lo que eres me recuerda que El es fiel y grande.",
    "Aracely, eres luz. No la que el mundo fabrica, sino la que viene de arriba. La que llena los cuartos sin que te des cuenta.",
    "Cada manana que Dios te regala es una nueva pagina, y yo estoy profundamente agradecido de que tu historia exista.",
    "Hoy y siempre: que el Senor guie cada uno de tus pasos, que su paz sea tu escudo, y que su amor sea lo primero que sientas al despertar."
  ];
  var body=document.getElementById('letter-body');
  var sig=document.getElementById('letter-signature');
  var started=false;

  function typeIt(el,txt,done){
    var i=0,cur=document.createElement('span');cur.className='tw-cursor';el.appendChild(cur);
    function tick(){
      if(i<txt.length){cur.insertAdjacentText('beforebegin',txt[i++]);setTimeout(tick,21+Math.random()*26);}
      else setTimeout(function(){cur.remove();done();},580);
    }
    tick();
  }

  function start(){
    if(started)return;started=true;
    var els=[];
    for(var i=0;i<paras.length;i++){var p=document.createElement('p');p.className='letter-paragraph';body.appendChild(p);els.push(p);}
    function nxt(i){
      if(i>=paras.length){setTimeout(function(){sig&&sig.classList.add('visible');},400);return;}
      els[i].classList.add('visible');
      setTimeout(function(){typeIt(els[i],paras[i],function(){nxt(i+1);});},100);
    }
    nxt(0);
  }

  function init(){
    var s=document.getElementById('scene-letter');
    new IntersectionObserver(function(e){if(e[0].isIntersecting)start();},{threshold:.12}).observe(s);
  }

  return{init:init,paras:function(){return paras;}};
})();

/* ===================================================================
   MODULO: VERSICULOS — aparecen con scroll IntersectionObserver
   =================================================================== */
var VersesModule=(function(){
  function init(){
    var cards=document.querySelectorAll('.verse-card');
    new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          var idx=parseInt(e.target.dataset.verse||0);
          setTimeout(function(){e.target.classList.add('visible');},100*idx);
        }
      });
    },{threshold:.12}).observe(document.getElementById('scene-verses'));
    /* Observer por tarjeta individual para timing escalonado */
    cards.forEach(function(card){
      new IntersectionObserver(function(es){
        if(es[0].isIntersecting){
          var idx=parseInt(card.dataset.verse||0);
          setTimeout(function(){card.classList.add('visible');},80*idx);
        }
      },{threshold:.1}).observe(card);
    });
  }
  return{init:init};
})();

/* ===================================================================
   MODULO: FRASES ROTATIVAS — biblioteca basada en las dedicatorias
   =================================================================== */
var PhrasesModule=(function(){
  var phrases=[
    "Dayanna Aracely Ortiz, tu caminar brilla con una luz que viene de Dios.",
    "Amo como se glorifica Dios en tu vida.",
    "Tu fe ilumina cada rincon, aunque tu no siempre lo veas.",
    "Dios puso en ti una luz que alegra mi existir.",
    "Tu belleza exterior es solo el reflejo del alma tan pura que tienes.",
    "Puedo ver el amor y la gracia de Dios en tu mirada.",
    "Tus ojos reflejan la paz y la hermosura del Creador.",
    "Me inspira ver como tu corazon adora al Senor con tanta entrega.",
    "Eres una hija amada del Rey, y eso te hace brillar aun mas.",
    "Tu devocion y tu fe te hacen una mujer verdaderamente virtuosa.",
    "Admiro la pasion con la que buscas y honras a Dios.",
    "Cada dia me enamoro mas de la mujer unica que Dios diseno en ti.",
    "No hay nadie como tu. Eres la estrella en mi dia, en mi vida.",
    "Ver como amas al Senor hace que mi corazon se enamore mas de ti.",
    "Eres un diseno perfecto y unico del Creador.",
    "Te admiro profundamente por tu gracia, tu fe y tu gran corazon.",
    "Es imposible mirarte y no dar gracias a Dios por tu vida.",
    "Tu forma de ser me acerca mas al Senor.",
    "Que este dia te encuentre sabiendo que eres amada, por Dios y por mi.",
    "Hoy, como cada dia: buenos dias, Aracely."
  ];
  var tEl=document.getElementById('phrase-text');
  var dEl=document.getElementById('phrase-dots');
  var dots=[],lastIdx=-1,started=false,queue=[];

  function shuf(){
    var a=[];for(var i=0;i<phrases.length;i++)a.push(i);
    for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}
    if(a[0]===lastIdx&&a.length>1){var t=a[0];a[0]=a[a.length-1];a[a.length-1]=t;}
    queue=a;
  }

  function buildDots(){
    var n=Math.min(8,phrases.length);
    for(var i=0;i<n;i++){
      (function(k){
        var d=document.createElement('button');
        d.className='phrase-dot';d.setAttribute('aria-label','Frase '+(k+1));
        d.addEventListener('click',function(){show(k);});
        dEl.appendChild(d);dots.push(d);
      })(i);
    }
  }

  function updDots(i){dots.forEach(function(d,k){d.classList.toggle('active',k===i%dots.length);});}

  function show(i){
    tEl.classList.remove('active');
    setTimeout(function(){tEl.textContent=phrases[i%phrases.length];tEl.classList.add('active');updDots(i);lastIdx=i;},340);
  }

  function advance(){if(!queue.length)shuf();show(queue.shift());}

  function start(){shuf();advance();setInterval(advance,4900);}

  function init(){
    buildDots();
    new IntersectionObserver(function(e){if(e[0].isIntersecting&&!started){started=true;start();}},{threshold:.25})
      .observe(document.getElementById('scene-phrases'));
  }
  return{init:init};
})();

/* ===================================================================
   MODULO: MODAL — carta completa superpuesta
   =================================================================== */
var ModalModule=(function(){
  var modal=document.getElementById('modal-letter');
  var closeBtn=document.getElementById('modal-close');
  var body=document.getElementById('modal-body');
  var built=false;

  function build(){
    if(built)return;built=true;
    var ps=LetterModule.paras();
    var h='';
    for(var i=0;i<ps.length;i++)h+='<p>'+ps[i]+'</p>';
    h+='<p class="modal-sig">Con amor siempre. &#127799;</p>';
    body.innerHTML=h;
  }

  function open(){build();modal.classList.add('open');document.body.style.overflow='hidden';}
  function close(){modal.classList.remove('open');document.body.style.overflow='';}

  function init(){
    closeBtn.addEventListener('click',close);
    modal.addEventListener('click',function(e){if(e.target===modal)close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
    document.getElementById('btn-letter').addEventListener('click',open);
  }
  return{init:init};
})();

/* ===================================================================
   MODULO: AUDIO — arquitectura preparada, sin reproduccion aun
   =================================================================== */
var AudioModule=(function(){
  var ctx=null,gain=null,ready=false;
  function init(){
    if(ready)return;
    try{ctx=new(window.AudioContext||window.webkitAudioContext)();
      gain=ctx.createGain();gain.gain.value=.65;gain.connect(ctx.destination);ready=true;
    }catch(e){}
  }
  function playTone(){
    if(!ready||!ctx)return;
    try{
      var o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.value=880+Math.random()*200;
      g.gain.setValueAtTime(.07,ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.55);
      o.connect(g);g.connect(gain);
      o.start(ctx.currentTime);o.stop(ctx.currentTime+.55);
    }catch(e){}
  }
  /* loadMusic(url) — reservado: fetch(url) -> decodeAudioData -> BufferSourceNode -> gain */
  return{init:init,playTone:playTone};
})();

/* ===================================================================
   MODULO: INTERACTIONS — touch, mouse, pression larga
   =================================================================== */
var InteractionsModule=(function(){
  var gEl=document.getElementById('scene-garden');
  var tEl=document.getElementById('tulip-container');

  function pos(e){
    var r=gEl.getBoundingClientRect(),s=e.touches?e.touches[0]:e;
    return{x:s.clientX-r.left,y:s.clientY-r.top};
  }

  function onTulip(e){
    e.preventDefault();
    AudioModule.init();AudioModule.playTone();
    var r=tEl.getBoundingClientRect();
    var cx=r.left+r.width*.5,cy=r.top+r.height*.35;
    var gr=gEl.getBoundingClientRect();
    PetalsModule.burst(cx-gr.left,cy-gr.top);
    spawnBurst(cx,cy,6);spawnGlow(cx,cy);
    TulipPhysics.triggerTouch();
  }

  function spawnBurst(cx,cy,n){
    var cols=['#ef9a9a','#f48fb1','#ffccbc','#ce93d8','#ffe082'];
    for(var i=0;i<n;i++){
      var el=document.createElement('div');el.className='petal-burst';
      var a=Math.random()*Math.PI*2,d=55+Math.random()*78;
      el.style.cssText='left:'+cx+'px;top:'+cy+'px;width:'+(8+Math.random()*10)+'px;height:'+(5+Math.random()*8)+'px;background:'+cols[Math.floor(Math.random()*cols.length)]+';--tx:'+Math.cos(a)*d+'px;--ty:'+(Math.sin(a)*d+38)+'px;--tr:'+((Math.random()-.5)*340)+'deg;';
      document.body.appendChild(el);
      setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},1900);
    }
  }

  function spawnGlow(cx,cy){
    var el=document.createElement('div');el.className='tulip-glow';
    el.style.cssText='left:'+(cx-60)+'px;top:'+(cy-60)+'px;width:120px;height:120px;';
    document.body.appendChild(el);
    setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},1300);
  }

  function init(){
    tEl.addEventListener('click',onTulip,{passive:false});
    tEl.addEventListener('touchstart',onTulip,{passive:false});
    tEl.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')onTulip(e);});
    gEl.addEventListener('mousemove',function(e){var p=pos(e);SkyModule.setMouse(p.x,p.y);});
    gEl.addEventListener('touchmove',function(e){var p=pos(e);SkyModule.setMouse(p.x,p.y);},{passive:true});
    gEl.addEventListener('mouseleave',function(){SkyModule.setMouse(-999,-999);});
    gEl.addEventListener('mousedown',function(){AudioModule.init();SkyModule.setPressing(true);});
    gEl.addEventListener('touchstart',function(){AudioModule.init();SkyModule.setPressing(true);},{passive:true});
    gEl.addEventListener('mouseup',function(){SkyModule.setPressing(false);});
    gEl.addEventListener('touchend',function(){SkyModule.setPressing(false);});
  }
  return{init:init};
})();

/* ===================================================================
   ARRANQUE GLOBAL
   =================================================================== */
function boot(){
  SkyModule.init();
  PetalsModule.init();
  TulipPhysics.init();
  ButterfliesModule.init();
  LetterModule.init();
  VersesModule.init();
  PhrasesModule.init();
  ModalModule.init();
  InteractionsModule.init();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
else boot();

})();
</script>
</body>
</html>`;

fs.writeFileSync(path.join('c:\\\\Users\\\\ANGIE\\\\Downloads\\\\archivo', 'Buenos_dias.html'), html, 'utf8');
console.log('OK - written ' + html.length + ' chars');
