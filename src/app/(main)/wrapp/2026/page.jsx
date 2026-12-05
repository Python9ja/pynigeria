'use client';

import React from 'react';
import { WrappedProvider } from '../../../../context/WrappedContext';
import { WrappedChapters } from './components/WrappedChapters';

export default function Community2026Wrapper() {
  return (
    <WrappedProvider>
      <WrappedChapters />
    </WrappedProvider>
  );
}
