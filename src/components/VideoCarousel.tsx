import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { SampleVideo } from '../types';

interface VideoCarouselProps {
  videos: SampleVideo[];
}

/**
 * Interactive horizontal sample video carousel.
 * Clicking any thumbnail opens an embedded modal video player.
 */
export const VideoCarousel: React.FC<VideoCarouselProps> = ({ videos }) => {
  const [startIndex, setStartIndex] = useState(0);
  const [activeVideo, setActiveVideo] = useState<SampleVideo | null>(null);

  const handlePrev = () => {
    setStartIndex((prev) => (prev === 0 ? Math.max(videos.length - 1, 0) : prev - 1));
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % videos.length);
  };

  // Rotate array so carousel visibly shifts on arrow click
  const orderedVideos = [...videos.slice(startIndex), ...videos.slice(0, startIndex)];

  return (
    <section id="videos" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#B59024] dark:text-[#D4AF37] font-semibold">
            Featured Reels
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
            Sample Performances
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            aria-label="Previous video"
            className="p-2.5 rounded-full border border-[#D4AF37]/40 hover:bg-[#D4AF37]/15 transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleNext}
            aria-label="Next video"
            className="p-2.5 rounded-full border border-[#D4AF37]/40 hover:bg-[#D4AF37]/15 transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {orderedVideos.slice(0, 3).map((video) => (
          <button
            key={video.id}
            onClick={() => setActiveVideo(video)}
            className="group text-left rounded-2xl overflow-hidden border border-[#D4AF37]/20 bg-white dark:bg-[#121212] hover:border-[#D4AF37]/70 transition-all shadow-sm hover:shadow-xl hover:shadow-[#D4AF37]/10"
          >
            <div className="relative aspect-video overflow-hidden bg-neutral-900">
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/25 transition">
                <span className="w-14 h-14 rounded-full bg-[#D4AF37] text-black flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </span>
              </div>
              <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/75 text-white text-xs font-medium">
                {video.duration}
              </span>
            </div>

            <div className="p-5">
              <p className="text-xs uppercase tracking-wider text-[#B59024] dark:text-[#D4AF37]">
                {video.category}
              </p>
              <h3 className="font-serif text-lg font-semibold mt-1 group-hover:text-[#D4AF37] transition-colors">
                {video.title}
              </h3>
            </div>
          </button>
        ))}
      </div>

      {/* Video Lightbox Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#111] border border-[#D4AF37]/40 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#D4AF37]/20 text-white">
              <div>
                <h3 className="font-serif font-semibold">{activeVideo.title}</h3>
                <p className="text-xs text-neutral-400">{activeVideo.category}</p>
              </div>
              <button
                onClick={() => setActiveVideo(null)}
                className="p-2 rounded-full hover:bg-white/10 transition"
                aria-label="Close video"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                src={activeVideo.videoUrl}
                title={activeVideo.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
