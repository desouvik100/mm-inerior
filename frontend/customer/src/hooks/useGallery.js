import { useState, useEffect } from 'react';
import api from '../lib/axios';

const useGallery = (category) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchGallery = async () => {
      try {
        const params = category ? { category } : {};
        const response = await api.get('/gallery', { params });
        if (!cancelled) {
          setData(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchGallery();

    return () => {
      cancelled = true;
    };
  }, [category]);

  return { data, loading, error };
};

export default useGallery;
