'use client';

import React, { useState } from 'react';
import { BlogPictureData } from '../../lib/types';
import { ModalDialog } from '../ModalDialog';

interface BlogPictureProps {
  data: BlogPictureData;
}

export const BlogPicture: React.FC<BlogPictureProps> = ({ data }) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const imageSrc = data.src || data.lightSrc || data.darkSrc || '';
  const altText = data.alt || 'Blog illustration';
  const dialogLabel = data.caption
    ? `Zoomed image: ${data.caption}`
    : `Zoomed image: ${altText}`;

  return (
    <figure className="my-8 flex flex-col items-center">
      <button
        type="button"
        className="block w-full overflow-hidden rounded-md border border-stone-200 bg-white p-2 text-left transition-all hover:border-stone-400 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-950 focus-visible:ring-offset-2"
        style={{
          maxWidth: data.maxWidth || '100%',
          aspectRatio: data.aspectRatio ? data.aspectRatio.replace('/', ' / ') : undefined,
        }}
        aria-label={`Zoom image: ${altText}`}
        onClick={() => setIsZoomed(true)}
      >
        <img
          src={imageSrc}
          alt={altText}
          className="h-full w-full object-contain rounded transition-transform hover:scale-[1.01]"
          loading="lazy"
        />
      </button>

      {data.caption && (
        <figcaption className="mt-2.5 text-center text-xs text-stone-500 font-medium tracking-tight">
          {data.caption}
        </figcaption>
      )}

      {/* Lightbox / Zoom Modal */}
      <ModalDialog
        open={isZoomed}
        onClose={() => setIsZoomed(false)}
        ariaLabel={dialogLabel}
        className="m-auto max-h-none max-w-none border-0 bg-transparent p-4 backdrop:bg-stone-950/80 backdrop:backdrop-blur-sm"
        contentClassName="relative max-h-[90vh] max-w-[90vw] overflow-hidden rounded-md border border-stone-200 bg-white p-4"
      >
        <button
          type="button"
          onClick={() => setIsZoomed(false)}
          className="absolute top-2 right-2 rounded-full bg-stone-100 p-1.5 text-stone-600 hover:bg-stone-200 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-950 focus-visible:ring-offset-2"
          aria-label="Close zoomed image"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <img
          src={imageSrc}
          alt={altText}
          className="max-h-[80vh] w-auto max-w-full object-contain"
        />
        {data.caption && (
          <p className="mt-3 text-center text-xs text-stone-600">{data.caption}</p>
        )}
      </ModalDialog>
    </figure>
  );
};
