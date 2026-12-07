import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="mt-12 border-t border-[#eadcf8]/80 bg-[#fffaf5] py-8">
      <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <Link to="/" className="inline-flex items-center">
          <img
            src="/logo.png"
            alt="StoryNest"
            className="h-9 sm:h-11 w-auto object-contain transition-transform hover:scale-[1.03]"
          />
        </Link>

        <p className="text-xs text-[#8b7aa8]">
          © {new Date().getFullYear()} StoryNest. Interactive stories for curious kids.
        </p>
      </div>
    </footer>
  )
}
