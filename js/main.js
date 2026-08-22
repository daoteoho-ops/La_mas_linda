"use strict";

/*
=========================================================
LA MÁS LINDA
=========================================================

Flujo:
1. Pantalla de entrada con puerta.
2. Usuario pulsa ENTRA (botón o puerta).
3. La puerta se abre.
4. Aparece la escena con las 6 primeras capas.
5. Movimiento ambiental de viento muy suave.
6. La flor queda interactiva.
7. Al tocar la flor:
      - la flor hace un pequeño aplastamiento
      - aparece un destello
      - entra la mano desde la izquierda
      - la fotografía queda visible y se estabiliza.
=========================================================
*/


/* =========================================================
   ELEMENTOS
========================================================= */

const intro          = document.getElementById("intro");
const preIntro       = document.getElementById("pre-intro");
const preIntroButton = document.getElementById("preIntroButton");

const enterButton    = document.getElementById("enterButton");
const experience     = document.getElementById("experience");
const scene          = document.getElementById("scene");
const flower         = document.getElementById("flowerButton");
const flowerHint     = document.getElementById("flowerHint");
const handHint       = document.getElementById("handHint");
const photoHand      = document.getElementById("photoHand");
const eyeReflection  = document.getElementById("eyeReflection");
const transitionFlash = document.getElementById("transitionFlash");
const door           = document.querySelector(".door");
const doorFrame      = document.querySelector(".door-frame");
const doorScene      = document.querySelector(".door-scene");

const bgMusic        = document.getElementById("bgMusic");
const audio1         = document.getElementById("audio1");
const audio2         = document.getElementById("audio2");
const audio3         = document.getElementById("audio3");

const layers = Array.from(
    document.querySelectorAll(".layer[data-depth]")
);


/* =========================================================
   ESTADO
========================================================= */

let hasEntered      = false;
let flowerActivated = false;
let handActivated   = false;
let eyeActivated    = false;

let pointerX = 0;
let pointerY = 0;
let targetX  = 0;
let targetY  = 0;

let parallaxAnimationFrame = null;


/* =========================================================
   CONFIGURACIÓN
========================================================= */

const PARALLAX = {
    maxX: 9,
    maxY: 9,
    smoothing: 0.055
};


/* =========================================================
   UTILIDADES
========================================================= */

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


/* =========================================================
   PRE-INTRO -> INTRO
========================================================= */

if (preIntroButton) {
    preIntroButton.addEventListener("click", () => {
        preIntro.classList.add("hidden");
        intro.classList.remove("hidden");
    });
}

/* =========================================================
   ENTRADA — La puerta completa y el botón activan la escena
========================================================= */

// El botón ENTRA (debajo de la puerta)
enterButton.addEventListener("click", enterExperience);

// Toda la sección de la puerta también es clickeable
doorScene.addEventListener("click", enterExperience);
doorScene.style.cursor = "pointer";
door.style.cursor = "pointer";


/* Teclas Enter y Espacio también abren */
document.addEventListener("keydown", function(event) {
    if ((event.key === "Enter" || event.key === " ") && !hasEntered) {
        event.preventDefault();
        enterExperience();
    }
});


