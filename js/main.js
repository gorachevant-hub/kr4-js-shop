
// =====================================
// ВЫВОД ДАННЫХ В КОНСОЛЬ
// =====================================

console.log("JavaScript успешно подключён");

console.group("Контрольная работа №4");

console.table(products);

console.log("Количество товаров:", products.length);

console.log(
  "Средняя стоимость товаров:",
  formatPrice(averagePrice(products))
);

console.log(
  "Товары в наличии:",
  products.filter(product => product.isAvailable)
);

console.log(
  "Количество товаров в наличии:",
  products.filter(product => product.isAvailable).length
);

console.log(
  "Товары со скидкой:",
  products.filter(product => product.discountPercent > 0)
);

console.log(
  "Исходные цены:",
  products.map(product => ({
    title: product.title,
    originalPrice: getOriginalPrice(product)
  }))
);

console.groupEnd();

// =====================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// =====================================

const $ = selector => document.querySelector(selector);

function createElement(tag, className = "", text = "") {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  element.textContent = text;

  return element;
}

function getProduct(id) {
  return products.find(product => product.id === id);
}

// =====================================
// LOCALSTORAGE
// =====================================

const CART_KEY = "shopproject-cart-v4";
const PROMO_KEY = "shopproject-promo-v4";

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Не удалось сохранить данные:", error);
  }
}

const savedCart = readStorage(CART_KEY, []);

let cart = Array.isArray(savedCart)
  ? savedCart.filter(item =>
      item &&
      getProduct(item.id)?.isAvailable &&
      Number.isInteger(item.quantity) &&
      item.quantity >= 1 &&
      item.quantity <= 99
    )
  : [];

let promoApplied = readStorage(PROMO_KEY, false) === true;

// =====================================
// НАВИГАЦИЯ
// =====================================

