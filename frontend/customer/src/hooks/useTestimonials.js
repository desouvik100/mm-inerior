import { useState, useEffect } from 'react';
import api from '../lib/axios';

const useTestimonials = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchTestimonials = async () => {
      try {
        const response = await api.get('/testimonials');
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

    fetchTestimonials();

    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, error };
};

export default useTestimonials;
