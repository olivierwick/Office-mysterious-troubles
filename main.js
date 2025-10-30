import { getDetections } from "./assets/video_process.js";


const video = (window.video = document.getElementById("webcam_canvas"));
const canvas = (window.canvas = document.getElementById("out_canvas"));
const soundApriltag = document.getElementById('sound-apriltag');


console.log("=== AUDIO CHECK ===");
console.log("Audio element:", soundApriltag);
console.log("Audio src:", soundApriltag ? soundApriltag.src : "NOT FOUND");
if (soundApriltag) {
  soundApriltag.addEventListener('canplaythrough', () => {
    console.log("✓ Audio file loaded successfully");
  });
  soundApriltag.addEventListener('error', (e) => {
    console.error("✗ Audio file error:", e);
    console.error("Check file path: sound/SoundSeverance_test (edited with Audjust).mp3");
  });
}


let musicVolume = 0;
let musicTargetVolume = 0;
let musicIsPlaying = false;
let prevDetection9 = false;

let flexItems = document.querySelectorAll('.flex-item');
flexItems.forEach(item => {
  const text = item.textContent;
  let wrapped = '';
  let i = 0;
  while (i < text.length) {

    if (text.substring(i, i + 6) === 'FOLDER') {
      let folderWrapped = '';
      for (let j = 0; j < 6; j++) {
        const char = text[i + j];
        if (/[0-9]/.test(char)) {
          folderWrapped += `<span class="number-highlight">${char}</span>`;
        } else if (/[A-Za-z]/.test(char)) {
          folderWrapped += `<span class="letter-highlight">${char}</span>`;
        } else {
          folderWrapped += char;
        }
      }
      wrapped += `<span class="file-highlight">${folderWrapped}</span>`;
      i += 6;
    }

    else if (text.substring(i, i + 4) === 'FILE') {
      let fileWrapped = '';
      for (let j = 0; j < 4; j++) {
        const char = text[i + j];
        if (/[0-9]/.test(char)) {
          fileWrapped += `<span class="number-highlight">${char}</span>`;
        } else if (/[A-Za-z]/.test(char)) {
          fileWrapped += `<span class="letter-highlight">${char}</span>`;
        } else {
          fileWrapped += char;
        }
      }
      wrapped += `<span class="docu-highlight">${fileWrapped}</span>`;
      i += 4;
    }

    else if (/[A-Za-z]/.test(text[i])) {
      wrapped += `<span class="letter-highlight">${text[i]}</span>`;
      i++;
    }

    else if (/[0-9]/.test(text[i])) {
      wrapped += `<span class="number-highlight">${text[i]}</span>`;
      i++;
    }

    else {
      wrapped += text[i];
      i++;
    }
  }
  item.innerHTML = wrapped;
});


function randomChar(type = 'letters') {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  
  if (type === 'numbers') {
    return numbers[Math.floor(Math.random() * numbers.length)];
  }
  return chars[Math.floor(Math.random() * chars.length)];
}

const animationStates = new Map();

function animateToText(element, type = 'letters') {
  if (animationStates.has(element)) return;

  const originalText = element.textContent;
  let lastTime = 0;
  const speed = 50;

  function update(now) {
    const state = animationStates.get(element);
    if (!state) return;

    if (now - lastTime > speed) {
      element.textContent = Array(originalText.length)
        .fill(0)
        .map(() => randomChar(type))
        .join('');
      lastTime = now;
    }

    state.rafId = requestAnimationFrame(update);
  }

  const rafId = requestAnimationFrame(update);
  animationStates.set(element, { rafId, originalText });
}

function stopAnimation(element) {
  const state = animationStates.get(element);
  if (state) {
    cancelAnimationFrame(state.rafId);
    element.textContent = state.originalText;
    animationStates.delete(element);
  }
}


canvas.width = 480;
canvas.height = 360;


const constraints = {
  audio: false,
  video: true,
  video: { width: 1280, height: 720 },
};


function handleSuccess(stream) {
  window.stream = stream;
  video.srcObject = stream;
}


function handleError(error) {
  console.log(
    "navigator.MediaDevices.getUserMedia error: ",
    error.message,
    error.name
  );
}


navigator.mediaDevices
  .getUserMedia(constraints)
  .then(handleSuccess)
  .catch(handleError);

