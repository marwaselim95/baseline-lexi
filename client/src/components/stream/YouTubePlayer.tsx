import React, { useEffect, useRef } from 'react';

interface Props {
  videoId?: string;
  onWordSelected?: (word: string) => void;
}

// Default video: TED talk "The linguistic genius of babies" (accessible, educational)
const DEFAULT_VIDEO_ID = 'KNTn8wgqXn4';

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: {
      Player: new (
        el: string | HTMLElement,
        opts: {
          height: string;
          width: string;
          videoId: string;
          playerVars?: Record<string, unknown>;
          events?: {
            onReady?: (e: { target: YouTubePlayer }) => void;
          };
        }
      ) => YouTubePlayer;
    };
  }
  interface YouTubePlayer {
    pauseVideo: () => void;
    playVideo: () => void;
    getCurrentTime: () => number;
  }
}

export default function YouTubePlayer({ videoId = DEFAULT_VIDEO_ID, onWordSelected }: Props) {
  const playerRef = useRef<YouTubePlayer | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load YouTube IFrame API
    if (!document.getElementById('yt-iframe-api')) {
      const tag = document.createElement('script');
      tag.id = 'yt-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }

    window.onYouTubeIframeAPIReady = () => {
      if (!containerRef.current || !window.YT) return;
      playerRef.current = new window.YT.Player(containerRef.current, {
        height: '100%',
        width: '100%',
        videoId,
        playerVars: { rel: 0, modestbranding: 1 },
        events: {
          onReady: (e) => {
            playerRef.current = e.target;
          },
        },
      });
    };

    if (window.YT?.Player) {
      window.onYouTubeIframeAPIReady();
    }

    return () => {
      window.onYouTubeIframeAPIReady = undefined;
    };
  }, [videoId]);

  // Text selection → pause + tooltip
  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      const selectedText = selection?.toString().trim();
      if (!selectedText || selectedText.length === 0) return;

      console.log('[Lexi Stream] Selected text:', selectedText);
      playerRef.current?.pauseVideo();
      onWordSelected?.(selectedText);
      // TODO: Implement youtube-transcript parser to sync selection with transcript timestamp
    };

    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('touchend', handleSelection);
    return () => {
      document.removeEventListener('mouseup', handleSelection);
      document.removeEventListener('touchend', handleSelection);
    };
  }, [onWordSelected]);

  return (
    <div
      style={{
        width: '100%',
        aspectRatio: '16/9',
        background: '#000',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
      }}
    >
      <div ref={containerRef} id="yt-player" style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