function initNavigation() {
  const navigation = $(".site-nav__list");

  if (!navigation) return;

  const item = createElement("li", "site-nav__item");

  const link = createElement("a", "site-nav__link");

  link.href = "cart.html";

  if (location.pathname.endsWith("cart.html")) {
    link.classList.add("site-nav__link--active");
    link.setAttribute("aria-current", "page");
  }

  const count = createElement("span", "", "0");

  count.dataset.cartCount = "";

  link.append("Корзина (", count, ")");

  item.append(link);

  navigation.append(item);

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

// =====================================
// СОЗДАНИЕ КАРТОЧЕК
// =====================================

function createProductCard(product) {
  const card = createElement("article", "product-card");

  if (product.discountPercent > 0) {
    card.classList.add("product-card--discount");

    card.append(
      createElement(
        "span",
        "product-card__badge",
        "Скидка"
      )
    );
  }

  if (product.isNew) {
    card.classList.add("product-card--featured");

    card.append(
      createElement(
        "span",
        "product-card__badge product-card__badge--new",
        "Новинка"
      )
    );
  }

  const image = createElement(
    "img",
    "product-card__image"
  );

  image.alt = product.title;
  image.width = 640;
  image.height = 480;
  image.loading = "lazy";

  image.addEventListener("error", () => {
    image.hidden = true;

    const placeholder = createElement(
      "div",
      "kr4-placeholder",
      "Фото товара"
    );

    image.after(placeholder);
  }, { once: true });

  image.src = product.image;

  const title = createElement(
    "h3",
    "product-card__title",
    product.title
  );

  const description = createElement(
    "p",
    "product-card__description",
    product.description
  );

  const price = createElement(
    "p",
    "product-card__price",
    "Цена: " + formatPrice(product.price)
  );

  const stock = createElement(
    "p",
    "kr4-stock",
    product.isAvailable
      ? "В наличии"
      : "Нет в наличии"
  );

  const rating = createElement(
    "p",
    "kr4-rating",
    "★ " + product.rating
  );

  const details = createElement(
    "a",
    "button button--primary product-card__button",
    "Подробнее"
  );

  details.href = `product.html?id=${product.id}`;

  const add = createElement(
    "button",
    "button button--secondary kr4-add",
    "В корзину"
  );

  add.type = "button";
  add.dataset.add = product.id;
  add.disabled = !product.isAvailable;

  card.append(
    image,
    title,
    description,
    price,
    stock,
    rating,
    details,
    add
  );

  return card;
}

// =====================================
// КАТАЛОГ
// =====================================

function renderCatalog() {
  const grid = $("#products");
  const form = $("#catalog-filters");

  if (!grid || !form) return;

  const query = $("#search").value;
  const category = $("#product-category").value;
  const sort = $("#sort").value;
  const available = $("#available").checked;

  const minPrice = $("#price-from").value;
  const maxPrice = $("#price-to").value;

  let result = searchProducts(products, query);

  result = filterProducts(result, category);

  const checked = Array.from(
    form.querySelectorAll(
      'input[name="category"]:checked'
    )
  ).map(input => input.value);

  if (checked.length && !checked.includes("all")) {
    result = result.filter(product =>
      (checked.includes("popular") && product.isPopular) ||
      (checked.includes("new") && product.isNew)
    );
  }

  if (minPrice !== "") {
    result = result.filter(product =>
      product.price >= Number(minPrice)
    );
  }

  if (maxPrice !== "") {
    result = result.filter(product =>
      product.price <= Number(maxPrice)
    );
  }

  if (available) {
    result = result.filter(product =>
      product.isAvailable
    );
  }

  result = sortProducts(result, sort);

  grid.replaceChildren();

  result.forEach(product => {
    grid.append(createProductCard(product));
  });

  $("#catalog-status").textContent =
    `Найдено товаров: ${result.length}`;

  $("#empty-products").hidden = result.length > 0;

  console.log(
    "Каталог обновлён. Найдено товаров:",
    result.length
  );
}

function initCatalog() {
  const form = $("#catalog-filters");

  if (!form) return;

  form.addEventListener("input", renderCatalog);

  form.addEventListener("change", renderCatalog);

  form.addEventListener("submit", event => {
    event.preventDefault();

    renderCatalog();
  });

  form.addEventListener("reset", () => {
    setTimeout(renderCatalog, 0);
  });

  renderCatalog();
}

// =====================================
// КОРЗИНА
// =====================================

function saveCart() {
  writeStorage(CART_KEY, cart);

  updateCartCount();

  console.log("Корзина сохранена:", cart);
}

function addToCart(id) {
  const product = getProduct(id);

  if (!product || !product.isAvailable) {
    return false;
  }

  const existing = cart.find(
    item => item.id === id
  );

  if (existing) {
    if (existing.quantity >= 99) {
      return false;
    }

    existing.quantity += 1;
  } else {
    cart.push({
      id: id,
      quantity: 1
    });
  }

  saveCart();

  console.log("Добавлен товар:", product.title);

  return true;
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);

  saveCart();

  renderCart();

  console.log("Товар удалён. ID:", id);
}

function calculateSubtotal() {
  return cart.reduce((sum, item) => {
    const product = getProduct(item.id);

    return sum + product.price * item.quantity;
  }, 0);
}

function calculateDiscount() {
  return promoApplied
    ? Math.round(calculateSubtotal() * 10) / 100
    : 0;
}

function calculateTotal() {
  return calculateSubtotal() - calculateDiscount();
}

function renderCart() {
  const container = $("#cart-items");

  if (!container) return;

  container.replaceChildren();

  cart.forEach(item => {
    const product = getProduct(item.id);

    const row = createElement(
      "article",
      "kr4-cart-row"
    );

    const title = createElement(
      "strong",
      "",
      product.title
    );

    const quantity = createElement(
      "input",
      "order-form__input"
    );

    quantity.type = "number";
    quantity.min = 1;
    quantity.max = 99;
    quantity.value = item.quantity;

    quantity.setAttribute(
      "aria-label",
      "Количество: " + product.title
    );

    quantity.addEventListener("change", () => {
      item.quantity = Math.max(
        1,
        Math.min(
          99,
          Math.trunc(Number(quantity.value) || 1)
        )
      );

      saveCart();

      renderCart();
    });

    const price = createElement(
      "span",
      "",
      formatPrice(product.price * item.quantity)
    );

    const remove = createElement(
      "button",
      "button button--secondary",
      "Удалить"
    );

    remove.type = "button";

    remove.addEventListener("click", () => {
      removeFromCart(item.id);
    });

    row.append(title, quantity, price, remove);

    container.append(row);
  });

  $("#cart-subtotal").textContent =
    formatPrice(calculateSubtotal());

  $("#cart-discount").textContent =
    formatPrice(calculateDiscount());

  $("#cart-total").textContent =
    formatPrice(calculateTotal());

  $("#cart-empty").hidden = cart.length > 0;

  $("#checkout").hidden = cart.length === 0;

  $("#clear-cart").disabled = cart.length === 0;

  console.log(
    "Итоговая стоимость корзины:",
    formatPrice(calculateTotal())
  );
}

