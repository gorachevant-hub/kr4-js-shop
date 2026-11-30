
// ====================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ====================================

const $ = (selector) => document.querySelector(selector);

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function formatPrice(price) {
  return price.toLocaleString("ru-RU", {
    maximumFractionDigits: 2
  }) + " руб.";
}

function finalPrice(product) {
  return Math.round(
    product.price * (100 - product.discountPercent)
  ) / 100;
}

function productStatus(product) {
  return product.isAvailable
    ? "В наличии"
    : "Нет в наличии";
}

function searchProducts(list, query) {
  return list.filter(product =>
    product.title.toLowerCase().includes(
      query.trim().toLowerCase()
    )
  );
}

function filterProducts(list, category) {
  if (category === "all") {
    return list;
  }

  return list.filter(product =>
    product.category === category
  );
}

function sortProducts(list, sort) {
  const result = [...list];

  if (sort === "asc") {
    result.sort((a, b) => finalPrice(a) - finalPrice(b));
  }

  if (sort === "desc") {
    result.sort((a, b) => finalPrice(b) - finalPrice(a));
  }

  if (sort === "title") {
    result.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  }

  if (sort === "rating") {
    result.sort((a, b) => b.rating - a.rating);
  }

  return result;
}

function averagePrice(list) {
  if (!list.length) {
    return 0;
  }

  return list.reduce(
    (sum, product) => sum + finalPrice(product), 0
  ) / list.length;
}

// ====================================
// СОЗДАНИЕ КАРТОЧЕК
// ====================================

function createProductCard(product) {
  const card = createElement("article", "product-card");

  const image = createElement("img", "product-card__image");
  image.src = product.image;
  image.alt = product.title;
  image.loading = "lazy";

  image.addEventListener("error", () => {
    image.hidden = true;
    const placeholder = createElement(
      "div", "kr4-placeholder", "Нет фотографии"
    );
    image.after(placeholder);
  }, { once: true });

  const content = createElement("div", "product-card__content");

  const title = createElement(
    "h3", "product-card__title", product.title
  );

  const description = createElement(
    "p", "product-card__description", product.description
  );

  const price = createElement(
    "p", "product-card__price", formatPrice(finalPrice(product))
  );

  const stock = createElement(
    "p", "kr4-stock", productStatus(product)
  );

  const rating = createElement(
    "p", "kr4-rating", "★ " + product.rating
  );

  const details = createElement(
    "a", "button product-card__button", "Подробнее"
  );

  details.href = `product.html?id=${product.id}`;

  const addButton = createElement(
    "button", "button kr4-button", "В корзину"
  );

  addButton.type = "button";
  addButton.dataset.add = product.id;
  addButton.disabled = !product.isAvailable;

  content.append(
    title, description, stock, rating,
    price, details, addButton
  );

  card.append(image, content);

  return card;
}

// ====================================
// КАТАЛОГ
// ====================================

function renderCatalog() {
  const container = $("#products");

  if (!container) {
    return;
  }

  const query = $("#search").value;
  const category = $("#category").value;
  const sort = $("#sort").value;
  const available = $("#available").checked;

  let result = searchProducts(products, query);
  result = filterProducts(result, category);

  if (available) {
    result = result.filter(product => product.isAvailable);
  }

  result = sortProducts(result, sort);

  container.replaceChildren();

  result.forEach(product => {
    container.append(createProductCard(product));
  });

  $("#catalog-status").textContent =
    `Найдено товаров: ${result.length}`;

  $("#empty-products").hidden = result.length !== 0;
}

function initCatalog() {
  const form = $("#catalog-filters");

  if (!form) {
    return;
  }

  form.addEventListener("input", renderCatalog);
  form.addEventListener("change", renderCatalog);

  form.addEventListener("submit", event => {
    event.preventDefault();
  });

  form.addEventListener("reset", () => {
    setTimeout(renderCatalog, 0);
  });

  renderCatalog();
}

// ====================================
// КОРЗИНА И LOCALSTORAGE
// ====================================

const storageKey = "shopproject-cart-v4";

