/* ============================================================
   커스텀 프린트샵 - 프론트엔드 로직 (연습용 MVP)
   순수 자바스크립트. 별도 설치 없이 브라우저에서 바로 동작해요.
   ============================================================ */

/* ---------- 1. 상품 데이터 ---------- */
// 실제 서비스에서는 이 목록을 서버(데이터베이스)에서 불러옵니다.
const PRODUCTS = [
  { id: "tshirt",  name: "기본 티셔츠",   price: 19000, type: "shirt", emoji: "👕", displayColor: "#ffffff" },
  { id: "hoodie",  name: "맨투맨",        price: 34000, type: "shirt", emoji: "🧥", displayColor: "#2b2b2b" },
  { id: "ecobag",  name: "에코백",        price: 12000, type: "bag",   emoji: "👜", displayColor: "#e8dcc4" },
  { id: "longtee", name: "긴팔 티셔츠",   price: 24000, type: "shirt", emoji: "👕", displayColor: "#2c3e6b" },
];

const COLORS = [
  { name: "화이트", hex: "#ffffff" },
  { name: "블랙",   hex: "#2b2b2b" },
  { name: "네이비", hex: "#2c3e6b" },
  { name: "베이지", hex: "#e8dcc4" },
];
const SIZES = ["S", "M", "L", "XL"];

/* ---------- 2. 제품 모양 그리기 (SVG) ---------- */
function shirtSVG(color) {
  return `<svg viewBox="0 0 200 200">
    <path d="M60 30 L40 45 L30 70 L45 80 L55 65 L55 175 L145 175 L145 65 L155 80 L170 70 L160 45 L140 30 L120 30 Q100 48 80 30 Z"
      fill="${color}" stroke="rgba(0,0,0,0.10)" stroke-width="1.5"/>
    <path d="M80 30 Q100 48 120 30 L113 37 Q100 51 87 37 Z" fill="rgba(0,0,0,0.10)"/>
    <path d="M55 65 L55 175 L70 175 L70 70 Z" fill="rgba(0,0,0,0.05)"/>
  </svg>`;
}
function bagSVG(color) {
  return `<svg viewBox="0 0 200 200">
    <path d="M55 60 L55 175 L145 175 L145 60 Z" fill="${color}" stroke="rgba(0,0,0,0.10)" stroke-width="1.5"/>
    <path d="M55 60 L70 60 L70 175 L55 175 Z" fill="rgba(0,0,0,0.05)"/>
    <path d="M75 60 Q75 25 100 25 Q125 25 125 60" fill="none" stroke="rgba(0,0,0,0.28)" stroke-width="5"/>
  </svg>`;
}
function productSVG(type, color) {
  return type === "bag" ? bagSVG(color) : shirtSVG(color);
}

/* ---------- 3. 상품 목록 렌더링 ---------- */
function renderProducts() {
  const list = document.getElementById("product-list");
  list.innerHTML = PRODUCTS.map(p => `
    <div class="product-card reveal" onclick="openEditor('${p.id}')">
      <div class="product-thumb">${productSVG(p.type, p.displayColor)}</div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <div class="price">${won(p.price)}</div>
        <span class="buy-link">만들기 ›</span>
      </div>
    </div>`).join("");
}

/* ---------- 히어로 제품 이미지 ---------- */
// 가슴에 작은 프린트(해·산)가 들어간 큰 티셔츠 목업
function heroShirtSVG(shirt, print1, print2) {
  return `<svg viewBox="0 0 400 410" xmlns="http://www.w3.org/2000/svg">
    <path d="M120 60 L80 90 L60 140 L90 165 L110 130 L110 350 L290 350 L290 130 L310 165 L340 140 L320 90 L280 60 L240 60 Q200 100 160 60 Z"
      fill="${shirt}" stroke="rgba(0,0,0,0.06)" stroke-width="2"/>
    <circle cx="200" cy="205" r="26" fill="${print1}"/>
    <path d="M150 250 L185 205 L215 240 L245 200 L275 250 Z" fill="${print2}"/>
  </svg>`;
}
function renderHeroImages() {
  const shirt = document.getElementById("hero-shirt");
  const dark = document.getElementById("hero-dark");
  if (shirt) shirt.innerHTML = heroShirtSVG("#ffffff", "#ffd60a", "#0066cc");
  if (dark) dark.innerHTML = heroShirtSVG("#3a3a3c", "#2997ff", "#30d158");
}

function scrollToProducts() {
  goHome();
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
}

/* ---------- 4. 편집기 상태 ---------- */
let current = null; // 지금 편집 중인 상품 상태

