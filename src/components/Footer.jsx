import { Link } from "react-router-dom";
import { GITHUB_URL } from "../utils/links";

const navigationLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Privacy", to: "/privacy" },
  { label: "Help", to: "/help" },
];

const handleNavClick = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
};

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 bg-gray-900 text-gray-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row md:justify-between gap-8">
        <div className="space-y-3">
          <p>
            <span className="text-xl font-extrabold text-white">mkbs</span>{" "}
            <span className="text-xs text-gray-400">media</span>
          </p>
          <p className="text-sm leading-relaxed max-w-md">
            Stories and practical guides, mostly in Bangla.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {navigationLinks.map((link) => (
              <li key={link.label}>
                <Link to={link.to} onClick={handleNavClick} className="hover:text-white transition">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a href="/rss.xml" className="hover:text-white transition">RSS</a>
            </li>
            <li>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition"
              >
                GitHub
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10 text-xs py-4 text-center text-gray-400">
        © {year} mkbs.media
      </div>
    </footer>
  );
}