function initCart() {
  const clear = $("#clear-cart");

  if (clear) {
    clear.addEventListener("click", () => {
      cart = [];

      saveCart();

      renderCart();

      console.log("Корзина очищена");
    });
  }

  const promoForm = $("#promo-form");

  if (promoForm) {
    const input = $("#promo");
    const message = $("#promo-message");

    if (promoApplied) {
      input.value = "SWIM10";

      message.textContent = "Скидка 10% активна.";
    }

    promoForm.addEventListener("submit", event => {
      event.preventDefault();

      promoApplied =
        input.value.trim().toUpperCase() === "SWIM10";

      writeStorage(PROMO_KEY, promoApplied);

      message.textContent = promoApplied
        ? "Промокод применён. Скидка 10%."
        : "Промокод недействителен.";

      console.log(
        promoApplied
          ? "Промокод успешно применён"
          : "Неверный промокод"
      );

      renderCart();
    });
  }

  renderCart();
}

// =====================================
// ДЕЛЕГИРОВАНИЕ СОБЫТИЙ
// =====================================

document.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");

  if (!button || button.disabled) return;

  const added = addToCart(
    Number(button.dataset.add)
  );

  button.textContent = added
    ? "Добавлено ✓"
    : "Достигнут лимит";

  setTimeout(() => {
    button.textContent = "В корзину";
  }, 1200);
});

// =====================================
// СТРАНИЦА ТОВАРА
// =====================================

function initProductPage() {
  const card = $("#product-details");

  if (!card) return;

  const params = new URLSearchParams(location.search);

  const id = Number(params.get("id") || 1);

  const product = getProduct(id);

  if (!product) {
    $("#product-title").textContent =
      "Товар не найден";

    $("#product-description").textContent =
      "Вернитесь в каталог и выберите товар.";

    $("#product-price").hidden = true;
    $("#product-badge").hidden = true;
    $("#product-order").hidden = true;
    $("#product-add").hidden = true;

    const table = $(".product-table");

    if (table) {
      table.hidden = true;
    }

    return;
  }

  document.title =
    product.title + " – Учебный интернет-магазин";

  $("#product-title").textContent =
    product.title;

  $("#product-breadcrumb").textContent =
    product.title;

  if (product.id !== 1) {
    $("#product-description").textContent =
      product.description;
  }

  $("#product-price").textContent =
    "Цена: " + formatPrice(product.price);

  $("#product-table-price").textContent =
    formatPrice(product.price);

  $("#product-category").textContent =
    product.category;

  $("#product-stock").textContent =
    product.isAvailable
      ? "В наличии"
      : "Нет в наличии";

  $("#product-rating").textContent =
    product.rating;

  card.classList.toggle(
    "product-card--discount",
    product.discountPercent > 0
  );

  card.classList.toggle(
    "product-card--featured",
    product.isNew
  );

  const badge = $("#product-badge");

  badge.hidden =
    !product.isNew && product.discountPercent === 0;

  badge.textContent =
    product.isNew ? "Новинка" : "Скидка";

  badge.classList.toggle(
    "product-card__badge--new",
    product.isNew
  );

  $("#product-order").href =
    `order.html?id=${product.id}`;

  $("#product-order").hidden =
    !product.isAvailable;

  $("#product-add").dataset.add =
    product.id;

  $("#product-add").disabled =
    !product.isAvailable;

  console.log("Открыта страница товара:", product);
}

