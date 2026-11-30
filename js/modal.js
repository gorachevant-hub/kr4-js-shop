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