function angle2DFromCorners(det) {
  const dx = det.corners[1].x - det.corners[0].x;
  const dy = det.corners[1].y - det.corners[0].y;
  return (Math.atan2(dy, dx) * 360) / Math.PI;
}

// function ypos2DFromCorners2(det) {
//   const dy = (det.corners[0].y + det.corners[1].y + det.corners[2].y + det.corners[3].y) / 4;
//   return dy;
// }

// function xpos2DFromCorners2(det) {
//   const dx = (det.corners[0].x + det.corners[1].x + det.corners[2].x + det.corners[3].x) / 4;
//   return dx;
// }



function loop() {
  requestAnimationFrame(loop);
  const detection0 = getDetections().find((det) => det.id === 0);
  let shape = document.querySelector('.shape');
  const letter = document.getElementById('text');
  const logo = document.querySelector('.logo-svg');
  
  if (getDetections().length > 0) {
    
    if (detection0) {
      console.log("marker 0 sichtbar");
      let flexItem = document.querySelectorAll('.flex-item');
      flexItem.forEach(el => {
        el.style.transition = 'opacity 0.3s ease';
        el.style.opacity = '0';
      });
      
      if (letter) {
        letter.style.transition = 'opacity 0.3s ease';
        letter.style.opacity = '1';
      }
      
      if (logo) {
        logo.style.transition = 'opacity 0.3s ease';
        logo.style.opacity = '1';
      }
      
      if (shape) {
        shape.style.transition = 'opacity 0.3s ease';
        shape.style.opacity = '0'; 
      }
      


      
    } else {
      const workspace = document.getElementById("flex-item");
      const container = document.querySelector('.flex-flex');
      
      if (workspace) workspace.style.opacity = '1';
      if (container) container.style.opacity = '1';
      
      let flexItem = document.querySelectorAll('.flex-item');

      if(flexItem && flexItem.length > 0) {
        flexItem.forEach(el => {
          el.style.transition = 'opacity 0.3s ease';
          el.style.opacity = '1';
        });
        
        if (letter) letter.style.opacity = '0';
        if (logo) logo.style.opacity = '0';
        if (shape) shape.style.opacity = '1';
      }
      


    }
  }

  /////////////////////////////////////////////////////////////////////////////////////
  const detection1 = getDetections().find((det) => det.id === 1);
  const specimens1 = document.querySelectorAll(".letter-highlight");

  if (detection1) {
    specimens1.forEach(el => {
      if (!animationStates.has(el)) {
        animateToText(el, 'letters');
      }
    });
    

  } else {
    specimens1.forEach(el => {
      stopAnimation(el);
      animationStates.delete(el);
    });
  }
  
  /////////////////////////////////////////////////////////////////////////////////////
  const detection2 = getDetections().find((det) => det.id === 2);
  const specimens = document.querySelectorAll(".flex-item");

  if (!detection2) {
    specimens.forEach(el => {
      el.style.textAlign = 'right';
    });
    

  } else {
    specimens.forEach(el => {
      el.style.textAlign = '';
    });
  }

  /////////////////////////////////////////////////////////////////////////////////////
  function handleDetections() {
    const detection3 = getDetections().find((det) => det.id === 3);

    if (detection3) {
      startScrollGrids();
    } else {
      stopScrollGrids();
    }
  }
  setInterval(handleDetections, 100);

  /////////////////////////////////////////////////////////////////////////////////////
  const detection4 = getDetections().find((det) => det.id === 4);
  const specimens4 = document.querySelectorAll(".number-highlight");

  if (detection4) {
    specimens4.forEach(el => {
      if (!animationStates.has(el)) {
        animateToText(el, 'numbers');
      }
    });
  } else {
    specimens4.forEach(el => {
      stopAnimation(el);
      animationStates.delete(el);
    });
  }

  /////////////////////////////////////////////////////////////////////////////////////
  const detection5 = getDetections().find(det => det.id === 5);

if (typeof window.folderCurrentValue === 'undefined') {
  window.folderCurrentValue = 0;
}

const lerpSpeed5 = 0.09;
const targetValue5 = detection5 ? 1 : 0;

window.folderCurrentValue += (targetValue5 - window.folderCurrentValue) * lerpSpeed5;

const specimens5 = document.querySelectorAll(".file-highlight");
specimens5.forEach(el => {
  const italicValue5 = window.folderCurrentValue;
  const weightValue5 = 200 + (window.folderCurrentValue * 700);
  const letterSpacingValue5 = window.folderCurrentValue * 200;
  el.style.fontVariationSettings = `'ital' ${italicValue5}, 'wght' ${weightValue5}`;
  el.style.letterSpacing = `${letterSpacingValue5}px`;
});


if (detection5 && !musicIsPlaying && soundApriltag) {
  soundApriltag.loop = true;
  soundApriltag.volume = 0;
  musicTargetVolume = 1;
  soundApriltag.play().then(() => {
    musicIsPlaying = true;
    console.log("🎵 Music started (detection5)");
  }).catch(err => console.error("Music error:", err));
}
  
  /////////////////////////////////////////////////////////////////////////////////////
  const detection6 = getDetections().find(det => det.id === 6);

  if (typeof window.docuCurrentValue === 'undefined') {
    window.docuCurrentValue = 0;
  }

  const lerpSpeed6 = 0.09;
  const targetValue6 = detection6 ? 1 : 0;

  window.docuCurrentValue += (targetValue6 - window.docuCurrentValue) * lerpSpeed6;

  const specimens6 = document.querySelectorAll(".docu-highlight");
  specimens6.forEach(el => {
    const italicValue6 = window.docuCurrentValue;
    const weightValue6 = 200 + (window.docuCurrentValue * 700);
    const letterSpacingValue6 = window.docuCurrentValue * 200;
    el.style.fontVariationSettings = `'ital' ${italicValue6}, 'wght' ${weightValue6}`;
    el.style.letterSpacing = `${letterSpacingValue6}px`;
  });

  /////////////////////////////////////////////////////////////////////////////////////
  const detection7 = getDetections().find((det) => det.id === 7);
  let workspace = document.getElementById("flex-item");
  const shape1 = document.querySelector('.shape');

  if (detection7) {
    workspace.style.backgroundColor = "rgb(0, 0, 25)";
    shape1.style.backgroundColor = "rgb(0, 0, 25)";
    flexItems.forEach(el => {
      el.style.color = "rgb(43, 43, 43)";
      el.style.textShadow = "0 0 5px rgb(35, 35, 35), 0 0 5px rgb(35, 35, 35), 0 0 5px rgb(35, 35, 35)";
          musicTargetVolume = 0;
    console.log("🔇 Music stopping");
    });
  } else {
    workspace.style.backgroundColor = "rgb(0, 0, 255)";
    shape1.style.backgroundColor = "rgb(0, 0, 255)";
    flexItems.forEach(el => {
      el.style.color = "rgb(255, 255, 255)";
      el.style.textShadow = "0 0 5px rgb(156, 225, 255), 0 0 5px rgb(156, 225, 255), 0 0 5px rgb(156, 225, 255)";
    });
  }
  
  /////////////////////////////////////////////////////////////////////////////////////
  const detection8 = getDetections().find(det => det.id === 8);

  if (typeof window.det8CurrentValue === 'undefined') {
    window.det8CurrentValue = 0;
  }
  const lerpSpeed8 = 0.1;
  const targetValue8 = detection8 ? 1 : 0;
  window.det8CurrentValue += (targetValue8 - window.det8CurrentValue) * lerpSpeed8;

  if (typeof window.det8PreviousAngle === 'undefined') {
    window.det8PreviousAngle = 0;
    window.det8AccumulatedRotation = 0;
  }

  if (typeof window.det8SmoothSpacing === 'undefined') {
    window.det8SmoothSpacing = 0;
  }

  if (detection8) {
    const currentAngle = angle2DFromCorners(detection8);
    let angleDiff = currentAngle - window.det8PreviousAngle;
    
    if (angleDiff > 180) angleDiff -= 360;
    if (angleDiff < -180) angleDiff += 360;
    
    window.det8AccumulatedRotation += angleDiff;
    window.det8PreviousAngle = currentAngle;
  }

  const targetSpacing = detection8 
    ? Math.max(0, (Math.abs(window.det8AccumulatedRotation) / 90) * 60)
    : 0;

  const spacingLerpSpeed = 0.1;
  window.det8SmoothSpacing += (targetSpacing - window.det8SmoothSpacing) * spacingLerpSpeed;

  const specimens8 = document.querySelectorAll(".flex-item");
  specimens8.forEach(el => {
    el.style.letterSpacing = `${window.det8SmoothSpacing}px`;
  });

  /////////////////////////////////////////////////////////////////////////////////////

  const detection9 = getDetections().find((det) => det.id === 9);
  if (detection9) {
    if (!prevDetection9 && soundApriltag) {
      const sound = soundApriltag.cloneNode();
      sound.volume = 1;
      sound.play();
    }
    prevDetection9 = true;
  } else {
    prevDetection9 = false;
  }

  /////////////////////////////////////////////////////////////////////////////////////

  const musicSpeed = 0.05;
  musicVolume += (musicTargetVolume - musicVolume) * musicSpeed;

  if (soundApriltag && musicIsPlaying) {
    soundApriltag.volume = Math.max(0, Math.min(1, musicVolume));
    if (musicVolume < 0.01 && musicTargetVolume === 0) {
      soundApriltag.pause();
      musicIsPlaying = false;
      console.log("🔇 Music stopped");
    }
  }
}
loop();



