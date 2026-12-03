import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const products = [
  { id: 'headphones', name: 'Wireless Headphones', price: 59.99 },
  { id: 'watch', name: 'Smart Watch', price: 89.99 },
  { id: 'shoes', name: 'Running Shoes', price: 74.99 },
  { id: 'backpack', name: 'Backpack', price: 45 },
  { id: 'sunglasses', name: 'Sunglasses', price: 29.99 },
  { id: 'lamp', name: 'Desk Lamp', price: 22.5 },
];

async function main() {
  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: { name: product.name, price: product.price },
      create: product,
    });
  }

  await prisma.cart.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default' },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
