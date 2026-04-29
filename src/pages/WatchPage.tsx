import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useVideoStore } from "@/store/videoStore";
import VideoCard from "@/components/ui/VideoCard";
import { generateThumbnailSvg } from "@/utils/thumbnail";
import {
  formatViews,
  formatTimeAgo,
  formatSubscribers,
} from "@/utils/format";
import {
  IconArrowLeft,
  IconEye,
  IconThumbUp,
  IconShare,
  IconVerified,
  IconTag,
  IconCalendar,
  IconPlay,
  IconLoader,
} from "@/components/ui/Icons";

function VideoPlayer({
  videoUrl,
  title,
  thumbnail,
  onView,
}: {
  videoUrl: string;
  title: string;
  thumbnail: string;
  onView: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [started, setStarted] = useState(false);
  const viewCounted = useRef(false);

  const handlePlay = useCallback(() => {
    if (!started) {
      setStarted(true);
      setLoading(true);
    }
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => setError(true));
    } else {
      v.pause();
    }
  }, [started]);

  const handleVideoPlay = useCallback(() => {
    setPlaying(true);
    setLoading(false);
    if (!viewCounted.current) {
      viewCounted.current = true;
      onView();
    }
  }, [onView]);

  const handleVideoPause = useCallback(() => {
    setPlaying(false);
  }, []);

  const handleVideoError = useCallback(() => {
    setError(true);
    setLoading(false);
  }, []);

  const handleVideoWaiting = useCallback(() => {
    setLoading(true);
  }, []);

  const handleVideoCanPlay = useCallback(() => {
    setLoading(false);
  }, []);

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl cursor-pointer"
      style={{ aspectRatio: "16/9", background: "#000" }}
      onClick={handlePlay}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          handlePlay();
        }
      }}
      aria-label={playing ? "Pause video" : "Play video"}
    >
      {/* Poster / thumbnail shown before play */}
      {!started && (
        <div className="absolute inset-0 z-10">
          <img
            src={thumbnail}
            alt={title}
            className="w-full h-full object-cover"
          />
          {/* Play button overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <motion.div
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{
                background: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(12px)",
                border: "2px solid rgba(255,255,255,0.2)",
              }}
            >
              <IconPlay size={28} className="text-white ml-2" />
            </motion.div>
          </div>
        </div>
      )}

      {/* Actual video element */}
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-full object-contain"
        preload="none"
        playsInline
        onPlay={handleVideoPlay}
        onPause={handleVideoPause}
        onError={handleVideoError}
        onWaiting={handleVideoWaiting}
        onCanPlay={handleVideoCanPlay}
        style={{ display: started ? "block" : "none" }}
        aria-label={title}
      />

      {/* Loading indicator */}
      <AnimatePresence>
        {loading && started && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ background: "rgba(0,0,0,0.4)" }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="text-gray-300"
            >
              <IconLoader size={28} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error state */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20">
          <p className="text-sm mb-3" style={{ color: "#9ca3af" }}>
            Video could not be loaded
          </p>
          <p className="text-xs" style={{ color: "#4b5563" }}>
            This is a demo — external video URL may be unavailable
          </p>
        </div>
      )}

      {/* Pause overlay */}
      {started && !playing && !loading && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{
              background: "rgba(255,255,255,0.1)",
              backdropFilter: "blur(8px)",
            }}
          >
            <IconPlay size={22} className="text-white ml-1" />
          </div>
        </div>
      )}
    </div>
  );
}

function ShareButton({ title: _title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = useCallback(() => {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  }, []);

  return (
    <button
      onClick={handleShare}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200"
      style={{
        background: copied ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.08)",
        color: copied ? "#e5e7eb" : "#9ca3af",
      }}
      aria-label="Copy link to share"
    >
      <IconShare size={14} />
      <span>{copied ? "Copied" : "Share"}</span>
    </button>
  );
}

