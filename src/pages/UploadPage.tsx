import { useState, useCallback, useId } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useVideoStore } from "@/store/videoStore";
import { generateId } from "@/utils/format";

import type { Video } from "@/types";
import {
  IconUpload,
  IconCheck,
  IconX,
  IconInfoCircle,
  IconVideo,
  IconLoader,
} from "@/components/ui/Icons";

const CATEGORIES = [
  "Технологии",
  "Дизайн",
  "DevOps",
  "Безопасность",
  "Образование",
  "Бизнес",
  "Наука",
  "Другое",
];

const SAMPLE_VIDEOS = [
  {
    label: "Big Buck Bunny (sample)",
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    duration: 596,
  },
  {
    label: "Elephant Dream (sample)",
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    duration: 654,
  },
  {
    label: "For Bigger Blazes (sample)",
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    duration: 15,
  },
  {
    label: "For Bigger Escapes (sample)",
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    duration: 15,
  },
  {
    label: "Subaru on Road (sample)",
    url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    duration: 60,
  },
];

interface FormState {
  title: string;
  description: string;
  category: string;
  tags: string;
  videoUrl: string;
  authorName: string;
  duration: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  category?: string;
  videoUrl?: string;
  authorName?: string;
  duration?: string;
}

function InputField({
  label,
  id,
  error,
  required,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium"
        style={{ color: "#9ca3af" }}
      >
        {label}
        {required && (
          <span className="ml-1" style={{ color: "#6b7280" }}>
            *
          </span>
        )}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs flex items-center gap-1"
            style={{ color: "#9ca3af" }}
          >
            <IconX size={11} />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  color: "#e5e7eb",
  borderRadius: "8px",
  padding: "10px 12px",
  fontSize: "14px",
  width: "100%",
  outline: "none",
  transition: "border-color 0.2s ease",
};

const inputFocusStyle: React.CSSProperties = {
  borderColor: "rgba(255,255,255,0.2)",
};

function FocusableInput({
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      {...props}
      style={{
        ...inputStyle,
        ...(focused ? inputFocusStyle : {}),
        ...props.style,
      }}
      onFocus={(e) => {
        setFocused(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        props.onBlur?.(e);
      }}
    />
  );
}

function FocusableTextarea({
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const [focused, setFocused] = useState(false);
  return (
    <textarea
      {...props}
      style={{
        ...inputStyle,
        ...(focused ? inputFocusStyle : {}),
        resize: "vertical",
        minHeight: "90px",
        ...props.style,
      }}
      onFocus={(e) => {
        setFocused(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        props.onBlur?.(e);
      }}
    />
  );
}

function FocusableSelect({
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const [focused, setFocused] = useState(false);
  return (
    <select
      {...props}
      style={{
        ...inputStyle,
        ...(focused ? inputFocusStyle : {}),
        cursor: "pointer",
        appearance: "none",
        ...props.style,
      }}
      onFocus={(e) => {
        setFocused(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        props.onBlur?.(e);
      }}
    />
  );
}

export default function UploadPage() {
  const navigate = useNavigate();
  const { addVideo } = useVideoStore();
  const formId = useId();

  const [form, setForm] = useState<FormState>({
    title: "",
    description: "",
    category: "Технологии",
    tags: "",
    videoUrl: "",
    authorName: "",
    duration: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const setField = useCallback(
    (field: keyof FormState) =>
      (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
      ) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      },
    []
  );

  const applySampleVideo = useCallback(
    (sample: (typeof SAMPLE_VIDEOS)[0]) => {
      setForm((prev) => ({
        ...prev,
        videoUrl: sample.url,
        duration: String(sample.duration),
      }));
      setErrors((prev) => ({
        ...prev,
        videoUrl: undefined,
        duration: undefined,
      }));
    },
    []
  );

  const validate = useCallback((): FormErrors => {
    const errs: FormErrors = {};
    if (!form.title.trim()) errs.title = "Title is required";
    else if (form.title.trim().length < 5)
      errs.title = "Title must be at least 5 characters";
    if (!form.description.trim())
      errs.description = "Description is required";
    if (!form.category) errs.category = "Category is required";
    if (!form.videoUrl.trim()) errs.videoUrl = "Video URL is required";
    else if (!form.videoUrl.startsWith("http"))
      errs.videoUrl = "Must be a valid URL starting with http";
    if (!form.authorName.trim()) errs.authorName = "Author name is required";
    if (form.duration && isNaN(Number(form.duration)))
      errs.duration = "Duration must be a number (seconds)";
    return errs;
  }, [form]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const errs = validate();
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }

      setSubmitting(true);

      // Simulate upload delay
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const newVideo: Video = {
        id: generateId(),
        title: form.title.trim(),
        description: form.description.trim(),
        author: {
          id: `author-${generateId()}`,
          name: form.authorName.trim(),
          avatar: "",
          subscribers: Math.floor(Math.random() * 50000) + 100,
          verified: false,
        },
        duration: Number(form.duration) || 0,
        views: 0,
        likes: 0,
        thumbnail: "",
        videoUrl: form.videoUrl.trim(),
        category: form.category,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        publishedAt: new Date().toISOString(),
        resolution: "1080p",
        fileSize: 0,
      };

      addVideo(newVideo);
      setSubmitting(false);
      setSuccess(true);

      // Navigate to the new video after brief delay
      setTimeout(() => {
        navigate(`/watch/${newVideo.id}`);
      }, 1800);
    },
    [form, validate, addVideo, navigate]
  );

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="flex flex-col items-center gap-4"
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}
          >
            <IconCheck size={28} className="text-gray-300" />
          </div>
          <h2
            className="text-xl font-bold"
            style={{ color: "#f3f4f6", letterSpacing: "-0.02em" }}
          >
            Video published
          </h2>
          <p className="text-sm" style={{ color: "#6b7280" }}>
            Redirecting to your video...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.06)" }}
          >
            <IconVideo size={16} className="text-gray-400" />
          </div>
          <h1
            className="text-xl font-bold tracking-tight"
            style={{ color: "#f3f4f6", letterSpacing: "-0.02em" }}
          >
            Upload Video
          </h1>
        </div>
        <p className="text-sm" style={{ color: "#4b5563" }}>
          Publish a new video to MorTube. After publishing, it will appear
          immediately in the feed.
        </p>
      </motion.div>

      {/* Architecture notice */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl p-4 mb-6 flex gap-3"
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <IconInfoCircle size={16} className="text-gray-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-medium mb-1" style={{ color: "#9ca3af" }}>
            Architecture note
          </p>
          <p className="text-xs leading-relaxed" style={{ color: "#4b5563" }}>
            In this MVP, video files are referenced by external URL. For
            production on Railway, store video files in an external object
            storage (Cloudflare R2, AWS S3, or Backblaze B2) and save the URL
            here. The database stores only metadata and links — not binary
            files.
          </p>
        </div>
      </motion.div>

      {/* Form */}
      <motion.form
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        onSubmit={handleSubmit}
        className="space-y-5"
        noValidate
        aria-label="Upload video form"
      >
        {/* Title */}
        <InputField
          label="Title"
          id={`${formId}-title`}
          error={errors.title}
          required
        >
          <FocusableInput
            id={`${formId}-title`}
            type="text"
            value={form.title}
            onChange={setField("title")}
            placeholder="Enter an informative title..."
            maxLength={120}
            aria-required="true"
            aria-describedby={errors.title ? `${formId}-title-err` : undefined}
          />
        </InputField>

        {/* Description */}
        <InputField
          label="Description"
          id={`${formId}-desc`}
          error={errors.description}
          required
        >
          <FocusableTextarea
            id={`${formId}-desc`}
            value={form.description}
            onChange={setField("description")}
            placeholder="Describe what the video is about..."
            maxLength={2000}
            rows={4}
            aria-required="true"
          />
        </InputField>

        {/* Two column: Category + Author */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <InputField
            label="Category"
            id={`${formId}-cat`}
            error={errors.category}
            required
          >
            <div className="relative">
              <FocusableSelect
                id={`${formId}-cat`}
                value={form.category}
                onChange={setField("category")}
                aria-required="true"
              >
                {CATEGORIES.map((cat) => (
                  <option
                    key={cat}
                    value={cat}
                    style={{ background: "#111", color: "#e5e7eb" }}
                  >
                    {cat}
                  </option>
                ))}
              </FocusableSelect>
            </div>
          </InputField>

          <InputField
            label="Author Name"
            id={`${formId}-author`}
            error={errors.authorName}
            required
          >
            <FocusableInput
              id={`${formId}-author`}
              type="text"
              value={form.authorName}
              onChange={setField("authorName")}
              placeholder="Your name or channel name"
              maxLength={60}
              aria-required="true"
            />
          </InputField>
        </div>

        {/* Tags */}
        <InputField
          label="Tags (comma separated)"
          id={`${formId}-tags`}
        >
          <FocusableInput
            id={`${formId}-tags`}
            type="text"
            value={form.tags}
            onChange={setField("tags")}
            placeholder="react, typescript, frontend"
          />
        </InputField>

        {/* Video URL section */}
        <div
          className="rounded-xl p-4 space-y-4"
          style={{
            background: "rgba(255,255,255,0.025)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <p className="text-sm font-medium" style={{ color: "#9ca3af" }}>
            Video Source
          </p>

          {/* Sample videos */}
          <div>
            <p className="text-xs mb-2" style={{ color: "#4b5563" }}>
              Quick fill with sample video URL:
            </p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_VIDEOS.map((s) => (
                <button
                  key={s.url}
                  type="button"
                  onClick={() => applySampleVideo(s)}
                  className="text-xs px-2.5 py-1 rounded-lg transition-all duration-200"
                  style={{
                    background:
                      form.videoUrl === s.url
                        ? "rgba(255,255,255,0.1)"
                        : "rgba(255,255,255,0.04)",
                    border:
                      form.videoUrl === s.url
                        ? "1px solid rgba(255,255,255,0.18)"
                        : "1px solid rgba(255,255,255,0.07)",
                    color:
                      form.videoUrl === s.url ? "#e5e7eb" : "#6b7280",
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <InputField
            label="Video URL"
            id={`${formId}-url`}
            error={errors.videoUrl}
            required
          >
            <FocusableInput
              id={`${formId}-url`}
              type="url"
              value={form.videoUrl}
              onChange={setField("videoUrl")}
              placeholder="https://..."
              aria-required="true"
            />
          </InputField>

          <InputField
            label="Duration (seconds)"
            id={`${formId}-dur`}
            error={errors.duration}
          >
            <FocusableInput
              id={`${formId}-dur`}
              type="number"
              value={form.duration}
              onChange={setField("duration")}
              placeholder="e.g. 3600 for 1 hour"
              min="0"
              max="86400"
            />
          </InputField>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: submitting
                ? "rgba(255,255,255,0.06)"
                : "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "#f3f4f6",
            }}
            aria-disabled={submitting}
          >
            {submitting ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <IconLoader size={14} />
                </motion.div>
                Publishing...
              </>
            ) : (
              <>
                <IconUpload size={14} />
                Publish Video
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2.5 rounded-lg text-sm transition-all duration-200"
            style={{
              color: "#6b7280",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            Cancel
          </button>
        </div>
      </motion.form>
    </div>
  );
}
