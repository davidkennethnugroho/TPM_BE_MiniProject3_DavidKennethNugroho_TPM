const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  const userDavid = await prisma.user.upsert({
    where: { email: 'david@cinevault.local' },
    update: {},
    create: {
      email: 'david@cinevault.local',
      password: hashedPassword
    }
  });

  const userBudi = await prisma.user.upsert({
    where: { email: 'budi@cinevault.local' },
    update: {},
    create: {
      email: 'budi@cinevault.local',
      password: hashedPassword
    }
  });

  const categoryNames = ['Anime', 'Movie', 'Drama'];
  const categoryMap = {};

  for (const name of categoryNames) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name }
    });
    categoryMap[name] = category.id;
  }

  const existingItemCount = await prisma.item.count();
  if (existingItemCount === 0) {
    await prisma.item.createMany({
      data: [
        { title: 'Frieren: Beyond Journey\'s End', genre: 'Fantasy', rating: 9.3, categoryId: categoryMap.Anime, userId: userDavid.id },
        { title: 'Steins;Gate', genre: 'Sci-Fi', rating: 9.1, categoryId: categoryMap.Anime, userId: userDavid.id },
        { title: 'Fullmetal Alchemist: Brotherhood', genre: 'Action', rating: 9.1, categoryId: categoryMap.Anime, userId: userDavid.id },
        { title: 'Attack on Titan', genre: 'Action', rating: 9.0, categoryId: categoryMap.Anime, userId: userDavid.id },
        { title: 'Vinland Saga', genre: 'Adventure', rating: 8.8, categoryId: categoryMap.Anime, userId: userDavid.id },
        { title: 'Mob Psycho 100', genre: 'Comedy', rating: 8.6, categoryId: categoryMap.Anime, userId: userBudi.id },
        { title: 'Oshi no Ko', genre: 'Drama', rating: 8.5, categoryId: categoryMap.Anime, userId: userBudi.id },
        { title: 'Interstellar', genre: 'Sci-Fi', rating: 8.7, categoryId: categoryMap.Movie, userId: userDavid.id },
        { title: 'Inception', genre: 'Thriller', rating: 8.8, categoryId: categoryMap.Movie, userId: userDavid.id },
        { title: 'The Dark Knight', genre: 'Action', rating: 9.0, categoryId: categoryMap.Movie, userId: userDavid.id },
        { title: 'Spirited Away', genre: 'Fantasy', rating: 8.6, categoryId: categoryMap.Movie, userId: userDavid.id },
        { title: 'Parasite', genre: 'Thriller', rating: 8.5, categoryId: categoryMap.Movie, userId: userDavid.id },
        { title: 'Whiplash', genre: 'Drama', rating: 8.5, categoryId: categoryMap.Movie, userId: userBudi.id },
        { title: 'Dune: Part Two', genre: 'Sci-Fi', rating: 8.6, categoryId: categoryMap.Movie, userId: userBudi.id },
        { title: 'Breaking Bad', genre: 'Crime', rating: 9.5, categoryId: categoryMap.Drama, userId: userDavid.id },
        { title: 'Better Call Saul', genre: 'Crime', rating: 9.0, categoryId: categoryMap.Drama, userId: userDavid.id },
        { title: 'The Glory', genre: 'Thriller', rating: 8.4, categoryId: categoryMap.Drama, userId: userDavid.id },
        { title: 'My Mister', genre: 'Slice of Life', rating: 9.1, categoryId: categoryMap.Drama, userId: userDavid.id },
        { title: 'Signal', genre: 'Mystery', rating: 8.6, categoryId: categoryMap.Drama, userId: userDavid.id },
        { title: 'Moving', genre: 'Action', rating: 8.5, categoryId: categoryMap.Drama, userId: userBudi.id },
        { title: 'Hospital Playlist', genre: 'Slice of Life', rating: 8.8, categoryId: categoryMap.Drama, userId: userBudi.id }
      ]
    });
  }

  console.log('Seed CineVault selesai.');
}

main()
  .catch((err) => {
    console.error('Seed gagal:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