export default function WatchPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { videos, currentVideo, setCurrentVideo, incrementViews } =
    useVideoStore();

  // Find video
  const video = currentVideo?.id === id
    ? currentVideo
    : videos.find((v) => v.id === id) ?? null;

  // Related videos (exclude current)
  const related = videos
    .filter((v) => v.id !== id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 8);

  useEffect(() => {
    if (!video) {
      navigate("/", { replace: true });
      return;
    }
    setCurrentVideo(video);
    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]); // eslint-disable-line

  const handleView = useCallback(() => {
    if (id) incrementViews(id);
  }, [id, incrementViews]);

  if (!video) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="text-gray-600"
          >
            <IconLoader size={24} />
          </motion.div>
          <p className="text-sm" style={{ color: "#4b5563" }}>
            Loading video...
          </p>
        </div>
      </div>
    );
  }

  const thumbnail =
    video.thumbnail ||
    generateThumbnailSvg(video.id, video.title, video.author.name, video.category);

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-col xl:flex-row gap-6">
        {/* Main column */}
        <div className="flex-1 min-w-0">
          {/* Back button */}
          <motion.button
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 mb-4 text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 rounded"
            style={{ color: "#6b7280" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "#d1d5db")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "#6b7280")
            }
            aria-label="Go back"
          >
            <IconArrowLeft size={16} />
            <span>Back</span>
          </motion.button>

          {/* Video player */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <VideoPlayer
              videoUrl={video.videoUrl}
              title={video.title}
              thumbnail={thumbnail}
              onView={handleView}
            />
          </motion.div>

          {/* Video info */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-4"
          >
            {/* Title */}
            <h1
              className="text-lg sm:text-xl font-bold leading-snug mb-3"
              style={{ color: "#f9fafb", letterSpacing: "-0.02em" }}
            >
              {video.title}
            </h1>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span
                className="flex items-center gap-1.5 text-sm"
                style={{ color: "#6b7280" }}
              >
                <IconEye size={14} />
                {formatViews(video.views)} views
              </span>
              <span style={{ color: "#374151" }}>·</span>
              <span
                className="flex items-center gap-1.5 text-sm"
                style={{ color: "#6b7280" }}
              >
                <IconCalendar size={14} />
                {formatTimeAgo(video.publishedAt)}
              </span>
              <span style={{ color: "#374151" }}>·</span>
              <span
                className="flex items-center gap-1.5 text-sm"
                style={{ color: "#6b7280" }}
              >
                {video.resolution}
              </span>

              <div className="ml-auto flex items-center gap-2">
                <span
                  className="flex items-center gap-1.5 text-sm"
                  style={{ color: "#6b7280" }}
                >
                  <IconThumbUp size={14} />
                  {formatViews(video.likes)}
                </span>
                <ShareButton title={video.title} />
              </div>
            </div>

            {/* Divider */}
            <div
              className="h-px mb-4"
              style={{ background: "rgba(255,255,255,0.06)" }}
            />

            {/* Author + description panel */}
            <div
              className="rounded-xl p-4"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {/* Author */}
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-base flex-shrink-0"
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#9ca3af",
                  }}
                  aria-hidden="true"
                >
                  {video.author.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="font-semibold text-sm"
                      style={{ color: "#e5e7eb" }}
                    >
                      {video.author.name}
                    </span>
                    {video.author.verified && (
                      <IconVerified size={13} className="text-gray-500" />
                    )}
                  </div>
                  <p className="text-xs" style={{ color: "#4b5563" }}>
                    {formatSubscribers(video.author.subscribers)}
                  </p>
                </div>
              </div>

              {/* Description */}
              <p
                className="text-sm leading-relaxed"
                style={{ color: "#6b7280" }}
              >
                {video.description}
              </p>

              {/* Tags */}
              {video.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {video.tags.map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        color: "#6b7280",
                      }}
                    >
                      <IconTag size={10} />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Sidebar - related videos */}
        <aside
          className="xl:w-80 2xl:w-96 flex-shrink-0"
          aria-label="Related videos"
        >
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <h2
              className="text-sm font-semibold mb-4"
              style={{ color: "#6b7280", letterSpacing: "0.04em" }}
            >
              RELATED VIDEOS
            </h2>
            <div className="space-y-2">
              {related.map((v, i) => (
                <VideoCard
                  key={v.id}
                  video={v}
                  index={i}
                  layout="list"
                />
              ))}
            </div>
          </motion.div>
        </aside>
      </div>
    </div>
  );
}
