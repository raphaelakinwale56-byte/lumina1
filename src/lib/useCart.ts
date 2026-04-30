import { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { useAuth } from './AuthContext';

export interface CartItem {
  id: string;
  title: string;
  author: string;
  price: number;
  coverImage: string;
}

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (book: CartItem) => {
    setCart(prev => {
      if (prev.find(item => item.id === book.id)) return prev;
      return [...prev, book];
    });
  };

  const removeFromCart = (bookId: string) => {
    setCart(prev => prev.filter(item => item.id !== bookId));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  return { cart, addToCart, removeFromCart, clearCart, total };
}

export function useOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user.uid);

        if (error) throw error;

        const ordersData = (data || []).map(item => ({
          id: item.id,
          userId: item.user_id,
          bookIds: item.book_ids,
          total: item.total,
          status: item.status,
          createdAt: item.created_at
        }));

        setOrders(ordersData);
      } catch (error) {
        console.error('Supabase orders fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();

    const channel = supabase
      .channel('orders_changes')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'orders',
        filter: `user_id=eq.${user.uid}`
      }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const placeOrder = async (bookIds: string[], total: number) => {
    if (!user) throw new Error('User must be logged in');
    
    try {
      const { error } = await supabase
        .from('orders')
        .insert({
          user_id: user.uid,
          book_ids: bookIds,
          total,
          status: 'completed'
        });

      if (error) throw error;
    } catch (error) {
      console.error('Supabase place order error:', error);
      throw error;
    }
  };

  return { orders, loading, placeOrder };
}
