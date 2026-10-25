const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = __dirname;
const dataPath = path.join(root, "store.json");
const port = Number(process.env.PORT) || 3000;
const products = [
  { id: "headphones", name: "Wireless Headphones", price: 59.99 },
  { id: "watch", name: "Smart Watch", price: 89.99 },
  { id: "shoes", name: "Running Shoes", price: 74.99 },
  { id: "backpack", name: "Backpack", price: 45 },
  { id: "sunglasses", name: "Sunglasses", price: 29.99 },
  { id: "lamp", name: "Desk Lamp", price: 22.5 }
];

function readStore() {
  if (!fs.existsSync(dataPath)) {
    return { users: [], carts: {}, orders: [] };
  }
  return JSON.parse(fs.readFileSync(dataPath, "utf8"));
}

function writeStore(store) {
  fs.writeFileSync(dataPath, JSON.stringify(store, null, 2));
}

function send(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(payload));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", chunk => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        reject(new Error("Request body is too large"));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    request.on("error", reject);
  });
}

function serveFile(request, response, pathname) {
  const requestedPath = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
  const filePath = path.resolve(root, `.${requestedPath}`);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500);
      response.end(error.code === "ENOENT" ? "Not found" : "Unable to read file");
      return;
    }
    const contentType = filePath.endsWith(".html")
      ? "text/html"
      : filePath.endsWith(".js")
        ? "text/javascript"
        : "application/octet-stream";
    response.writeHead(200, { "Content-Type": contentType });
    response.end(content);
  });
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const route = `${request.method} ${url.pathname}`;

  try {
    if (route === "GET /api/index") {
      send(response, 200, products);
      return;
    }

    if (route === "POST /api/signup") {
      const { name, email, password } = await readBody(request);
      if (!name || !email || !password || password.length < 8) {
        send(response, 400, { error: "Name, email, and a password of at least 8 characters are required" });
        return;
      }
      const store = readStore();
      const normalizedEmail = email.trim().toLowerCase();
      if (store.users.some(user => user.email === normalizedEmail)) {
        send(response, 409, { error: "An account with this email already exists" });
        return;
      }
      const salt = crypto.randomBytes(16).toString("hex");
      const passwordHash = crypto.scryptSync(password, salt, 64).toString("hex");
      store.users.push({ name: name.trim(), email: normalizedEmail, salt, passwordHash });
      writeStore(store);
      send(response, 201, { message: "Account created" });
      return;
    }

    if (route === "POST /api/login") {
      const { email, password } = await readBody(request);
      const store = readStore();
      const user = store.users.find(item => item.email === String(email || "").trim().toLowerCase());
      if (!user || !password) {
        send(response, 401, { error: "Invalid email or password" });
        return;
      }
      const passwordHash = crypto.scryptSync(password, user.salt, 64).toString("hex");
      if (!crypto.timingSafeEqual(Buffer.from(passwordHash, "hex"), Buffer.from(user.passwordHash, "hex"))) {
        send(response, 401, { error: "Invalid email or password" });
        return;
      }
      send(response, 200, { message: "Logged in", name: user.name });
      return;
    }

    if (url.pathname === "/api/cart" && request.method === "GET") {
      const store = readStore();
      send(response, 200, store.carts.default || []);
      return;
    }

    if (route === "POST /api/cart") {
      const { productId } = await readBody(request);
      const product = products.find(item => item.id === productId);
      if (!product) {
        send(response, 404, { error: "Product not found" });
        return;
      }
      const store = readStore();
      const cart = store.carts.default || [];
      const item = cart.find(entry => entry.productId === productId);
      if (item) {
        item.quantity += 1;
      } else {
        cart.push({ productId, quantity: 1 });
      }
      store.carts.default = cart;
      writeStore(store);
      send(response, 200, cart);
      return;
    }

    if (route === "PATCH /api/cart") {
      const { productId, quantity } = await readBody(request);
      if (!Number.isInteger(quantity) || quantity < 1) {
        send(response, 400, { error: "Quantity must be a positive integer" });
        return;
      }
      const store = readStore();
      const item = (store.carts.default || []).find(entry => entry.productId === productId);
      if (!item) {
        send(response, 404, { error: "Cart item not found" });
        return;
      }
      item.quantity = quantity;
      writeStore(store);
      send(response, 200, store.carts.default);
      return;
    }

    if (url.pathname.startsWith("/api/cart/") && request.method === "DELETE") {
      const productId = decodeURIComponent(url.pathname.slice("/api/cart/".length));
      const store = readStore();
      store.carts.default = (store.carts.default || []).filter(item => item.productId !== productId);
      writeStore(store);
      send(response, 200, store.carts.default);
      return;
    }

    if (route === "POST /api/checkout") {
      const { name, address, city, postalCode } = await readBody(request);
      if (!name || !address || !city || !postalCode) {
        send(response, 400, { error: "Complete all shipping details" });
        return;
      }
      const store = readStore();
      const cart = store.carts.default || [];
      if (!cart.length) {
        send(response, 400, { error: "Your cart is empty" });
        return;
      }
      const items = cart.map(item => {
        const product = products.find(entry => entry.id === item.productId);
        return { ...product, quantity: item.quantity };
      });
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const order = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        shipping: { name, address, city, postalCode },
        items,
        subtotal: Number(subtotal.toFixed(2)),
        shippingCost: 5,
        total: Number((subtotal + 5).toFixed(2))
      };
      store.orders.push(order);
      store.carts.default = [];
      writeStore(store);
      send(response, 201, { message: "Order placed", orderId: order.id });
      return;
    }

    if (url.pathname.startsWith("/api/")) {
      send(response, 404, { error: "API endpoint not found" });
      return;
    }

    serveFile(request, response, url.pathname);
  } catch (error) {
    console.error(error);
    if (!response.headersSent) {
      send(response, 500, { error: error.message || "Server error" });
    }
  }
});

server.listen(port, () => {
  console.log(`ShopEase running at http://localhost:${port}`);
});
