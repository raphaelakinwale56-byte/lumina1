import { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { useAuth } from './AuthContext';

export interface SavedBook {
  id: string;
  userId: string;
  bookId: string;
  status: 'wishlist' | 'reading' | 'finished';
  savedAt: string;
}

export function useLibrary() {
  const { user } = useAuth();
  const [library, setLibrary] = useState<SavedBook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLibrary([]);
      setLoading(false);
      return;
    }

    const fetchLibrary = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('saved_books')
          .select('*')
          .eq('user_id', user.uid);

        if (error) throw error;

        const libraryData = (data || []).map(item => ({
          id: item.id,
          userId: item.user_id,
          bookId: item.book_id,
          status: item.status,
          savedAt: item.saved_at
        } as SavedBook));

        setLibrary(libraryData);
      } catch (error) {
        console.error('Supabase library fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLibrary();

    const channel = supabase
      .channel('library_changes')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'saved_books',
        filter: `user_id=eq.${user.uid}`
      }, () => {
        fetchLibrary();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return { library, loading };
}
