import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MorTubeLogo, IconSearch, IconUpload, IconX, IconHome } from "@/components/ui/Icons";
import { useVideoStore } from "@/store/videoStore";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setFilters, filters } = useVideoStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [inputValue, setInputValue] = useState(filters.query);
  const [scrolled, setScrolled] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Sync input with store query
  useEffect(() => {
    setInputValue(filters.query);
  }, [filters.query]);

  const handleSearch = useCallback(
    (value: string) => {
      const trimmed = value.trim();
      setFilters({ query: trimmed });
      if (trimmed && location.pathname !== "/search") {
        navigate("/search");
      }
      // Small delay to let state update
      setTimeout(() => {
        useVideoStore.getState().runSearch();
      }, 0);
    },
    [setFilters, navigate, location.pathname]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      handleSearch(inputValue);
      if (searchOpen && window.innerWidth < 768) {
        setSearchOpen(false);
      }
    },
    [inputValue, handleSearch, searchOpen]
  );

  const handleClear = useCallback(() => {
    setInputValue("");
    setFilters({ query: "" });
    inputRef.current?.focus();
    if (location.pathname === "/search") {
      navigate("/");
    }
  }, [setFilters, navigate, location.pathname]);

  const openMobileSearch = useCallback(() => {
    setSearchOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled
          ? "rgba(8,8,8,0.92)"
          : "rgba(8,8,8,0.75)",
        backdropFilter: "blur(20px)",
        borderBottom: scrolled
          ? "1px solid rgba(255,255,255,0.08)"
          : "1px solid rgba(255,255,255,0.04)",
      }}
    >
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 rounded-lg"
          aria-label="MorTube home"
        >
          <MorTubeLogo size={30} />
          <span
            className="font-bold text-base tracking-tight hidden sm:block"
            style={{ color: "#f3f4f6", letterSpacing: "-0.02em" }}
          >
            MorTube
          </span>
        </Link>

        {/* Desktop search */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 max-w-xl mx-auto hidden md:flex items-center relative"
          role="search"
        >
          <div
            className="flex items-center w-full rounded-lg overflow-hidden transition-all duration-200"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <button
              type="submit"
              className="px-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
              aria-label="Search"
            >
              <IconSearch size={16} />
            </button>
            <input
              ref={inputRef}
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search videos, channels, topics..."
              className="flex-1 py-2.5 pr-3 text-sm bg-transparent outline-none placeholder:text-gray-600"
              style={{ color: "#e5e7eb" }}
              aria-label="Search videos"
            />
            <AnimatePresence>
              {inputValue && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                  onClick={handleClear}
                  className="px-3 text-gray-600 hover:text-gray-300 transition-colors"
                  aria-label="Clear search"
                >
                  <IconX size={14} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Mobile search toggle */}
          <button
            className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg text-gray-400 hover:text-white transition-colors"
            style={{ background: "rgba(255,255,255,0.05)" }}
            onClick={openMobileSearch}
            aria-label="Open search"
          >
            <IconSearch size={17} />
          </button>

          {/* Home link (desktop) */}
          <Link
            to="/"
            className="hidden sm:flex items-center justify-center w-9 h-9 rounded-lg text-gray-400 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
            style={{
              background:
                location.pathname === "/"
                  ? "rgba(255,255,255,0.08)"
                  : "rgba(255,255,255,0.04)",
            }}
            aria-label="Home"
          >
            <IconHome size={17} />
          </Link>

          {/* Upload button */}
          <Link
            to="/upload"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
            style={{
              background:
                location.pathname === "/upload"
                  ? "rgba(255,255,255,0.14)"
                  : "rgba(255,255,255,0.07)",
              color: "#e5e7eb",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
            aria-label="Upload video"
          >
            <IconUpload size={15} />
            <span className="hidden sm:block">Upload</span>
          </Link>
        </div>
      </div>

      {/* Mobile search bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t"
            style={{ borderColor: "rgba(255,255,255,0.06)" }}
          >
            <form
              onSubmit={(e) => {
                handleSubmit(e);
                setSearchOpen(false);
              }}
              className="px-4 py-3 flex items-center gap-2"
            >
              <div
                className="flex-1 flex items-center rounded-lg overflow-hidden"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <span className="px-3 text-gray-500">
                  <IconSearch size={15} />
                </span>
                <input
                  ref={inputRef}
                  type="search"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Search..."
                  className="flex-1 py-2.5 pr-3 text-sm bg-transparent outline-none placeholder:text-gray-600"
                  style={{ color: "#e5e7eb" }}
                  autoFocus
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setInputValue("");
                }}
                className="text-gray-400 hover:text-white p-1 transition-colors"
                aria-label="Close search"
              >
                <IconX size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
