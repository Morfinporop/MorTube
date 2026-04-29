import { useRef, useState, useCallback, memo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import type { Video } from "@/types";
import { formatDuration, formatViews, formatTimeAgo } from "@/utils/format";
import { generateThumbnailSvg } from "@/utils/thumbnail";
import { IconPlay, IconEye, IconVerified } from "./Icons";
import { useVideoStore } from "@/store/videoStore";

interface VideoCardProps {
  video: Video;
  index?: number;
  layout?: "grid" | "list";
}

function AuthorAvatar({ name, size = 32 }: { name: string; size?: number }) {
  const initial = name.slice(0, 1).toUpperCase();
  return (
    <div
      className="rounded-full flex items-center justify-center flex-shrink-0 font-semibold text-xs select-none"
      style={{
        width: size,
        height: size,
        background: "rgba(255,255,255,0.07)",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#9ca3af",
      }}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}

const VideoCard = memo(function VideoCard({
  video,
  index = 0,
  layout = "grid",
}: VideoCardProps) {
  const navigate = useNavigate();
  const { setCurrentVideo } = useVideoStore();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const thumbnail = video.thumbnail || generateThumbnailSvg(
    video.id,
    video.title,
    video.author.name,
    video.category
  );

  const handleClick = useCallback(() => {
    setCurrentVideo(video);
    navigate(`/watch/${video.id}`);
  }, [video, navigate, setCurrentVideo]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleClick();
      }
    },
    [handleClick]
  );

  if (layout === "list") {
    return (
      <motion.article
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
        className="flex gap-4 cursor-pointer group rounded-xl p-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
        style={{ background: hovered ? "rgba(255,255,255,0.04)" : "transparent" }}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        tabIndex={0}
        role="button"
        aria-label={`Watch: ${video.title}`}
      >
        {/* Thumbnail */}
        <div
          className="relative flex-shrink-0 rounded-lg overflow-hidden"
          style={{ width: 200, height: 112 }}
        >
          {!imgLoaded && (
            <div
              className="absolute inset-0 animate-pulse"
              style={{ background: "rgba(255,255,255,0.06)" }}
            />
          )}
          <img
            ref={imgRef}
            src={thumbnail}
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-300"
            style={{ transform: hovered ? "scale(1.03)" : "scale(1)" }}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
          />
          {/* Duration */}
          <span
            className="absolute bottom-1.5 right-1.5 text-white text-xs font-medium px-1.5 py-0.5 rounded"
            style={{ background: "rgba(0,0,0,0.85)", fontSize: "11px" }}
          >
            {formatDuration(video.duration)}
          </span>
          {/* Play overlay */}
          <div
            className="absolute inset-0 flex items-center justify-center transition-opacity duration-200"
            style={{ opacity: hovered ? 1 : 0, background: "rgba(0,0,0,0.3)" }}
          >
            <div
              className="rounded-full flex items-center justify-center"
              style={{
                width: 36,
                height: 36,
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(4px)",
              }}
            >
              <IconPlay size={14} className="text-white ml-0.5" />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 py-1">
          <h3
            className="font-semibold text-sm leading-snug mb-1.5 line-clamp-2 transition-colors duration-200"
            style={{ color: hovered ? "#ffffff" : "#f3f4f6" }}
          >
            {video.title}
          </h3>
          <div
            className="text-xs mb-1 flex items-center gap-1"
            style={{ color: "#6b7280" }}
          >
            <span>{video.author.name}</span>
            {video.author.verified && (
              <IconVerified size={12} className="text-gray-500" />
            )}
          </div>
          <div className="flex items-center gap-2 text-xs" style={{ color: "#4b5563" }}>
            <span className="flex items-center gap-1">
              <IconEye size={11} />
              {formatViews(video.views)}
            </span>
            <span style={{ color: "#374151" }}>·</span>
            <span>{formatTimeAgo(video.publishedAt)}</span>
          </div>
        </div>
      </motion.article>
    );
  }

  // Grid layout (default)
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.5) }}
      className="group cursor-pointer rounded-xl overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
      style={{
        background: hovered
          ? "rgba(255,255,255,0.06)"
          : "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        transition: "background 0.2s ease, border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        boxShadow: hovered
          ? "0 8px 32px rgba(0,0,0,0.4)"
          : "0 2px 8px rgba(0,0,0,0.2)",
      }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      tabIndex={0}
      role="button"
      aria-label={`Watch: ${video.title}`}
    >
      {/* Thumbnail container */}
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16/9" }}>
        {!imgLoaded && (
          <div
            className="absolute inset-0 animate-pulse"
            style={{ background: "rgba(255,255,255,0.06)" }}
          />
        )}
        <img
          ref={imgRef}
          src={thumbnail}
          alt={video.title}
          className="w-full h-full object-cover"
          style={{
            transition: "transform 0.4s ease",
            transform: hovered ? "scale(1.04)" : "scale(1)",
          }}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
        />

        {/* Duration badge */}
        <span
          className="absolute bottom-2 right-2 text-white text-xs font-medium px-1.5 py-0.5 rounded"
          style={{
            background: "rgba(0,0,0,0.88)",
            fontSize: "11px",
            letterSpacing: "0.01em",
          }}
        >
          {formatDuration(video.duration)}
        </span>

        {/* Category badge */}
        <span
          className="absolute top-2 left-2 text-xs font-medium px-2 py-0.5 rounded"
          style={{
            background: "rgba(0,0,0,0.7)",
            color: "#9ca3af",
            fontSize: "10px",
            letterSpacing: "0.04em",
            backdropFilter: "blur(4px)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {video.category.toUpperCase()}
        </span>

        {/* Play overlay */}
        <div
          className="absolute inset-0 flex items-center justify-center transition-all duration-250"
          style={{
            opacity: hovered ? 1 : 0,
            background: "rgba(0,0,0,0.25)",
          }}
        >
          <div
            className="rounded-full flex items-center justify-center"
            style={{
              width: 48,
              height: 48,
              background: "rgba(255,255,255,0.12)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255,255,255,0.2)",
              transition: "transform 0.2s ease",
              transform: hovered ? "scale(1)" : "scale(0.8)",
            }}
          >
            <IconPlay size={18} className="text-white ml-1" />
          </div>
        </div>
      </div>

      {/* Card content */}
      <div className="p-3">
        <div className="flex gap-2.5">
          <AuthorAvatar name={video.author.name} size={30} />

          <div className="flex-1 min-w-0">
            <h3
              className="font-semibold text-sm leading-snug mb-1 line-clamp-2 transition-colors duration-200"
              style={{ color: hovered ? "#ffffff" : "#e5e7eb" }}
            >
              {video.title}
            </h3>

            <div
              className="flex items-center gap-1 text-xs mb-1"
              style={{ color: "#6b7280" }}
            >
              <span className="truncate">{video.author.name}</span>
              {video.author.verified && (
                <IconVerified size={11} className="text-gray-600" />
              )}
            </div>

            <div
              className="flex items-center gap-1.5 text-xs"
              style={{ color: "#4b5563" }}
            >
              <span className="flex items-center gap-1">
                <IconEye size={11} />
                {formatViews(video.views)}
              </span>
              <span style={{ color: "#374151" }}>·</span>
              <span>{formatTimeAgo(video.publishedAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
});

export default VideoCard;