function openEditor(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  current = {
    product,
    color: COLORS[0].hex,
    size: "M",
    imageSrc: null,
    imageSize: 110,
    imagePos: { x: 50, y: 50 }, // % 기준
    text: "",
    textColor: "#ffffff",
    textSize: 20,
    textPos: { x: 50, y: 60 },
  };

  document.getElementById("editor-title").textContent = product.name;
  document.getElementById("editor-price").textContent = won(product.price);

  // 색상 버튼
  document.getElementById("color-row").innerHTML = COLORS.map((c, i) =>
    `<div class="color-dot ${i === 0 ? "active" : ""}" style="background:${c.hex}"
      title="${c.name}" onclick="pickColor('${c.hex}', this)"></div>`).join("");
  // 사이즈 버튼
  document.getElementById("size-row").innerHTML = SIZES.map(s =>
    `<div class="size-chip ${s === "M" ? "active" : ""}" onclick="pickSize('${s}', this)">${s}</div>`).join("");

  // 입력 초기화
  document.getElementById("image-input").value = "";
  document.getElementById("text-input").value = "";
  document.getElementById("image-size").value = 110;
  document.getElementById("text-size").value = 20;
  document.getElementById("text-color").value = "#ffffff";
  document.getElementById("user-image").classList.add("hidden");
  document.getElementById("user-text").classList.add("hidden");

  drawMockup();
  document.getElementById("editor-modal").classList.remove("hidden");
}

function closeEditor() {
  document.getElementById("editor-modal").classList.add("hidden");
}

function drawMockup() {
  const mock = document.getElementById("mockup");
  // print-area는 유지하고 SVG만 교체
  const printArea = document.getElementById("print-area");
  mock.querySelectorAll("svg").forEach(el => el.remove());
  mock.insertAdjacentHTML("afterbegin", productSVG(current.product.type, current.color));
  mock.appendChild(printArea);
}

/* ---------- 5. 편집 조작 ---------- */
function pickColor(hex, el) {
  current.color = hex;
  document.querySelectorAll("#color-row .color-dot").forEach(d => d.classList.remove("active"));
  el.classList.add("active");
  drawMockup();
}
function pickSize(size, el) {
  current.size = size;
  document.querySelectorAll("#size-row .size-chip").forEach(d => d.classList.remove("active"));
  el.classList.add("active");
}
function onUploadImage(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    current.imageSrc = ev.target.result;
    const img = document.getElementById("user-image");
    img.src = current.imageSrc;
    img.style.width = current.imageSize + "px";
    img.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
}
function onResizeImage(v) {
  current.imageSize = +v;
  document.getElementById("user-image").style.width = v + "px";
}
function onChangeText(v) {
  current.text = v;
  const t = document.getElementById("user-text");
  t.textContent = v;
  t.style.color = current.textColor;
  t.classList.toggle("hidden", v.trim() === "");
}
function onChangeTextColor(v) {
  current.textColor = v;
  document.getElementById("user-text").style.color = v;
}
function onChangeTextSize(v) {
  current.textSize = +v;
  document.getElementById("user-text").style.fontSize = v + "px";
}
function resetDesign() {
  current.imageSrc = null;
  current.text = "";
  document.getElementById("image-input").value = "";
  document.getElementById("text-input").value = "";
  document.getElementById("user-image").classList.add("hidden");
  document.getElementById("user-text").classList.add("hidden");
  toast("디자인을 지웠어요");
}

