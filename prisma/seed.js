import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const categories = [
  { name: "Laptops", slug: "laptops", description: "Portátiles para trabajo, estudio y gaming.", imageUrl: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80" },
  { name: "Computadoras", slug: "computadoras", description: "PC de escritorio y estaciones de trabajo.", imageUrl: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800&q=80" },
  { name: "Celulares", slug: "celulares", description: "Smartphones de última generación.", imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80" },
  { name: "Tablets", slug: "tablets", description: "Tablets para productividad y entretenimiento.", imageUrl: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80" },
  { name: "Monitores", slug: "monitores", description: "Monitores para oficina, diseño y gaming.", imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80" },
  { name: "Teclados", slug: "teclados", description: "Teclados mecánicos y de oficina.", imageUrl: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&q=80" },
  { name: "Mouse", slug: "mouse", description: "Mouse ergonómicos y gamer.", imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80" },
  { name: "Audífonos", slug: "audifonos", description: "Audio inmersivo para trabajo y juegos.", imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80" },
  { name: "Componentes de PC", slug: "componentes-pc", description: "Componentes para armar y mejorar tu PC.", imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80" },
  { name: "Accesorios electrónicos", slug: "accesorios-electronicos", description: "Accesorios esenciales para tus dispositivos.", imageUrl: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&q=80" },
  { name: "Smartwatch", slug: "smartwatch", description: "Relojes inteligentes para tu estilo de vida.", imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80" },
  { name: "Productos gamer", slug: "productos-gamer", description: "Equipamiento para gamers exigentes.", imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80" },
];

const brands = ["ASUS","Lenovo","HP","Dell","Samsung","Apple","Logitech","Razer","MSI","Kingston"].map(name => ({
  name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g,"-")
}));

const demoProducts = [
  { name:"Laptop ASUS Vivobook 15", cat:"laptops", brand:"ASUS", price:2899, discount:2599, stock:12, sku:"ASU-VIVO15", featured:true, img:"https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&q=80", desc:"Laptop versátil para estudio y trabajo con excelente rendimiento.", specs:[["Procesador","Intel Core i5"],["RAM","16 GB"],["Almacenamiento","512 GB SSD"],["Pantalla","15.6\" FHD"]]},
  { name:"Laptop Lenovo IdeaPad 5", cat:"laptops", brand:"Lenovo", price:3199, discount:null, stock:8, sku:"LEN-IP5", featured:true, img:"https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=900&q=80", desc:"Portátil equilibrado con diseño moderno y batería duradera.", specs:[["Procesador","AMD Ryzen 7"],["RAM","16 GB"],["SSD","512 GB"]]},
  { name:"PC HP Pavilion Desktop", cat:"computadoras", brand:"HP", price:3599, discount:3299, stock:6, sku:"HP-PAVDT", featured:false, img:"https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=900&q=80", desc:"Computadora de escritorio confiable para hogar y oficina.", specs:[["Procesador","Intel Core i5"],["RAM","16 GB"],["Almacenamiento","1 TB SSD"]]},
  { name:"Samsung Galaxy S24", cat:"celulares", brand:"Samsung", price:3999, discount:3699, stock:15, sku:"SAM-S24", featured:true, img:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&q=80", desc:"Smartphone premium con cámara avanzada y gran rendimiento.", specs:[["Pantalla","6.2\" AMOLED"],["RAM","8 GB"],["Almacenamiento","256 GB"]]},
  { name:"iPhone 15", cat:"celulares", brand:"Apple", price:4299, discount:null, stock:10, sku:"APL-IP15", featured:true, img:"https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=900&q=80", desc:"Experiencia Apple con rendimiento fluido y gran cámara.", specs:[["Pantalla","6.1\" OLED"],["Almacenamiento","128 GB"]]},
  { name:"Tablet Samsung Galaxy Tab S9", cat:"tablets", brand:"Samsung", price:2899, discount:2699, stock:7, sku:"SAM-TABS9", featured:false, img:"https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=900&q=80", desc:"Tablet premium para productividad y entretenimiento.", specs:[["Pantalla","11\""],["RAM","8 GB"]]},
  { name:"Monitor Dell 27 FHD", cat:"monitores", brand:"Dell", price:899, discount:799, stock:20, sku:"DEL-M27", featured:true, img:"https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=900&q=80", desc:"Monitor Full HD con colores nítidos para trabajo diario.", specs:[["Tamaño","27 pulgadas"],["Resolución","1920x1080"],["Tasa","75Hz"]]},
  { name:"Teclado Logitech MX Keys", cat:"teclados", brand:"Logitech", price:499, discount:null, stock:18, sku:"LOG-MXK", featured:false, img:"https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=900&q=80", desc:"Teclado inalámbrico premium para productividad.", specs:[["Conectividad","Bluetooth / USB"],["Retroiluminación","Sí"]]},
  { name:"Mouse Logitech MX Master 3S", cat:"mouse", brand:"Logitech", price:429, discount:389, stock:25, sku:"LOG-MXM3S", featured:true, img:"https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=900&q=80", desc:"Mouse ergonómico de alto rendimiento.", specs:[["DPI","8000"],["Conectividad","Bluetooth"]]},
  { name:"Audífonos Razer BlackShark V2", cat:"audifonos", brand:"Razer", price:399, discount:349, stock:14, sku:"RAZ-BSV2", featured:true, img:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=80", desc:"Audífonos gamer con sonido envolvente y micrófono claro.", specs:[["Tipo","Over-ear"],["Conectividad","Cable 3.5mm"]]},
  { name:"SSD Kingston NV2 1TB", cat:"componentes-pc", brand:"Kingston", price:299, discount:259, stock:30, sku:"KIN-NV2-1TB", featured:false, img:"https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=900&q=80", desc:"Almacenamiento NVMe rápido para mejorar tu PC.", specs:[["Capacidad","1 TB"],["Interfaz","NVMe PCIe 4.0"]]},
  { name:"Cargador USB-C 65W", cat:"accesorios-electronicos", brand:"Samsung", price:149, discount:129, stock:40, sku:"SAM-65W", featured:false, img:"https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=900&q=80", desc:"Cargador rápido compatible con laptops y celulares.", specs:[["Potencia","65W"],["Puerto","USB-C"]]},
  { name:"Apple Watch SE", cat:"smartwatch", brand:"Apple", price:1299, discount:1199, stock:9, sku:"APL-WSE", featured:true, img:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80", desc:"Smartwatch elegante con funciones de salud y fitness.", specs:[["Pantalla","Retina"],["Resistencia","Agua"]]},
  { name:"MSI GeForce RTX Gaming PC Peripheral Bundle", cat:"productos-gamer", brand:"MSI", price:799, discount:699, stock:11, sku:"MSI-GMB", featured:true, img:"https://images.unsplash.com/photo-1542751371-adc38448a05e?w=900&q=80", desc:"Kit gamer para mejorar tu setup con estilo y rendimiento.", specs:[["Incluye","Accesorios gamer"],["Compatibilidad","PC"]]},
];

const demoCustomers = [
  { firstName: "Lucía",  lastName: "Fernández Ramos", email: "lucia.fernandez@demo.electrostore.pe", phone: "987654321", password: "Cliente123*", isActive: true,  createdAt: new Date("2026-01-15T10:00:00.000Z") },
  { firstName: "Carlos", lastName: "Mendoza Torres",  email: "carlos.mendoza@demo.electrostore.pe",  phone: "912345678", password: "Cliente123*", isActive: true,  createdAt: new Date("2026-02-03T14:30:00.000Z") },
  { firstName: "María",  lastName: "Quispe Huamán",   email: "maria.quispe@demo.electrostore.pe",    phone: "956781234", password: "Cliente123*", isActive: false, createdAt: new Date("2026-02-20T09:15:00.000Z") },
  { firstName: "Jorge",  lastName: "Salazar Rojas",   email: "jorge.salazar@demo.electrostore.pe",   phone: "934567812", password: "Cliente123*", isActive: true,  createdAt: new Date("2026-03-05T16:45:00.000Z") },
  { firstName: "Ana",    lastName: "Castillo Vega",   email: "ana.castillo@demo.electrostore.pe",    phone: "945612378", password: "Cliente123*", isActive: true,  createdAt: new Date("2026-03-18T11:20:00.000Z") },
];

async function verificarConexion() {
  const url = process.env.DATABASE_URL || "";
  if (!url || url.includes("TU_CADENA") || url.includes("johndoe:randompassword@localhost")) {
    throw new Error("DATABASE_URL no configurada o es placeholder. Configura la conexión real de Neon antes de ejecutar el seed.");
  }
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
  console.log("✅ Conexión a Neon/PostgreSQL verificada.");
}

async function main() {
  console.log("Seeding ElectroStore-Neon...");
  await verificarConexion();

  await prisma.role.upsert({ where: { name: "ADMIN" }, update: {}, create: { name: "ADMIN", description: "Administrador" } });
  await prisma.role.upsert({ where: { name: "CUSTOMER" }, update: {}, create: { name: "CUSTOMER", description: "Cliente" } });

  for (const c of categories) await prisma.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  for (const b of brands) await prisma.brand.upsert({ where: { slug: b.slug }, update: b, create: b });

  for (const p of demoProducts) {
    const category = await prisma.category.findUnique({ where: { slug: p.cat } });
    const brand = await prisma.brand.findUnique({ where: { slug: p.brand.toLowerCase().replace(/[^a-z0-9]+/g,"-") } });
    if (!category || !brand) continue;
    const slug = p.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: { name:p.name, description:p.desc, price:p.price, discountPrice:p.discount, stock:p.stock, isFeatured:p.featured, isActive:true, categoryId:category.id, brandId:brand.id },
      create: {
        name:p.name, slug, description:p.desc, price:p.price, discountPrice:p.discount, stock:p.stock, sku:p.sku, isFeatured:p.featured, isActive:true,
        categoryId:category.id, brandId:brand.id,
        images: { create: [{ url: p.img, altText: p.name, isPrimary: true, sortOrder: 0 }] },
        specifications: { create: p.specs.map((s,i)=>({ key:s[0], value:s[1], sortOrder:i })) },
      }
    });
  }

  // Clientes ficticios de prueba (idempotente: upsert por email; no duplica ni elimina existentes)
  const customerRole = await prisma.role.findUnique({ where: { name: "CUSTOMER" } });
  for (const c of demoCustomers) {
    const passwordHash = await bcrypt.hash(c.password, 12);
    await prisma.user.upsert({
      where: { email: c.email.toLowerCase() },
      update: {
        firstName: c.firstName,
        lastName: c.lastName,
        phone: c.phone,
        isActive: c.isActive,
        roleId: customerRole.id,
      },
      create: {
        firstName: c.firstName,
        lastName: c.lastName,
        email: c.email.toLowerCase(),
        phone: c.phone,
        passwordHash,
        isActive: c.isActive,
        roleId: customerRole.id,
        createdAt: c.createdAt,
        cart: { create: {} },
      },
    });
    console.log(`Cliente asegurado: ${c.email}`);
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const adminRole = await prisma.role.findUnique({ where: { name: "ADMIN" } });
    const hash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.upsert({
      where: { email: adminEmail.toLowerCase() },
      update: { roleId: adminRole.id, passwordHash: hash },
      create: { firstName: "Admin", lastName: "ElectroStore", email: adminEmail.toLowerCase(), passwordHash: hash, roleId: adminRole.id },
    });
    console.log("Admin user ensured for", adminEmail);
  } else {
    console.log("ADMIN_EMAIL/ADMIN_PASSWORD not set - skipping admin user creation (no default credentials).");
  }

  console.log("Seed completed.");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
