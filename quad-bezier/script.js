/** @type {HTMLCanvasElement} */
const canvas = document.getElementById("canvas");

const size = 560;
canvas.style.width = `${size}px`;
canvas.style.height = `${size}px`;

const dpr = window.devicePixelRatio;
canvas.width = size * dpr;
canvas.height = size * dpr;

/** @type {CanvasRenderingContext2D} */
const ctx = canvas.getContext("2d");
ctx.scale(dpr, dpr);

const O = { x: 100, y: size - 100 };
const defaultGap = 20;
let gap = defaultGap;

const p = [
  { x: 0, y: 0 },
  { x: 0, y: 10 },
  { x: 0, y: 0 },
];
let k = 0;

const pInputs = document.getElementsByClassName("p-input");
for (const input of pInputs) {
  p[input.name[1]][input.name[2]] = parseFloat(input.value);
  input.addEventListener("change", () => {
    p[input.name[1]][input.name[2]] = parseFloat(input.value);
    console.log(input.name + "=" + p[input.name[1]][input.name[2]]);
    calculate();
  });
}

const kInput = document.getElementById("k");
k = parseFloat(kInput.value);
kInput.addEventListener("change", (e) => {
  k = parseFloat(kInput.value);
  console.log("k=" + k);
  calculate();
});

calculate();

const scroll = { x: 0, y: 0 };
canvas.addEventListener("scroll", (e) => {
  scroll.x = e.target.scrollX;
});

document.getElementById("move-left").addEventListener("click", onmove("x", +1));
document
  .getElementById("move-right")
  .addEventListener("click", onmove("x", -1));
document.getElementById("move-up").addEventListener("click", onmove("y", +1));
document.getElementById("move-down").addEventListener("click", onmove("y", -1));

window.addEventListener("keydown", (e) => {
  if (e.target.tagName == "INPUT") return;

  switch (e.code) {
    case "ArrowLeft":
      onmove("x", +1)(e);
      break;
    case "ArrowRight":
      onmove("x", -1)(e);
      break;
    case "ArrowUp":
      onmove("y", +1)(e);
      break;
    case "ArrowDown":
      onmove("y", -1)(e);
      break;
  }
});

document.getElementById("zoom-in").addEventListener("click", onzoom(+1));
document.getElementById("zoom-out").addEventListener("click", onzoom(-1));

requestAnimationFrame(render);

function render() {
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = "#dddddd";
  ctx.lineWidth = 1;

  // axis

  ctx.fillStyle = "black";
  ctx.font = "1rem sans-serif";

  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let i = -Math.floor(O.y / gap); i <= size / gap; i++) {
    ctx.strokeStyle = i % 5 != 0 ? "#dddddd" : "#aaaaaa";
    ctx.beginPath();
    ctx.moveTo(0, getY(i));
    ctx.lineTo(size, getY(i));
    ctx.stroke();

    i != 0 && i % 5 == 0 && ctx.fillText(i, O.x - 6, getY(i));
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let i = -Math.floor(O.x / gap); i <= size / gap; i++) {
    ctx.strokeStyle = i % 5 != 0 ? "#dddddd" : "#aaaaaa";
    ctx.beginPath();
    ctx.moveTo(getX(i), 0);
    ctx.lineTo(getX(i), size);
    ctx.stroke();

    i != 0 && i % 5 == 0 && ctx.fillText(i, getX(i), O.y + 6);
  }

  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(0, O.y);
  ctx.lineTo(size, O.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(O.x, 0);
  ctx.lineTo(O.x, size);
  ctx.stroke();

  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.fillText("O", O.x - 6, O.y + 6);

  // bezier curve

  ctx.strokeStyle = "red";
  ctx.lineWidth = 2;

  ctx.beginPath();

  let t = 0;
  ctx.moveTo(...bezier(t));
  while (t <= 1) {
    t += 0.01;
    ctx.lineTo(...bezier(t));
  }
  ctx.stroke();

  // P_n / y=k

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  drawPoint("blue", 0);
  drawPoint("green", 1);
  drawPoint("blue", 2);

  ctx.strokeStyle = "purple";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(0, getY(k));
  ctx.lineTo(size, getY(k));
  ctx.stroke();

  ctx.fillStyle = "purple";
  ctx.fillText("y = " + k, O.x + 6, getY(k) - 6);

  requestAnimationFrame(render);
}

function bezier(t) {
  const s = 1 - t;
  const result = { x: 0, y: 0 };
  for (const i of ["x", "y"]) {
    result[i] =
      Math.pow(s, 2) * p[0][i] + 2 * s * t * p[1][i] + Math.pow(t, 2) * p[2][i];
  }

  return [getX(result.x), getY(result.y)];
}

function drawPoint(color, n) {
  const x = getX(p[n].x);
  const y = getY(p[n].y);
  const radius = 6;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI, false);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.closePath();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = "1rem sans-serif";
  ctx.fillText(`P_${n} (${p[n].x}, ${p[n].y})`, x + 6, y - 6);
}

function getX(x_) {
  return O.x + gap * x_;
}
function getY(y_) {
  return O.y - gap * y_;
}

function calculate() {
  const y0 = p[0].y;
  const y2 = p[2].y;
  const D = Math.sqrt((k - y0) * (k - y2));

  p[1].y = k + (Math.max(y0, y2) <= k ? D : -D);
  document.getElementById("p1y").value = p[1].y;
}

function onmove(axis, delta) {
  /**@param {Event} e  */
  function listener(e) {
    O[axis] += delta * 10;
  }

  return listener;
}

function onzoom(delta) {
  /**@param {Event} e  */
  function listener(e) {
    gap += delta;
  }

  return listener;
}
