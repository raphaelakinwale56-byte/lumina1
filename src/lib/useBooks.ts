import { useState, useEffect } from 'react';
import { supabase } from './supabase';

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  genre: string;
  price: number;
  coverImage: string;
  rating?: number;
  trending?: boolean;
  newRelease?: boolean;
  editorsPick?: boolean;
}

export function useBooks(filters?: { genre?: string; trending?: boolean; newRelease?: boolean; editorsPick?: boolean }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let fetchBooks = async () => {
      setLoading(true);
      try {
        let query = supabase.from('books').select('*');

        if (filters?.genre) {
          query = query.eq('genre', filters.genre);
        }
        if (filters?.trending) {
          query = query.eq('trending', true);
        }
        if (filters?.newRelease) {
          query = query.eq('new_release', true);
        }
        if (filters?.editorsPick) {
          query = query.eq('editors_pick', true);
        }

        const { data, error } = await query;

        if (error) throw error;

        // Map snake_case to camelCase if needed, but here we'll just map the data
        const booksData = (data || []).map(item => ({
          id: item.id,
          title: item.title,
          author: item.author,
          description: item.description,
          genre: item.genre,
          price: item.price,
          coverImage: item.cover_image,
          rating: item.rating,
          trending: item.trending,
          newRelease: item.new_release,
          editorsPick: item.editors_pick
        } as Book));

        setBooks(booksData);
      } catch (error) {
        console.error('Supabase fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();

    // Setup real-time listener
    const channel = supabase
      .channel('books_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'books' }, () => {
        fetchBooks();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [JSON.stringify(filters)]);

  return { books, loading };
}