const letter = document.getElementById('text');
let flexItem = document.querySelectorAll('.flex-item');
const container = document.querySelector('.flex-flex');
const logo = document.querySelector('.logo-svg');


const text = letter.textContent;
letter.innerHTML = '';
text.split('').forEach((char, index) => {
  const span = document.createElement('span');
  span.textContent = char === ' ' ? '\u00A0' : char;
  span.style.display = 'inline-block';
  letter.appendChild(span);
});

const spans = letter.querySelectorAll('span');
letter.style.position = 'absolute';
letter.style.whiteSpace = 'nowrap';

if (logo) {
  logo.style.position = 'absolute';
}

let posX = Math.random() * (container.offsetWidth - letter.offsetWidth);
let posY = Math.random() * (container.offsetHeight - letter.offsetHeight);

const speed = 0.15;
let velocityX = speed;
let velocityY = speed;

const startTime = Date.now();
let lastFrameTime = Date.now();

function animate() {
  const now = Date.now();
  const deltaTime = now - lastFrameTime;
  lastFrameTime = now;
  
  const elapsed = now - startTime;

  spans.forEach((span, index) => {
    const delay = index * 100;
    const adjustedTime = elapsed - delay;
    const cycle = (adjustedTime / 2500) * Math.PI * 2;
    const progress = (Math.sin(cycle) + 1) / 2;
    const weight = 100 + (progress * 800);
    const ital = progress * 1;
    span.style.fontVariationSettings = `'wght' ${weight}, 'ital' ${ital}`;
  });

  const textWidth = letter.offsetWidth;
  const textHeight = letter.offsetHeight;
  const containerWidth = container.offsetWidth;
  const containerHeight = container.offsetHeight;

  posX += velocityX * deltaTime;
  posY += velocityY * deltaTime;

  if (posX + textWidth >= containerWidth) {
    posX = containerWidth - textWidth;
    velocityX = -Math.abs(velocityX);
  }
  if (posX <= 0) {
    posX = 0;
    velocityX = Math.abs(velocityX);
  }

  if (posY + textHeight >= containerHeight) {
    posY = containerHeight - textHeight;
    velocityY = -Math.abs(velocityY);
  }
  if (posY <= 0) {
    posY = 0;
    velocityY = Math.abs(velocityY);
  }

  letter.style.left = posX + 'px';
  letter.style.top = posY + 'px';

  if (logo) {
    logo.style.left = posX + 'px';
    logo.style.top = posY + 'px';
  }

  requestAnimationFrame(animate);
}

animate();


let isScrolling = false;

function startScrollGrids() {
  if (isScrolling) return;
  isScrolling = true;

  const grids = [
    document.querySelector('.grid1'),
    document.querySelector('.grid2'),
    document.querySelector('.grid3')
  ];

  let lastTime = performance.now();

  function step(now) {
    if (!isScrolling) return;

    if (now - lastTime > 70) {
      grids.forEach(grid => {
        if (grid && grid.children.length > 0) {
          const lastItem = grid.children[grid.children.length - 1];
          grid.insertBefore(lastItem, grid.children[0]);
        }
      });
      lastTime = now;
    }

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function stopScrollGrids() {
  isScrolling = false;
}


document.addEventListener('click', () => {
  console.log("Page clicked - audio unlocked");
}, { once: true });