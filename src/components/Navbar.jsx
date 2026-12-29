import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useRef, useState, useMemo } from "react";
import { usePosts } from "../hooks/usePosts";
import { categoryName, isModerator } from "../utils/labels";
import LanguageToggle from "./LanguageToggle";
import NotificationBell from "./NotificationBell";
import ThemeToggle from "./ThemeToggle";
import { t } from "../utils/i18n";

const guestLinks = () => [
  ["/login", t("লগইন", "Sign in")],
  ["/register", t("রেজিস্টার", "Register")],
];

const siteLinks = () => [
  ["/about", t("আমাদের সম্পর্কে", "About us")],
  ["/contact", t("যোগাযোগ", "Contact")],
  ["/privacy", t("গোপনীয়তা", "Privacy")],
  ["/help", t("সাহায্য", "Help")],
];

const writerLinks = (user) => [
  ["/write", t("✍️ নতুন লেখা", "✍️ New post")],
  ["/dashboard", t("📝 আমার লেখা", "📝 My posts")],
  ["/stats", t("📊 পরিসংখ্যান", "📊 Statistics")],
  ["/bookmarks", t("🔖 সংরক্ষিত", "🔖 Saved")],
  ["/profile", t("👤 প্রোফাইল", "👤 Profile")],
  ...(isModerator(user) ? [["/admin", t("🛡️ পরিচালনা", "🛡️ Administration")]] : []),
];

const MenuLinks = ({ links, onClick }) =>
  links.map(([to, label]) => (
    <Link key={to} to={to} role="menuitem" className="px-3 py-2 rounded text-sm hover:bg-gray-100" onClick={onClick}>
      {label}
    </Link>
  ));

