import { supabase } from './supabase';

const SAMPLE_BOOKS = [
  {
    title: "The Midnight Library",
    author: "Matt Haig",
    description: "Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived.",
    genre: "Fiction",
    price: 14.99,
    cover_image: "https://picsum.photos/seed/midnight/400/600",
    rating: 4.5,
    trending: true,
    new_release: false,
    editors_pick: true
  },
  {
    title: "Project Hail Mary",
    author: "Andy Weir",
    description: "Ryland Grace is the sole survivor on a desperate, last-chance mission—and if he fails, humanity and the earth itself will perish.",
    genre: "Science Fiction",
    price: 18.50,
    cover_image: "https://picsum.photos/seed/hailmary/400/600",
    rating: 4.8,
    trending: true,
    new_release: true,
    editors_pick: false
  },
  {
    title: "The Silent Patient",
    author: "Alex Michaelides",
    description: "Alicia Berenson’s life is seemingly perfect. A famous painter married to an in-demand fashion photographer, she lives in a grand house with big windows overlooking a park in one of London’s most desirable areas.",
    genre: "Thriller",
    price: 12.99,
    cover_image: "https://picsum.photos/seed/silent/400/600",
    rating: 4.2,
    trending: false,
    new_release: false,
    editors_pick: true
  },
  {
    title: "Circe",
    author: "Madeline Miller",
    description: "In the house of Helios, god of the sun and mightiest of the Titans, a daughter is born. But Circe is a strange child—not powerful, like her father, nor viciously alluring like her mother.",
    genre: "Fantasy",
    price: 15.99,
    cover_image: "https://picsum.photos/seed/circe/400/600",
    rating: 4.7,
    trending: true,
    new_release: false,
    editors_pick: false
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    description: "No matter your goals, Atomic Habits offers a proven framework for improving—every day. James Clear, one of the world's leading experts on habit formation, reveals practical strategies that will teach you exactly how to form good habits, break bad ones, and master the tiny behaviors that lead to remarkable results.",
    genre: "Self-Development",
    price: 16.99,
    cover_image: "https://picsum.photos/seed/habits/400/600",
    rating: 4.9,
    trending: true,
    new_release: false,
    editors_pick: true
  }
];

export async function seedDatabase() {
  const { data: books, error: fetchError } = await supabase.from('books').select('id').limit(1);
  
  if (fetchError) {
    console.error('Error checking books table:', fetchError);
    return;
  }

  if (books && books.length === 0) {
    console.log('Seeding Supabase database with sample books...');
    const { error: seedError } = await supabase.from('books').insert(SAMPLE_BOOKS);
    if (seedError) {
      console.error('Error seeding books:', seedError);
    }
  }
}