function loadCart() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(storageKey) || "[]"
    );

    if (!Array.isArray(saved)) {
      return [];
    }

    return saved.filter(item =>
      item &&
      products.some(product =>
        product.id === item.id && product.isAvailable
      ) &&
      Number.isInteger(item.quantity) &&
      item.quantity >= 1 &&
      item.quantity <= 99
    );

  } catch {
    return [];
  }
}

let cart = loadCart();
let promoApplied = false;

try {
  promoApplied =
    localStorage.getItem("shopproject-promo") === "SWIM10";
} catch {
  promoApplied = false;
}

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch {
    console.warn("Не удалось сохранить корзину.");
  }

  updateCartCount();
}

function updateCartCount() {
  const count = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  document.querySelectorAll("[data-cart-count]")
    .forEach(element => {
      element.textContent = count;
    });
}

function addToCart(id) {
  const product = products.find(item => item.id === id);

  if (!product || !product.isAvailable) {
    return;
  }

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity = Math.min(existing.quantity + 1, 99);
  } else {
    cart.push({
      id: id,
      quantity: 1
    });
  }

  saveCart();

  const notice = $("[data-notice]");

  if (notice) {
    notice.textContent =
      `${product.title}: добавлено в корзину`;
  }
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);

  saveCart();
  renderCart();
}

function calculateTotal() {
  let total = cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);

    return sum + finalPrice(product) * item.quantity;
  }, 0);

  if (promoApplied) {
    total *= 0.9;
  }

  return Math.round(total * 100) / 100;
}

function renderCart() {
  const container = $("#cart-items");

  if (!container) {
    return;
  }

  container.replaceChildren();

  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);

    const row = createElement("article", "kr4-cart-row");

    const title = createElement(
      "strong", "", product.title
    );

    const quantity = createElement("input");

    quantity.type = "number";
    quantity.min = 1;
    quantity.max = 99;
    quantity.value = item.quantity;

    quantity.setAttribute(
      "aria-label", `Количество: ${product.title}`
    );

    quantity.addEventListener("change", () => {
      item.quantity = Math.max(
        1,
        Math.min(99, Math.trunc(Number(quantity.value) || 1))
      );

      saveCart();
      renderCart();
    });

    const price = createElement(
      "span", "",
      formatPrice(finalPrice(product) * item.quantity)
    );

    const removeButton = createElement(
      "button", "button kr4-button", "Удалить"
    );

    removeButton.type = "button";

    removeButton.addEventListener("click", () => {
      removeFromCart(item.id);
    });

    row.append(title, quantity, price, removeButton);

    container.append(row);
  });

  $("#cart-total").textContent = formatPrice(calculateTotal());

  $("#cart-empty").hidden = cart.length > 0;

  $("#checkout").hidden = cart.length === 0;

  $("#clear-cart").disabled = cart.length === 0;
}

function initCart() {
  updateCartCount();

  const clearButton = $("#clear-cart");

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      cart = [];
      saveCart();
      renderCart();
    });
  }

  const promoForm = $("#promo-form");

  if (promoForm) {
    if (promoApplied) {
      $("#promo").value = "SWIM10";
      $("#promo-message").textContent = "Скидка 10% активна.";
    }

    promoForm.addEventListener("submit", event => {
      event.preventDefault();

      const code = $("#promo").value.trim().toUpperCase();

      promoApplied = code === "SWIM10";

      $("#promo-message").textContent = promoApplied
        ? "Промокод применён. Скидка 10%."
        : "Промокод не найден.";

      try {
        localStorage.setItem(
          "shopproject-promo",
          promoApplied ? "SWIM10" : ""
        );
      } catch {
        console.warn("Промокод не сохранён.");
      }

      renderCart();
    });
  }

  renderCart();
}

// Делегирование событий для кнопок корзины
document.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");

  if (!button) {
    return;
  }

  addToCart(Number(button.dataset.add));
});

// ====================================
// СТРАНИЦА ТОВАРА
// ====================================