/* ---------- 6. 드래그로 위치 옮기기 ---------- */
function makeDraggable(el, posKey) {
  let dragging = false;
  const start = () => { dragging = true; el.style.cursor = "grabbing"; };
  const end = () => { dragging = false; el.style.cursor = "grab"; };
  const move = (clientX, clientY) => {
    if (!dragging) return;
    const area = document.getElementById("print-area").getBoundingClientRect();
    let x = ((clientX - area.left) / area.width) * 100;
    let y = ((clientY - area.top) / area.height) * 100;
    x = Math.max(0, Math.min(100, x));
    y = Math.max(0, Math.min(100, y));
    current[posKey] = { x, y };
    el.style.left = x + "%";
    el.style.top = y + "%";
  };
  el.addEventListener("mousedown", start);
  window.addEventListener("mouseup", end);
  window.addEventListener("mousemove", e => move(e.clientX, e.clientY));
  el.addEventListener("touchstart", start, { passive: true });
  window.addEventListener("touchend", end);
  window.addEventListener("touchmove", e => {
    if (e.touches[0]) move(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
}

/* ---------- 7. 장바구니 ---------- */
// 새로고침해도 유지되도록 브라우저 저장소(localStorage)에 보관해요.
let cart = loadCart();

function loadCart() {
  try { return JSON.parse(localStorage.getItem("cart")) || []; }
  catch { return []; }
}
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function addToCart() {
  const c = current;
  cart.push({
    name: c.product.name,
    price: c.product.price,
    color: COLORS.find(x => x.hex === c.color)?.name || "",
    size: c.size,
    emoji: c.product.emoji,
    hasImage: !!c.imageSrc,
    text: c.text,
    qty: 1,
  });
  saveCart();
  updateCartCount();
  closeEditor();
  toast("🛒 장바구니에 담았어요!");
  openCart();
}
function removeFromCart(i) {
  cart.splice(i, 1);
  saveCart();
  renderCart();
  updateCartCount();
}
function changeQty(i, delta) {
  cart[i].qty += delta;
  if (cart[i].qty < 1) { removeFromCart(i); return; }
  saveCart();
  renderCart();
  updateCartCount();
}
function cartTotal() {
  return cart.reduce((sum, it) => sum + it.price * it.qty, 0);
}
function updateCartCount() {
  document.getElementById("cart-count").textContent = cart.reduce((n, it) => n + it.qty, 0);
}
function renderCart() {
  const box = document.getElementById("cart-items");
  if (cart.length === 0) {
    box.innerHTML = `<div class="cart-empty">장바구니가 비어 있어요 🛒</div>`;
  } else {
    box.innerHTML = cart.map((it, i) => `
      <div class="cart-item">
        <div class="thumb">${it.emoji}</div>
        <div class="meta">
          <div>${it.name}</div>
          <small>${it.color} / ${it.size}
            ${it.hasImage ? " · 🖼️그림" : ""}${it.text ? " · ✏️" + it.text : ""}</small>
          <div class="qty-row">
            <button class="qty-btn" onclick="changeQty(${i}, -1)">−</button>
            <span class="qty-num">${it.qty}</span>
            <button class="qty-btn" onclick="changeQty(${i}, 1)">+</button>
            <span style="margin-left:auto; font-weight:600">${won(it.price * it.qty)}</span>
          </div>
        </div>
        <button class="remove" onclick="removeFromCart(${i})">삭제</button>
      </div>`).join("");
  }
  document.getElementById("cart-total").textContent = won(cartTotal());
}
function openCart() { renderCart(); document.getElementById("cart-panel").classList.remove("hidden"); }
function closeCart() { document.getElementById("cart-panel").classList.add("hidden"); }

/* ---------- 8. 결제 ---------- */
function goCheckout() {
  if (cart.length === 0) { alert("장바구니가 비어 있어요!"); return; }
  const summary = document.getElementById("checkout-summary");
  summary.innerHTML = cart.map(it =>
    `<div class="row"><span>${it.name} (${it.size}) × ${it.qty}</span><span>${won(it.price * it.qty)}</span></div>`).join("") +
    `<hr><div class="row"><strong>합계</strong><strong>${won(cartTotal())}</strong></div>`;
  document.getElementById("pay-amount").textContent = won(cartTotal());
  closeCart();
  document.getElementById("checkout-modal").classList.remove("hidden");
}
function closeCheckout() { document.getElementById("checkout-modal").classList.add("hidden"); }

function payNow(e) {
  e.preventDefault();
  // 👇 실제 서비스에서는 여기서 PG사(포트원/토스페이먼츠) 결제창을 띄웁니다.
  //    지금은 연습용이라 성공했다고 가정하고 안내만 보여줘요.
  alert("✅ (모의) 결제가 완료됐어요!\n\n" +
        "실제 카드 결제는 다음 단계에서 PG사를 연결하면 동작해요.\n합계: " + won(cartTotal()));
  cart = [];
  saveCart();
  updateCartCount();
  closeCheckout();
  return false;
}

/* ---------- 유틸 ---------- */
function won(n) { return "₩" + n.toLocaleString("ko-KR"); }
function goHome() { closeCart(); closeCheckout(); closeEditor(); window.scrollTo({ top: 0, behavior: "smooth" }); }

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2000);
}

/* ---------- 스크롤 리빌 ---------- */
// 화면에 들어오는 .reveal 요소를 부드럽게 나타나게 해요.
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  items.forEach(el => io.observe(el));
}

/* ---------- 시작 ---------- */
renderProducts();
renderHeroImages();
updateCartCount();
initReveal();
makeDraggable(document.getElementById("user-image"), "imagePos");
makeDraggable(document.getElementById("user-text"), "textPos");
