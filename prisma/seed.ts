import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Gender } from "@prisma/client";
import bcrypt from "bcryptjs";
import pg from "pg";
import "dotenv/config";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const testUsers = [
  {
    email: "anna@example.com",
    password: "password123",
    name: "Анна",
    age: 25,
    gender: Gender.FEMALE,
    city: "Москва",
    bio: "Люблю путешествия, йогу и хорошие книги. Ищу интересного собеседника для прогулок и кофе.",
    interests: ["Путешествия", "Йога", "Книги", "Кофе"],
    avatar: "/uploads/seed-anna.svg",
  },
  {
    email: "dmitry@example.com",
    password: "password123",
    name: "Дмитрий",
    age: 28,
    gender: Gender.MALE,
    city: "Санкт-Петербург",
    bio: "Программист, увлекаюсь фотографией и велоспортом. Открыт к новым знакомствам.",
    interests: ["Фотография", "Велоспорт", "IT", "Музыка"],
    avatar: "/uploads/seed-dmitry.svg",
  },
  {
    email: "elena@example.com",
    password: "password123",
    name: "Елена",
    age: 23,
    gender: Gender.FEMALE,
    city: "Казань",
    bio: "Студентка, обожаю танцы и кино. Мечтаю увидеть весь мир.",
    interests: ["Танцы", "Кино", "Путешествия", "Искусство"],
    avatar: "/uploads/seed-elena.svg",
  },
  {
    email: "alex@example.com",
    password: "password123",
    name: "Александр",
    age: 30,
    gender: Gender.MALE,
    city: "Москва",
    bio: "Предприниматель, ценю честность и юмор. Люблю активный отдых.",
    interests: ["Бизнес", "Спорт", "Горы", "Готовка"],
    avatar: "/uploads/seed-alex.svg",
  },
  {
    email: "maria@example.com",
    password: "password123",
    name: "Мария",
    age: 27,
    gender: Gender.FEMALE,
    city: "Новосибирск",
    bio: "Врач, в свободное время рисую и играю на гитаре.",
    interests: ["Медицина", "Рисование", "Гитара", "Природа"],
    avatar: "/uploads/seed-maria.svg",
  },
  {
    email: "ivan@example.com",
    password: "password123",
    name: "Иван",
    age: 26,
    gender: Gender.MALE,
    city: "Екатеринбург",
    bio: "Инженер, фанат настольных игр и научной фантастики.",
    interests: ["Настолки", "Sci-Fi", "Наука", "Пиво"],
    avatar: "/uploads/seed-ivan.svg",
  },
];

async function main() {
  console.log("Seeding database...");

  await prisma.message.deleteMany();
  await prisma.match.deleteMany();
  await prisma.like.deleteMany();
  await prisma.skip.deleteMany();
  await prisma.photo.deleteMany();
  await prisma.user.deleteMany();

  const createdUsers = [];

  for (const userData of testUsers) {
    const passwordHash = await bcrypt.hash(userData.password, 12);
    const { password: _, avatar, ...data } = userData;

    const user = await prisma.user.create({
      data: {
        ...data,
        passwordHash,
        avatar,
        photos: {
          create: { url: avatar },
        },
      },
    });

    createdUsers.push(user);
    console.log(`  Created user: ${user.name} (${user.email})`);
  }

  await prisma.like.create({
    data: {
      fromUserId: createdUsers[0].id,
      toUserId: createdUsers[1].id,
    },
  });

  await prisma.like.create({
    data: {
      fromUserId: createdUsers[1].id,
      toUserId: createdUsers[0].id,
    },
  });

  const [u1, u2] = [createdUsers[0].id, createdUsers[1].id].sort();
  const match = await prisma.match.create({
    data: { user1Id: u1, user2Id: u2 },
  });

  await prisma.message.createMany({
    data: [
      {
        matchId: match.id,
        senderId: createdUsers[0].id,
        text: "Привет! Рада, что мы совпали 😊",
      },
      {
        matchId: match.id,
        senderId: createdUsers[1].id,
        text: "Привет, Анна! Тоже рад. Как дела?",
      },
    ],
  });

  console.log("\nSeed completed!");
  console.log("Test accounts (password: password123):");
  testUsers.forEach((u) => console.log(`  - ${u.email}`));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
