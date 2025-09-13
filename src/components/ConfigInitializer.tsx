'use client';

import { useEffect } from 'react';
import { fetchReleaseConfig } from '@/lib/config';

export default function ConfigInitializer() {
  useEffect(() => {
    const initializeConfig = async () => {
      try {
        await fetchReleaseConfig();
        console.log('Application configuration initialized');
      } catch (error) {
        console.error('Failed to initialize configuration:', error);
      }
    };

    initializeConfig();
  }, []);

  return null; // 这个组件不渲染任何内容
}