async function enterExperience() {

    if (hasEntered) return;
    hasEntered = true;
    enterButton.disabled = true;

    /* Iniciar música de fondo (volumen más bajo) */
    if (bgMusic) {
        bgMusic.volume = 0.25;
        bgMusic.play().catch(e => console.log("Audio background play failed:", e));
    }

    /* Pequeño golpe de apertura */
    door.animate(
        [
            { transform: "scale(1)" },
            { transform: "scale(1.015)" },
            { transform: "scale(1)" }
        ],
        { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" }
    );

    /* La puerta se abre girando sobre su eje izquierdo */
    doorFrame.animate(
        [
            { transform: "perspective(900px) rotateY(0deg)",   transformOrigin: "left center" },
            { transform: "perspective(900px) rotateY(-75deg)", transformOrigin: "left center" }
        ],
        { duration: 1200, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }
    );

    await wait(500);

    /* La escena se revela */
    experience.classList.add("active");
    experience.setAttribute("aria-hidden", "false");

    /* Reproducir audio-1 al salir el paisaje y bloquear flor hasta que termine */
    if (audio1) {
        flower.disabled = true;
        flower.style.pointerEvents = "none";
        
        audio1.play().catch(e => console.log("Audio-1 play failed:", e));
        
        audio1.addEventListener("ended", () => {
            showCenterHint(flowerHint);
            flower.disabled = false;
            flower.style.pointerEvents = "auto";
        }, { once: true });
    }

    await wait(850);

    intro.classList.add("hidden");

    /* Arrancar parallax + viento */
    startParallax();
}


/* =========================================================
   MENSAJES DE AYUDA (HINTS)
========================================================= */

function showCenterHint(hintElement) {
    if (!hintElement) return;
    hintElement.classList.add("show");
    
    // Se muestra en grande por medio segundo (500ms) y luego se desvanece
    setTimeout(() => {
        hintElement.classList.remove("show");
    }, 500);
}


/* =========================================================
   PARALLAX + VIENTO
=========================================================

   Efecto de viento orgánico:
   Cada capa tiene una fase diferente en la onda senoidal,
   lo que hace que se muevan de forma independiente,
   simulando el paso del viento por distintos planos.
========================================================= */

function updateParallax() {

    /* Suavizado hacia el cursor */
    pointerX += (targetX - pointerX) * PARALLAX.smoothing;
    pointerY += (targetY - pointerY) * PARALLAX.smoothing;

    const t = performance.now() * 0.001;

    layers.forEach(layer => {
        const depth = parseFloat(layer.dataset.depth) || 0;

        /* El viento solo afecta a las capas de vegetación (depth 0.25–1) */
        let windX = 0;
        let windY = 0;

        if (depth > 0 && depth <= 1) {
            /* Fase única por capa: oscilaciones distintas y naturales */
            const phase = depth * 13.7;
            windX = Math.sin(t * 0.7 + phase)  * (depth * 3.5);
            windY = Math.cos(t * 0.55 + phase) * (depth * 1.6);
        }

        const x = (pointerX * depth) + windX;
        const y = (pointerY * depth) + windY;

        layer.style.setProperty("--parallax-x", `${x}px`);
        layer.style.setProperty("--parallax-y", `${y}px`);
    });

    parallaxAnimationFrame = requestAnimationFrame(updateParallax);
}


function startParallax() {
    if (parallaxAnimationFrame) return;
    updateParallax();
}


/* =========================================================
   EVENTOS DE PUNTERO — Mouse y Táctil
========================================================= */

window.addEventListener("pointermove", function(event) {
    if (!hasEntered || flowerActivated) return;

    const nx = (event.clientX / window.innerWidth)  * 2 - 1;
    const ny = (event.clientY / window.innerHeight) * 2 - 1;

    targetX = clamp(nx * PARALLAX.maxX, -PARALLAX.maxX, PARALLAX.maxX);
    targetY = clamp(ny * PARALLAX.maxY, -PARALLAX.maxY, PARALLAX.maxY);
});


window.addEventListener("touchmove", function(event) {
    if (!hasEntered || flowerActivated) return;

    const touch = event.touches[0];
    if (!touch) return;

    const nx = (touch.clientX / window.innerWidth)  * 2 - 1;
    const ny = (touch.clientY / window.innerHeight) * 2 - 1;

    targetX = nx * PARALLAX.maxX * 0.55;
    targetY = ny * PARALLAX.maxY * 0.55;
}, { passive: true });


/* Reajustar parallax si cambia el tamaño de ventana */
window.addEventListener("resize", () => {
    targetX = 0;
    targetY = 0;
});


/* =========================================================
   FLOR — Interacción principal
=========================================================

   IMPORTANTE: La animación de la flor NO usa CSS variables
   en los keyframes porque la Web Animations API no las
   interpola. En su lugar usamos transform simple y dejamos
   que el parallax visual haga el resto.
========================================================= */

flower.addEventListener("click", activateFlower);
photoHand.addEventListener("click", activateHand);

async function activateFlower() {
    if (flowerActivated || !hasEntered) return;

    flowerActivated = true;
    flower.disabled = true;
    flower.style.pointerEvents = "none";
    flowerHint.classList.remove("show");

    /* Reproducir audio-2 al aplastar la flor y bloquear mano hasta que termine */
    if (audio2) {
        photoHand.disabled = true;
        photoHand.style.pointerEvents = "none";
        
        audio2.play().catch(e => console.log("Audio-2 play failed:", e));
        
        audio2.addEventListener("ended", () => {
            showCenterHint(handHint);
            photoHand.disabled = false;
            photoHand.style.pointerEvents = "auto";
        }, { once: true });
    }

    /* Detener la influencia del puntero sobre el parallax
       para que la flor no se mueva durante la animación */
    targetX = 0;
    targetY = 0;

    /* -------------------------------------------------------
       1. SQUASH & STRETCH — La flor se aplasta al ser tocada
    ------------------------------------------------------- */
    const flowerPress = flower.animate(
        [
            { transform: "scale(1.0)",        filter: "brightness(1)",   offset: 0    },
            { transform: "scale(1.08, 0.88)", filter: "brightness(1.2)", offset: 0.3  },
            { transform: "scale(0.94, 1.06)", filter: "brightness(1.3)", offset: 0.55 },
            { transform: "scale(1.01)",       filter: "brightness(1.1)", offset: 1.0  }
        ],
        { duration: 800, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }
    );

    /* -------------------------------------------------------
       2. DESTELLO — A mitad del aplastamiento
    ------------------------------------------------------- */
    setTimeout(playFlash, 400);

    /* Esperar 3 segundos (3000ms) antes de que salga la mano */
    await wait(3000);

    /* -------------------------------------------------------
       3. ENTRADA DE LA MANO + FOTOGRAFÍA
    ------------------------------------------------------- */
    await showPhotoHand();

    /* Cancelar animación de la flor limpiamente */
    try {
        flowerPress.commitStyles();
        flowerPress.cancel();
    } catch (_) {
        /* fill: forwards mantiene la posición final de todos modos */
    }
}


/* =========================================================
   DESTELLO
========================================================= */

function playFlash() {
    transitionFlash.animate(
        [
            { opacity: 0 },
            { opacity: 0.55, offset: 0.4 },
            { opacity: 0 }
        ],
        { duration: 900, easing: "ease-out" }
    );
}


/* =========================================================
   MANO + FOTOGRAFÍA
=========================================================

   La mano entra desde el lateral izquierdo, frena
   suavemente y realiza una pequeña estabilización orgánica.
========================================================= */

async function showPhotoHand() {

    /* Hacer visible la capa */
    photoHand.classList.add("visible");

    /* Entrada desde la izquierda hacia la esquina inferior izquierda */
    const handAnim = photoHand.animate(
        [
            { opacity: 0, transform: "translate3d(-120%, 18%, 0) scale(0.65) rotate(-2deg)",  offset: 0    },
            { opacity: 1, transform: "translate3d(-80%,  12%, 0) scale(0.65) rotate(-1deg)",  offset: 0.28 },
            { opacity: 1, transform: "translate3d(-40%,   6%, 0) scale(0.65) rotate(0.4deg)", offset: 0.62 },
            { opacity: 1, transform: "translate3d(-5%,    3%, 0) scale(0.65) rotate(0deg)",   offset: 1.0  }
        ],
        { duration: 1900, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" }
    );

    await handAnim.finished;

    /* Microestabilización orgánica */
    const handStabilize = photoHand.animate(
        [
            { transform: "translate3d(-5%,   3%,   0) scale(0.65) rotate(0deg)"    },
            { transform: "translate3d(-4.5%, 2.5%, 0) scale(0.65) rotate(0.2deg)"  },
            { transform: "translate3d(-5.5%, 3.5%, 0) scale(0.65) rotate(-0.1deg)" },
            { transform: "translate3d(-5%,   3%,   0) scale(0.65) rotate(0deg)"    }
        ],
        { duration: 1200, easing: "ease-in-out" }
    );
    
    await handStabilize.finished;
    
    /* Nota: La interacción de la mano se activa cuando termina audio-2 */
}


/* =========================================================
   INTERACCIÓN MANO -> PARPADEO -> OJO
========================================================= */

async function activateHand() {
    if (handActivated || !flowerActivated) return;
    handActivated = true;
    photoHand.disabled = true;
    photoHand.style.pointerEvents = "none";

    /* Reproducir audio-3 al presionar la mano */
    if (audio3) {
        audio3.play().catch(e => console.log("Audio-3 play failed:", e));
    }

    /* 1. Aplastamiento sutil de la mano (Squash & Stretch) */
    const handPress = photoHand.animate(
        [
            { transform: "translate3d(-5%, 3%, 0) scale(0.65)" },
            { transform: "translate3d(-5%, 3%, 0) scale(0.69, 0.58)", offset: 0.3 },
            { transform: "translate3d(-5%, 3%, 0) scale(0.62, 0.67)", offset: 0.6 },
            { transform: "translate3d(-5%, 3%, 0) scale(0.65)" }
        ],
        { duration: 600, easing: "cubic-bezier(.22,1,.36,1)" }
    );

    await handPress.finished;

    /* 2. Cierre de párpados (Parpadeo) */
    document.body.classList.add("blink-close");
    
    /* Parpadeo mucho más lento y emotivo (2.5s de transición + pausa) */
    await wait(3000);

    /* 3. Abrir al recuerdo (Ojo) */
    showEyeReflection();
}


/* =========================================================
   OJO (REFLEJO CINEMATOGRÁFICO)
=========================================================
   Entra desde la derecha, como un recuerdo superpuesto,
   junto con barras cinematográficas.
========================================================= */

async function showEyeReflection() {
    eyeReflection.classList.add("visible");
    
    /* Cambiar de parpadeo cerrado a modo cine (párpados entrecerrados) */
    document.body.classList.remove("blink-close");
    document.body.classList.add("cinematic-mode");

    /* El ojo aparece de una vez y hace zoom in lentamente */
    const eyeAnim = eyeReflection.animate(
        [
            { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
            { opacity: 1, transform: "scale(1.15)", filter: "blur(0px)" }
        ],
        { duration: 4000, easing: "ease-out", fill: "forwards" }
    );

    await eyeAnim.finished;

    const eyeImg = eyeReflection.querySelector("img");

    /* 1. Respiración profunda (Cuerpo) - Movimiento muy lento de escala */
    eyeReflection.animate(
        [
            { transform: "scale(1.15) rotate(0deg)" },
            { transform: "scale(1.18) rotate(0.2deg)" },
            { transform: "scale(1.15) rotate(0deg)" }
        ],
        { duration: 5500, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }
    );

    /* 2. Movimientos del ojo - Mirada lenta y controlada (ensoñación) */
    if (eyeImg) {
        eyeImg.animate(
            [
                { transform: "translate3d(0, 0, 0)", offset: 0 },
                
                /* Deslizamiento súper lento hacia un lado */
                { transform: "translate3d(-0.6%, 0.3%, 0)", offset: 0.25 },
                { transform: "translate3d(-0.7%, 0.4%, 0)", offset: 0.45 },
                
                /* Deslizamiento lento hacia el otro lado */
                { transform: "translate3d(0.4%, -0.2%, 0)", offset: 0.75 },
                { transform: "translate3d(0.5%, -0.3%, 0)", offset: 0.85 },
                
                { transform: "translate3d(0, 0, 0)", offset: 1.0 }
            ],
            { duration: 16000, iterations: Infinity, easing: "ease-in-out" }
        );
    }

    /* Volver automáticamente a la escena tras 10 segundos */
    setTimeout(returnToScene, 10000);
}

/* =========================================================
   VOLVER A LA ESCENA (OJO -> FLOR/MANO)
========================================================= */

async function returnToScene() {
    if (eyeActivated || !handActivated) return;
    eyeActivated = true;

    /* Cierre de párpados lento (Parpadeo) */
    document.body.classList.remove("cinematic-mode");
    document.body.classList.add("blink-close");
    
    /* Esperar a que se cierren completamente los párpados antes de quitar el ojo */
    await wait(3000);

    /* Ocultar el ojo y limpiar TODAS sus animaciones para que no se quede pegado */
    eyeReflection.classList.remove("visible");
    eyeReflection.getAnimations().forEach(anim => anim.cancel());
    const eyeImg = eyeReflection.querySelector("img");
    if (eyeImg) {
        eyeImg.getAnimations().forEach(anim => anim.cancel());
    }
    document.body.classList.remove("blink-close");
    
    /* Restaurar flags para permitir interactuar con la mano otra vez */
    handActivated = false;
    eyeActivated = false;
    photoHand.style.pointerEvents = "auto";
    photoHand.disabled = false;
}