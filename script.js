// Paste your Google Apps Script web app link here (it ends in /exec)
const ORDER_URL = "https://script.google.com/macros/s/AKfycbxhNv12i38nlmXzdHA7c63XuDh0U5YrhaWrsrZ46EATiAeLotbsVqasf2slU6G8IUzd/exec";

const $ = s => document.querySelector(s);
const cart = [];

const radios = (name, list) => list.map((v, i) =>
  `<label><input type="radio" name="${name}" value="${v}" ${i ? "" : "checked"}><span>${v}</span></label>`).join("");

document.querySelectorAll(".product").forEach(p => {
  const { key, name, price } = p.dataset;
  p.innerHTML = `
    <div class="stage">
      <img class="on" src="${key}-grey.jpg" alt="${name}, grey">
      <img src="${key}-black.jpg" alt="${name}, black">
    </div>
    <div>
      <h2>${name}</h2>
      <p class="price">${price} DA</p>
      <fieldset><legend>Color</legend><div class="opts">${radios(key + "-color", ["Grey", "Black"])}</div></fieldset>
      <fieldset><legend>Size</legend><div class="opts">${radios(key + "-size", ["S", "M", "L", "XL", "XXL"])}</div></fieldset>
      <button class="btn">Add to cart</button>
    </div>`;
  const value = n => p.querySelector(`[name="${key}-${n}"]:checked`).value;
  p.addEventListener("change", () =>
    p.querySelectorAll(".stage img").forEach((img, i) =>
      img.classList.toggle("on", i === (value("color") === "Black" ? 1 : 0))));
  p.querySelector(".btn").addEventListener("click", () => {
    cart.push({ text: `${name}, ${value("color")}, size ${value("size")}`, price: +price });
    render();
    $("#cart").classList.add("open");
  });
});

const form = $("#order");
const { wilaya, commune, delivery } = form.elements;
const option = (v, label) => `<option value="${v}">${label}</option>`;
wilaya.innerHTML = option("", "Wilaya") + WILAYAS.map(w => option(w[0], `${String(w[0]).padStart(2, "0")} - ${w[1]}`)).join("");

function fillCommunes() {
  const w = WILAYAS[wilaya.value - 1];
  commune.innerHTML = option("", "Commune") + (w ? w[4].map(c => option(c, c)).join("") : "");
}
const fee = () => {
  const w = WILAYAS[wilaya.value - 1];
  return w ? w[delivery.value === "Stopdesk" ? 3 : 2] : 0;
};
const subtotal = () => cart.reduce((s, i) => s + i.price, 0);
const total = () => subtotal() + (cart.length ? fee() : 0);
const feeText = () => !wilaya.value ? "Choose your wilaya" : fee() ? fee() + " DA" : "To be confirmed";
wilaya.addEventListener("change", () => { fillCommunes(); render(); });
delivery.addEventListener("change", render);

function render() {
  $("#count").textContent = cart.length;
  $("#total").textContent = total() + " DA";
  $("#fee").textContent = feeText();
  $("#items").innerHTML = cart.length
    ? cart.map((item, i) => `<li class="row"><span>${item.text}<br><b>${item.price} DA</b></span><button class="link" data-i="${i}">Remove</button></li>`).join("")
    : "<li>Your cart is empty. Add a hoodie or a jogger.</li>";
  $("#msg").textContent = "";
}

$("#items").addEventListener("click", e => {
  if (e.target.dataset.i !== undefined) { cart.splice(+e.target.dataset.i, 1); render(); }
});
$("#openCart").onclick = () => $("#cart").classList.add("open");
$("#closeCart").onclick = () => $("#cart").classList.remove("open");

$("#order").addEventListener("submit", async e => {
  e.preventDefault();
  if (!cart.length) { $("#msg").textContent = "Add an item to your cart first."; return; }
  const d = new FormData(e.target);
  const text = ["New order:", ...cart.map(i => `- ${i.text}: ${i.price} DA`),
    `Delivery (${delivery.value}): ${feeText()}`,
    `Total: ${total()} DA`,
    `Name: ${d.get("name")}`, `Phone: ${d.get("phone")}`,
    `Wilaya: ${wilaya.selectedOptions[0].text}`, `Commune: ${d.get("commune")}`, `Address: ${d.get("address")}`].join("\n");
  const button = form.querySelector("button");
  button.disabled = true;
  $("#msg").textContent = "Sending your order...";
  try {
    const res = await fetch(ORDER_URL, { method: "POST", body: JSON.stringify({ text }) });
    if (!(await res.json()).ok) throw new Error("not sent");
    cart.length = 0;
    form.reset();
    fillCommunes();
    render();
    $("#msg").textContent = "Order received. We will call you to confirm.";
  } catch {
    $("#msg").textContent = "Your order was not sent. Please try again.";
  }
  button.disabled = false;
});

fillCommunes();
render();
