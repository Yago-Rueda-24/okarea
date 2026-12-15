import { Link } from 'react-router-dom';

export default function WelcomeHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-brand-plum text-on-brand-plum border-b border-plum-tint-mid/20 shadow-sm">
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 h-20 flex items-center justify-between gap-4">
        <Link to="/welcome" className="flex items-center gap-2">
          <span className="font-headline-md text-2xl font-bold tracking-tight text-on-brand-plum">
            OKAREA
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Navegación principal">
          <a href="#como-funciona" className="font-label-md text-sm font-bold text-on-brand-plum hover:text-plum-tint-mid transition-colors">
            ¿Cómo funciona?
          </a>
          <a href="#asesorias" className="font-label-md text-sm font-bold text-on-brand-plum hover:text-plum-tint-mid transition-colors">
            Asesorías personalizadas
          </a>
          <a href="#blog" className="font-label-md text-sm font-bold text-on-brand-plum hover:text-plum-tint-mid transition-colors">
            Nuestro blog
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-full text-sm font-bold text-on-brand-plum hover:bg-plum-tint-soft hover:text-brand-burgundy transition-colors"
          >
            Iniciar sesión
          </Link>
          <Link
            to="/login?mode=register"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-brand-burgundy text-on-brand-burgundy text-sm font-bold shadow-sm hover:bg-surface-bright hover:text-brand-burgundy transition-colors"
          >
            Crear cuenta
          </Link>
        </div>
      </div>
    </header>
  );
}
