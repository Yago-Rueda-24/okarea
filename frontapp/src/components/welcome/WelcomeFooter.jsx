export default function WelcomeFooter() {
  return (
    <footer className="w-full bg-plum-tint-soft border-t border-outline-variant py-10 text-brand-burgundy">
      <div className="max-w-[1280px] mx-auto px-4 md:px-8">
        <div className="pb-8 border-b border-outline-variant flex flex-col gap-2">
          <span className="font-headline-md text-2xl font-bold text-brand-burgundy">OKAREA</span>
          <p className="font-body-sm text-body-md text-on-surface-variant max-w-md">
            Digitaliza tu armario y descubre nuevas formas de combinarlo con la ayuda de estilistas digitales.
          </p>
        </div>

        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-2 font-body-sm text-body-md text-on-surface-variant">
          <p>© 2026 OKAREA. Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            <a href="#privacy" className="hover:text-brand-burgundy transition-colors">Privacidad</a>
            <a href="#terms" className="hover:text-brand-burgundy transition-colors">Términos</a>
            <a href="#contact" className="hover:text-brand-burgundy transition-colors">Contacto</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