function initProduct() {
  if (!$("#product-title")) {
    return;
  }

  const params = new URLSearchParams(location.search);
  const id = Number(params.get("id") || 1);

  const product = products.find(p => p.id === id);

  if (!product) {
    $("#product-title").textContent = "Товар не найден";
    $("#product-add").disabled = true;
    $("#open-dialog").disabled = true;
    return;
  }

  $("#product-title").textContent = product.title;

  $("#product-description").textContent =
    product.description;

  $("#product-price").textContent =
    formatPrice(finalPrice(product));

  $("#product-stock").textContent =
    productStatus(product);

  $("#product-category").textContent =
    categories[product.category];

  $("#product-rating").textContent = product.rating;

  const image = $("#product-image");

  image.addEventListener("error", () => {
    image.hidden = true;

    image.after(createElement(
      "div", "kr4-placeholder", "Нет фотографии"
    ));
  }, { once: true });

  image.src = product.image;
  image.alt = product.title;

  $("#product-add").dataset.add = product.id;
  $("#product-add").disabled = !product.isAvailable;

  $("#open-dialog").disabled = !product.isAvailable;

  const dialog = $("#order-dialog");

  $("#dialog-product").textContent =
    `${product.title} — ${formatPrice(finalPrice(product))}`;

  $("#dialog-order").href =
    `order.html?id=${product.id}`;

  $("#open-dialog").addEventListener("click", () => {
    dialog.showModal();
  });
}

// ====================================
// ВАЛИДАЦИЯ ФОРМЫ
// ====================================

function validateField(field) {
  let error = "";
  const value = field.value.trim();

  if (!value) {
    error = "Заполните обязательное поле.";

  } else if (field.id === "name" && value.length < 2) {
    error = "Имя должно содержать минимум 2 символа.";

  } else if (field.id === "email" && field.validity.typeMismatch) {
    error = "Введите корректный E-mail.";

  } else if (field.id === "phone") {
    const digits = value.replace(/\D/g, "");

    if (
      !/^\+?[0-9 ()-]+$/.test(value) ||
      digits.length < 10 ||
      digits.length > 15
    ) {
      error = "Введите корректный номер телефона.";
    }
  }

  field.setAttribute("aria-invalid", String(Boolean(error)));

  const errorElement = document.getElementById(
    field.id + "-error"
  );

  if (errorElement) {
    errorElement.textContent = error;
  }

  return error === "";
}

function initOrderForm() {
  const form = $("#order-form");

  if (!form) {
    return;
  }

  const select = $("#selected-product");

  products.filter(product => product.isAvailable)
    .forEach(product => {
      const option = createElement(
        "option", "", product.title
      );

      option.value = product.id;

      select.append(option);
    });

  const params = new URLSearchParams(location.search);

  if (params.has("id")) {
    select.value = params.get("id");
  }

  if (params.has("cart") && cart.length > 0) {
    const option = createElement(
      "option", "", "Все товары из корзины"
    );

    option.value = "cart";

    select.append(option);
    select.value = "cart";
  }

  const fields = [...form.querySelectorAll("[required]")];

  fields.forEach(field => {
    field.addEventListener("blur", () => {
      validateField(field);
    });

    field.addEventListener("input", () => {
      $("#success-message").textContent = "";

      if (field.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
    });
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    const results = fields.map(validateField);

    if (results.includes(false)) {
      $("#success-message").textContent =
        "Исправьте ошибки в форме.";

      fields[results.indexOf(false)].focus();

      return;
    }

    const name = $("#name").value.trim();

    $("#success-message").textContent =
      `${name}, заявка успешно проверена! ` +
      "Данные не отправлены на сервер.";

    form.reset();

    fields.forEach(field => {
      field.removeAttribute("aria-invalid");
    });
  });
}

// ====================================
// ЗАПУСК ПРОГРАММЫ
// ====================================

initCatalog();
initCart();
initProduct();
initOrderForm();

// Работа с массивами для контрольной работы
console.table(products);

console.log(
  "Средняя цена товаров:",
  formatPrice(averagePrice(products))
);

console.log(
  "Товары в наличии:",
  products.filter(product => product.isAvailable)
);
