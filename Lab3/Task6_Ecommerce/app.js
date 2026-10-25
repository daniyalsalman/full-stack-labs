async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Request failed");
  }
  return result;
}

function showMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("text-danger", isError);
  element.classList.toggle("text-success", !isError);
}

async function loadCart() {
  const items = await api("/api/cart");
  const products = await api("/api/index");
  const tbody = document.querySelector("#cart-items");
  if (!tbody) return items;

  tbody.replaceChildren();
  let subtotal = 0;
  for (const item of items) {
    const product = products.find(entry => entry.id === item.productId);
    if (!product) continue;
    const itemSubtotal = product.price * item.quantity;
    subtotal += itemSubtotal;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${product.name}</td>
      <td>$${product.price.toFixed(2)}</td>
      <td><input class="form-control cart-quantity" style="width:80px" type="number" min="1" step="1" value="${item.quantity}" data-product-id="${product.id}"></td>
      <td>$${itemSubtotal.toFixed(2)}</td>
      <td><button class="btn btn-outline-dark btn-sm remove-item" type="button" data-product-id="${product.id}">Remove</button></td>
    `;
    tbody.append(row);
  }
  const shipping = items.length ? 5 : 0;
  document.querySelector("#cart-shipping").textContent = `$${shipping.toFixed(2)}`;
  document.querySelector("#cart-subtotal").textContent = `$${subtotal.toFixed(2)}`;
  document.querySelector("#cart-total").textContent = `$${(subtotal + shipping).toFixed(2)}`;
  return items;
}

async function loadProducts() {
  const products = await api("/api/index");
  const forms = document.querySelectorAll("#products form");
  forms.forEach((form, index) => {
    if (products[index]) form.dataset.productId = products[index].id;
  });
}

async function loadCheckoutSummary() {
  const items = await api("/api/cart");
  const products = await api("/api/index");
  const summary = document.querySelector("#checkout-items");
  if (!summary) return;
  summary.replaceChildren();
  let subtotal = 0;
  for (const item of items) {
    const product = products.find(entry => entry.id === item.productId);
    if (!product) continue;
    const amount = product.price * item.quantity;
    subtotal += amount;
    const line = document.createElement("div");
    line.className = "d-flex justify-content-between mb-2";
    line.innerHTML = `<span>${product.name} &times; ${item.quantity}</span><span>$${amount.toFixed(2)}</span>`;
    summary.append(line);
  }
  const shipping = items.length ? 5 : 0;
  document.querySelector("#checkout-shipping").textContent = `$${shipping.toFixed(2)}`;
  document.querySelector("#checkout-total").textContent = `$${(subtotal + shipping).toFixed(2)}`;
}

document.addEventListener("DOMContentLoaded", async () => {
  const page = location.pathname.split("/").pop();
  try {
    if (page === "index.html" || page === "") {
      await loadProducts();
    }
    if (page === "cart.html") {
      await loadCart();
    }
    if (page === "checkout.html") {
      await loadCheckoutSummary();
    }
  } catch (error) {
    const message = document.querySelector("#api-message");
    if (message) showMessage(message, error.message, true);
  }

  document.querySelectorAll("#products form").forEach(form => {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      try {
        await api("/api/cart", {
          method: "POST",
          body: JSON.stringify({ productId: form.dataset.productId })
        });
        location.href = "cart.html";
      } catch (error) {
        const message = document.querySelector("#api-message");
        if (message) showMessage(message, error.message, true);
      }
    });
  });

  const loginForm = document.querySelector("#login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async event => {
      event.preventDefault();
      const message = document.querySelector("#api-message");
      try {
        const result = await api("/api/login", {
          method: "POST",
          body: JSON.stringify({
            email: loginForm.elements.email.value,
            password: loginForm.elements.password.value
          })
        });
        showMessage(message, `${result.message}, ${result.name}`);
      } catch (error) {
        showMessage(message, error.message, true);
      }
    });
  }

  const signupForm = document.querySelector("#signup-form");
  if (signupForm) {
    signupForm.addEventListener("submit", async event => {
      event.preventDefault();
      const message = document.querySelector("#api-message");
      const password = signupForm.elements.password.value;
      if (password !== signupForm.elements.confirmPassword.value) {
        showMessage(message, "Passwords do not match", true);
        return;
      }
      try {
        const result = await api("/api/signup", {
          method: "POST",
          body: JSON.stringify({
            name: signupForm.elements.name.value,
            email: signupForm.elements.email.value,
            password
          })
        });
        showMessage(message, `${result.message}. You can now log in.`);
      } catch (error) {
        showMessage(message, error.message, true);
      }
    });
  }

  const cartItems = document.querySelector("#cart-items");
  if (cartItems) {
    cartItems.addEventListener("change", async event => {
      if (!event.target.matches(".cart-quantity")) return;
      try {
        await api("/api/cart", {
          method: "PATCH",
          body: JSON.stringify({
            productId: event.target.dataset.productId,
            quantity: Number(event.target.value)
          })
        });
        await loadCart();
      } catch (error) {
        const message = document.querySelector("#api-message");
        if (message) showMessage(message, error.message, true);
      }
    });
    cartItems.addEventListener("click", async event => {
      const button = event.target.closest(".remove-item");
      if (!button) return;
      try {
        await api(`/api/cart/${encodeURIComponent(button.dataset.productId)}`, { method: "DELETE" });
        await loadCart();
      } catch (error) {
        const message = document.querySelector("#api-message");
        if (message) showMessage(message, error.message, true);
      }
    });
  }

  const checkoutForm = document.querySelector("#checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async event => {
      event.preventDefault();
      const message = document.querySelector("#api-message");
      try {
        const result = await api("/api/checkout", {
          method: "POST",
          body: JSON.stringify({
            name: checkoutForm.elements.name.value,
            address: checkoutForm.elements.address.value,
            city: checkoutForm.elements.city.value,
            postalCode: checkoutForm.elements.postalCode.value
          })
        });
        showMessage(message, `${result.message}. Order ${result.orderId}`);
        checkoutForm.reset();
        await loadCheckoutSummary();
      } catch (error) {
        showMessage(message, error.message, true);
      }
    });
  }
});