export default function Navbar() {
  const { user, logout } = useAuth();
  const { posts } = usePosts({ limit: 50 });
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  // Generate search suggestions based on the 50 newest posts
  const searchSuggestions = useMemo(() => {
    if (!searchQuery.trim() || !posts.length) return [];

    const query = searchQuery.toLowerCase();
    const suggestions = new Set();

    posts.forEach((post) => {
      if (post.title?.toLowerCase().includes(query)) {
        suggestions.add(post.title);
      }
      if ([post.category, categoryName(post.category ?? "")].some((name) => name?.toLowerCase().includes(query))) {
        suggestions.add(post.category);
      }
      post.tags?.forEach((tag) => {
        if (tag.toLowerCase().includes(query)) {
          suggestions.add(tag);
        }
      });
    });

    return Array.from(suggestions).slice(0, 5);
  }, [searchQuery, posts]);

  const handleSearch = (e, suggestionText = null) => {
    e.preventDefault();
    const finalQuery = suggestionText || searchQuery.trim();
    if (finalQuery) {
      navigate(`/?search=${encodeURIComponent(finalQuery)}`);
      setSearchQuery("");
      setShowSuggestions(false);
      setMenuOpen(false);
      setMobileSearchOpen(false);
    }
  };

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      // Close suggestions if clicking outside any search area
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        const mobileSearchInput = document.querySelector('.sm\\:hidden input[type="search"]');
        const desktopSearchInput = document.querySelector('#nav-search');
        if (e.target !== mobileSearchInput && e.target !== desktopSearchInput) {
          setShowSuggestions(false);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      {/* Mobile search input (visible on small screens when active) */}
      {mobileSearchOpen && (
        <div className="sm:hidden border-b border-gray-100 px-4 py-3" ref={searchRef}>
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(e.target.value.trim().length > 0);
              }}
              onFocus={() => setShowSuggestions(searchQuery.trim().length > 0)}
              placeholder={t("লেখা খুঁজুন...", "Search stories...")}
              className="flex-1 bg-gray-100 px-3 py-2 text-sm rounded outline-none focus:ring-2 focus:ring-indigo-400"
              autoFocus
            />
            <button
              type="submit"
              className="p-2 text-indigo-600 hover:text-indigo-700"
              aria-label={t("খুঁজুন", "Search")}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </form>
          
          {/* Search suggestions dropdown for mobile */}
          {showSuggestions && searchSuggestions.length > 0 && (
            <div className="mt-2 bg-gray-50 border border-gray-200 rounded max-h-48 overflow-y-auto">
              {searchSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={(e) => handleSearch(e, suggestion)}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 border-b border-gray-200 last:border-b-0"
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    {suggestion}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl font-extrabold text-gray-900">mkbs</span>
          <span className="text-xs text-gray-600">media</span>
        </Link>

        {/* Center: Search (hidden on small screens) */}
        <div className="relative" ref={searchRef}>
          <form
            className="hidden sm:flex items-center gap-2 bg-gray-100 rounded px-2 py-1 transition-all duration-150"
            role="search"
            onSubmit={handleSearch}
          >
            <button
              type="submit"
              className="p-1 text-gray-600"
              aria-label={t("খুঁজুন", "Search")}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>

            <label htmlFor="nav-search" className="sr-only">
              {t("খুঁজুন", "Search")}
            </label>
            <input
              id="nav-search"
              type="search"
              name="q"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(e.target.value.trim().length > 0);
              }}
              onFocus={() => setShowSuggestions(searchQuery.trim().length > 0)}
              aria-label={t("খুঁজুন", "Search")}
              placeholder={t("লেখা, বিষয় খুঁজুন...", "Search stories, topics...")}
              className="w-56 bg-transparent text-sm outline-none placeholder-gray-500"
            />
          </form>

          {/* Desktop search suggestions */}
          {showSuggestions && searchSuggestions.length > 0 && (
            <div className="hidden sm:block absolute top-full left-0 mt-2 w-56 bg-white border border-gray-200 rounded shadow-lg max-h-48 overflow-y-auto z-50">
              {searchSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={(e) => handleSearch(e, suggestion)}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    {suggestion}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right side: colours, notifications and menu */}
        <div ref={menuRef} className="relative flex items-center gap-0.5 sm:gap-2">
          {/* Mobile search icon (visible on small screens) */}
          <button
            type="button"
            className="sm:hidden p-2 rounded hover:bg-gray-100"
            aria-label={t("সার্চ খুলুন", "Open search")}
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
          >
            <svg
              className="w-5 h-5 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>

          <LanguageToggle />
          <ThemeToggle />
          {user && <NotificationBell />}

          <button
            type="button"
            className="p-2 hover:bg-gray-100 rounded cursor-pointer"
            aria-haspopup="true"
            aria-controls="nav-menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="sr-only">{t("মেনু", "Toggle menu")}</span>
            <svg
              className="w-5 h-5 text-gray-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          {/* Dropdown menu positioned under the toggle */}
          <div
            id="nav-menu"
            role="menu"
            aria-label={t("প্রধান মেনু", "Primary")}
            className={`${
              menuOpen ? "block" : "hidden"
            } absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded shadow-md z-50`}
          >
            <nav className="flex flex-col p-2">
              {user ? (
                <>
                  <MenuLinks links={writerLinks(user)} onClick={() => setMenuOpen(false)} />
                  <hr className="my-2 border-gray-200" />
                  <MenuLinks links={siteLinks()} onClick={() => setMenuOpen(false)} />
                  <hr className="my-2 border-gray-200" />
                  <button
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="px-3 py-2 rounded text-sm text-left hover:bg-red-50 text-red-600 font-medium"
                  >
                    {t("লগ আউট", "Sign out")}
                  </button>
                </>
              ) : (
                <>
                  <MenuLinks links={guestLinks()} onClick={() => setMenuOpen(false)} />
                  <hr className="my-2 border-gray-200" />
                  <MenuLinks links={siteLinks()} onClick={() => setMenuOpen(false)} />
                </>
              )}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