// =====================================
// МОДАЛЬНОЕ ОКНО
// =====================================

function initDialog() {
  const dialog = $("#order-dialog");

  if (!dialog) return;

  const selected = $("#selected-product");
  const close = $("#close-order-dialog");
  const topic = $("#order-topic");

  document.querySelectorAll("[data-product]")
    .forEach(button => {
      button.addEventListener("click", () => {
        selected.value = button.dataset.product;

        if (topic) {
          topic.value = "product";
        }

        const success = $("#success-message");

        if (success) {
          success.hidden = true;
        }

        dialog.showModal();

        console.log(
          "Открыто модальное окно:",
          selected.value
        );
      });
    });

  if (close) {
    close.addEventListener("click", () => {
      dialog.close();
    });
  }

  dialog.addEventListener("close", () => {
    console.log("Модальное окно закрыто");
  });

  dialog.addEventListener("click", event => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();

      const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;

      if (outside) {
        dialog.close();
      }
    }
  });
}

// =====================================
// СТРАНИЦА ЗАЯВКИ
// =====================================

function initOrderPage() {
  const summary = $("#order-summary");

  if (!summary) return;

  const params = new URLSearchParams(location.search);

  const product = getProduct(
    Number(params.get("id"))
  );

  if (params.get("cart") === "1" && cart.length) {
    const items = cart.map(item => {
      const p = getProduct(item.id);

      return p.title + " × " + item.quantity;
    });

    summary.textContent =
      "Ваш заказ: " +
      items.join(", ") +
      ". Итого: " +
      formatPrice(calculateTotal());

    summary.hidden = false;

    $("#page-topic").value = "product";

  } else if (product && product.isAvailable) {
    summary.textContent =
      "Выбранный товар: " +
      product.title +
      " — " +
      formatPrice(product.price);

    summary.hidden = false;

    $("#page-topic").value = "product";
  }
}

// =====================================
// ВАЛИДАЦИЯ ФОРМЫ
// =====================================

function validateField(field) {
  let error = "";

  const value = field.value.trim();

  if (field.required) {
    if (
      field.type === "checkbox" &&
      !field.checked
    ) {
      error = "Необходимо дать согласие.";

    } else if (
      field.type !== "checkbox" &&
      !value
    ) {
      error = "Заполните обязательное поле.";
    }
  }

  if (
    !error &&
    field.name === "name" &&
    value.length < 2
  ) {
    error = "Имя должно содержать минимум 2 символа.";
  }

  if (
    !error &&
    field.type === "email" &&
    field.validity.typeMismatch
  ) {
    error = "Введите корректный E-mail.";
  }

  if (
    !error &&
    field.name === "phone" &&
    value
  ) {
    const phonePattern =
      /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;

    if (!phonePattern.test(value)) {
      error = "Формат: +7 (900) 000-00-00";
    }
  }

  if (!error && !field.checkValidity()) {
    error = field.validationMessage;
  }

  let message = document.getElementById(
    field.id + "-error"
  );

  if (!message && field.id) {
    message = createElement(
      "small",
      "kr4-error"
    );

    message.id = field.id + "-error";

    const wrapper = field.closest(
      ".order-form__field"
    );

    if (wrapper) {
      wrapper.append(message);
    } else {
      field.after(message);
    }

    field.setAttribute(
      "aria-describedby",
      message.id
    );
  }

  if (message) {
    message.textContent = error;
  }

  if (error) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }

  return error === "";
}

