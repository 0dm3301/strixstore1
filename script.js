// Put your WhatsApp number here: country code 213, then your number without the first 0
const WHATSAPP = "213XXXXXXXXX";

const $ = s => document.querySelector(s);
const cart = [];

const radios = (name, list) => list.map((v, i) =>
  `<label><input type="radio" name="${name}" value="${v}" ${i ? "" : "checked"}><span>${v}</span></label>`).join("");

document.querySelectorAll(".product").forEach(p => {
  const { key, name, price } = p.dataset;
  p.innerHTML = `
    <div class="stage">
      <img class="on" src="images/${key}-grey.jpg" alt="${name}, grey">
      <img src="images/${key}-black.jpg" alt="${name}, black">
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

const total = () => cart.reduce((s, i) => s + i.price, 0);

function render() {
  $("#count").textContent = cart.length;
  $("#total").textContent = total() + " DA";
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

$("#order").addEventListener("submit", e => {
  e.preventDefault();
  if (!cart.length) { $("#msg").textContent = "Add an item to your cart first."; return; }
  const d = new FormData(e.target);
  const text = ["New order:", ...cart.map(i => `- ${i.text}: ${i.price} DA`),
    `Total: ${total()} DA (delivery not included)`,
    `Name: ${d.get("name")}`, `Phone: ${d.get("phone")}`,
    `Wilaya: ${d.get("wilaya")}`, `Address: ${d.get("address")}`].join("\n");
  location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
});

render();
