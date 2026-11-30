
const products = [
  {
    id: 1,
    title: "Стартовая шапка",
    category: "Аксессуары",
    price: 1000,
    description: "Стартовая шапка для соревнований.",
    image: "images/product-1.jpg",
    isAvailable: true,
    isPopular: true,
    isNew: false,
    discountPercent: 10,
    rating: 4.6
  },
  {
    id: 2,
    title: "Гидрошорты стартовые",
    category: "Одежда",
    price: 1500,
    description: "Гидрошорты для спринтерских дистанций.",
    image: "images/product-2.jpg",
    isAvailable: true,
    isPopular: true,
    isNew: true,
    discountPercent: 0,
    rating: 4.7
  },
  {
    id: 3,
    title: "Очки плавательные",
    category: "Аксессуары",
    price: 2000,
    description: "Очки для тренировок и соревнований.",
    image: "images/product-3.jpg",
    isAvailable: true,
    isPopular: true,
    isNew: false,
    discountPercent: 0,
    rating: 4.8
  },
  {
    id: 4,
    title: "Ласты",
    category: "Тренировки",
    price: 2400,
    description: "Ласты для тренировок в бассейне.",
    image: "images/product-4.jpg",
    isAvailable: true,
    isPopular: false,
    isNew: true,
    discountPercent: 0,
    rating: 4.9
  },
  {
    id: 5,
    title: "Доска для плавания",
    category: "Тренировки",
    price: 900,
    description: "Доска для тренировки ног.",
    image: "images/product-5.jpg",
    isAvailable: true,
    isPopular: false,
    isNew: false,
    discountPercent: 0,
    rating: 4.5
  },
  {
    id: 6,
    title: "Колобашка",
    category: "Тренировки",
    price: 850,
    description: "Инвентарь для тренировки рук.",
    image: "images/product-6.jpg",
    isAvailable: true,
    isPopular: false,
    isNew: false,
    discountPercent: 0,
    rating: 4.6
  },
  {
    id: 7,
    title: "Сумка для бассейна",
    category: "Аксессуары",
    price: 1800,
    description: "Спортивная сумка для вещей.",
    image: "images/product-7.jpg",
    isAvailable: true,
    isPopular: false,
    isNew: true,
    discountPercent: 0,
    rating: 4.7
  },
  {
    id: 8,
    title: "Спортивный купальник",
    category: "Одежда",
    price: 3200,
    description: "Купальник для тренировок.",
    image: "images/product-8.jpg",
    isAvailable: true,
    isPopular: false,
    isNew: false,
    discountPercent: 10,
    rating: 4.8
  },
  {
    id: 9,
    title: "Трубка для плавания",
    category: "Тренировки",
    price: 2100,
    description: "Трубка для спортивного плавания.",
    image: "images/product-9.jpg",
    isAvailable: false,
    isPopular: false,
    isNew: false,
    discountPercent: 0,
    rating: 4.9
  },
  {
    id: 10,
    title: "Полотенце",
    category: "Аксессуары",
    price: 700,
    description: "Полотенце для бассейна.",
    image: "images/product-10.jpg",
    isAvailable: true,
    isPopular: false,
    isNew: false,
    discountPercent: 0,
    rating: 4.5
  }
];

// Цена хранится с учётом скидки.
// Исходные цены первых трёх товаров сохранены.

function formatPrice(price) {
  return price.toLocaleString("ru-RU", {
    maximumFractionDigits: 2
  }) + " руб.";
}

function getOriginalPrice(product) {
  return Math.round(
    product.price / (1 - product.discountPercent / 100)
  );
}

function searchProducts(items, query) {
  return items.filter(product =>
    product.title.toLowerCase().includes(
      query.trim().toLowerCase()
    )
  );
}

function filterProducts(items, category) {
  if (category === "all") {
    return items;
  }

  return items.filter(product =>
    product.category === category
  );
}

function sortProducts(items, type) {
  const result = [...items];

  switch (type) {
    case "asc":
      result.sort((a, b) => a.price - b.price);
      break;

    case "desc":
      result.sort((a, b) => b.price - a.price);
      break;

    case "title":
      result.sort((a, b) =>
        a.title.localeCompare(b.title, "ru")
      );
      break;

    case "rating":
      result.sort((a, b) => b.rating - a.rating);
      break;
  }

  return result;
}

function averagePrice(items) {
  if (!items.length) {
    return 0;
  }

  return items.reduce(
    (sum, product) => sum + product.price, 0
  ) / items.length;
}