function initValidation() {
  document.querySelectorAll(".order-form")
    .forEach(form => {
      form.noValidate = true;

      const fields = Array.from(form.elements)
        .filter(field =>
          field.willValidate &&
          ["INPUT", "SELECT", "TEXTAREA"]
            .includes(field.tagName)
        );

      fields.forEach(field => {
        field.addEventListener("blur", () => {
          validateField(field);
        });

        field.addEventListener("input", () => {
          if (
            field.getAttribute("aria-invalid") === "true"
          ) {
            validateField(field);
          }
        });

        field.addEventListener("change", () => {
          if (
            field.getAttribute("aria-invalid") === "true"
          ) {
            validateField(field);
          }
        });
      });

      form.addEventListener("submit", event => {
        event.preventDefault();

        const results = fields.map(validateField);

        if (results.includes(false)) {
          fields[results.indexOf(false)].focus();

          console.warn(
            "Форма содержит ошибки валидации"
          );

          return;
        }

        const name = form.elements.namedItem("name")
          ?.value.trim() || "";

        const status = $("#success-message");

        if (status) {
          status.textContent =
            `${name}, заявка успешно проверена! ` +
            "Это демонстрационная отправка.";

          status.hidden = false;
        }

        console.log(
          "Форма успешно прошла валидацию"
        );

        const params = new URLSearchParams(
          location.search
        );

        if (
          form.id === "page-order-form" &&
          params.get("cart") === "1" &&
          cart.length
        ) {
          cart = [];

          promoApplied = false;

          writeStorage(PROMO_KEY, false);

          saveCart();

          const summary = $("#order-summary");

          if (summary) {
            summary.hidden = true;
          }
        }

        form.reset();

        fields.forEach(field => {
          field.removeAttribute("aria-invalid");

          const error = document.getElementById(
            field.id + "-error"
          );

          if (error) {
            error.textContent = "";
          }
        });

        const dialog = form.closest("dialog");

        if (dialog && dialog.open) {
          dialog.close();
        }
      });
    });
}

// =====================================
// БЕЗОПАСНЫЙ ЗАПУСК ФУНКЦИЙ
// =====================================

function safeInit(name, callback) {
  try {
    callback();

    console.log(name + ": выполнено без ошибок");

  } catch (error) {
    console.error(
      "Ошибка в функции " + name + ":",
      error
    );
  }
}

// =====================================
// ЗАПУСК ПРОЕКТА
// =====================================

function initProject() {
  safeInit("Навигация", initNavigation);

  safeInit("Каталог", initCatalog);

  safeInit("Страница товара", initProductPage);

  safeInit("Страница заявки", initOrderPage);

  safeInit("Модальное окно", initDialog);

  safeInit("Валидация", initValidation);

  safeInit("Корзина", initCart);

  console.log("Инициализация ShopProject завершена");
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initProject
  );
} else {
  initProject();
}

// =====================================
// ПЕРЕКЛЮЧЕНИЕ ТОВАРОВ
// =====================================

function initProductSwitcher() {
  const card = document.querySelector("#product-details");

  if (!card || products.length === 0) return;

  const params = new URLSearchParams(location.search);
  const id = Number(params.get("id") || 1);

  const index = products.findIndex(
    product => product.id === id
  );

  if (index === -1) return;

  const product = products[index];

  // Обновление описания товара
  document.querySelector("#product-description")
    .textContent = product.description;

  // Создание блока навигации
  const navigation = document.createElement("section");

  navigation.className = "section";
  navigation.style.textAlign = "center";

  // Счётчик товаров
  const counter = document.createElement("p");

  counter.textContent =
    `Товар ${index + 1} из ${products.length}`;

  counter.style.fontWeight = "bold";
  counter.style.marginBottom = "15px";

  // Контейнер кнопок
  const buttons = document.createElement("div");

  buttons.style.display = "flex";
  buttons.style.justifyContent = "center";
  buttons.style.flexWrap = "wrap";
  buttons.style.gap = "15px";

  // Предыдущий товар
  const previous = document.createElement("a");

  previous.className = "button button--secondary";
  previous.textContent = "← Предыдущий товар";

  const previousIndex =
    (index - 1 + products.length) % products.length;

  previous.href =
    `product.html?id=${products[previousIndex].id}`;

  // Следующий товар
  const next = document.createElement("a");

  next.className = "button button--primary";
  next.textContent = "Следующий товар →";

  const nextIndex =
    (index + 1) % products.length;

  next.href =
    `product.html?id=${products[nextIndex].id}`;

  // Добавление элементов на страницу
  buttons.append(previous, next);

  navigation.append(counter, buttons);

  card.after(navigation);

  console.log(
    `Просматривается товар ${index + 1} из ${products.length}`
  );
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initProductSwitcher
  );
} else {
  initProductSwitcher();
}