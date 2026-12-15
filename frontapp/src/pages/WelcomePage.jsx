import { Link } from 'react-router-dom';
import WelcomeHeader from '../components/welcome/WelcomeHeader';
import WelcomeFooter from '../components/welcome/WelcomeFooter';

const wrap = 'max-w-[1280px] mx-auto px-4 md:px-8';
const eyebrow = 'font-label-md text-label-md uppercase tracking-widest text-brand-plum';
const h2 = 'font-headline-xl text-3xl md:text-4xl font-bold text-brand-burgundy text-balance';

const steps = [
  {
    icon: 'add_a_photo',
    title: 'Sube tus prendas',
    text: 'Crea una cuenta y sube fotos de cada una de tus prendas, en las que se vea claramente el color, la textura y el estampado. Añade una pequeña descripción de cada una.',
    example: 'Ej: pantalón de pana azul',
    exIcon: 'checkroom',
  },
  {
    icon: 'style',
    title: 'Muestra tus conjuntos',
    text: 'Con las fotos ya subidas puedes mostrarnos las combinaciones que habitualmente te haces. Ponle un nombre a cada una de ellas.',
    example: 'Ej: Conjunto oficina',
    exIcon: 'bookmark',
  },
  {
    icon: 'auto_awesome',
    title: 'Estilistas digitales',
    text: 'Ahora nos toca a nosotros. Con tus prendas y tus combinaciones, nuestro equipo te propondrá nuevas combinaciones y te ayudará a buscar prendas que encajen con tu estilo.',
    example: 'Nuevas combinaciones para ti',
    exIcon: 'stars',
    last: true,
  },
];

const advisory = [
  {
    span: 'md:col-span-7',
    tint: true,
    icon: 'edit_note',
    title: '1. Solicita tu asesoría con un mensaje',
    text: 'Indica en un mensaje qué necesitas resolver. Un asesor revisa tu solicitud, la acepta y se prepara para ayudarte con tu estilo.',
    chips: ['Mensaje con tu objetivo', 'Revisión por un asesor', 'Aceptación directa'],
  },
  {
    span: 'md:col-span-5',
    icon: 'forum',
    title: '2. Chat directo viendo tu armario',
    text: 'Conversa con tu asesor por chat mientras consulta tus prendas y tus conjuntos para darte ideas reales y personalizadas.',
  },
  {
    span: 'md:col-span-5',
    icon: 'styler',
    title: '3. Conjuntos propuestos para ti',
    text: 'El asesor prepara una serie de combinaciones nuevas con tus prendas y, si lo necesitas, te aconseja dónde ir de compras.',
  },
  {
    span: 'md:col-span-7',
    tint: true,
    icon: 'checkroom',
    title: '4. Cierra la asesoría y guárdalos en tu armario',
    text: 'Una vez asesorado, cierra la asesoría y todos los conjuntos propuestos aparecerán automáticamente en tu armario.',
  },
];

export default function WelcomePage() {
  return (
    <div className="w-full min-h-screen bg-surface font-body-md text-on-surface antialiased flex flex-col">
      <WelcomeHeader />

      <main className="w-full pt-20 flex-1">
        {/* Hero */}
        <section className="w-full bg-brand-plum text-on-brand-plum py-10 lg:py-16">
          <div className={`${wrap} flex flex-col items-center text-center gap-6`}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-plum-tint-soft text-brand-burgundy shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-burgundy" aria-hidden="true"></span>
              <span className="font-label-md text-label-md uppercase tracking-wider font-bold">Estilismo digital</span>
            </div>

            <h1 className="font-display-lg text-4xl md:text-6xl font-bold leading-tight text-on-brand-plum text-balance max-w-3xl">
              <em className="italic">Digitaliza</em> tu armario, <em className="italic">multiplica</em> tus posibilidades
            </h1>

            <p className="font-body-lg text-body-lg text-plum-tint-soft max-w-xl text-pretty">
              Vas con prisa y te pones siempre lo mismo.<br />
              Nunca sabes qué cuatro cosas meter en una maleta.<br />
              Te gusta lo que ves en los demás pero no tienes ni idea de dónde lo compran.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
              <Link
                to="/login?mode=register"
                id="heroRegisterBtn"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-brand-burgundy text-on-brand-burgundy text-sm font-bold shadow-md hover:bg-surface-bright hover:text-brand-burgundy transition-colors"
              >
                Crear cuenta
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </Link>
              <a
                href="#como-funciona"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-plum-tint-soft text-brand-burgundy text-sm font-bold hover:bg-plum-tint-mid transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">play_circle</span>
                Ver cómo funciona
              </a>
            </div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="w-full bg-surface-container-low py-10 md:py-16">
          <div className={wrap}>
            <div className="text-center max-w-xl mx-auto mb-10 flex flex-col items-center gap-2">
              <span className={eyebrow}>Paso a paso</span>
              <h2 className={h2}>Tres pasos hacia tu armario digital</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Digitaliza tus prendas, muéstranos tu estilo y deja que nuestros estilistas multipliquen tus combinaciones.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {steps.map((s, i) => (
                <article
                  key={s.title}
                  className="p-6 rounded-3xl bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-plum-tint-soft text-brand-burgundy flex items-center justify-center">
                        <span className="material-symbols-outlined text-[26px]">{s.icon}</span>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full font-label-md text-label-md font-bold ${
                          s.last ? 'bg-brand-burgundy text-on-brand-burgundy' : 'bg-plum-tint-soft text-brand-burgundy'
                        }`}
                      >
                        PASO {i + 1}
                      </span>
                    </div>
                    <h3 className="font-title-lg text-title-lg font-bold text-brand-burgundy">{s.title}</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{s.text}</p>
                  </div>
                  <div
                    className={`p-2 rounded-xl font-label-md text-label-sm flex items-center gap-2 ${
                      s.last
                        ? 'bg-brand-burgundy text-on-brand-burgundy justify-center'
                        : 'bg-plum-tint-soft text-brand-burgundy border border-outline-variant'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[18px] shrink-0 ${s.last ? '' : 'text-brand-plum'}`}>
                      {s.exIcon}
                    </span>
                    <span className="truncate">{s.example}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Asesorías */}
        <section id="asesorias" className={`${wrap} py-10 md:py-16`}>
          <div className="flex flex-col gap-1 mb-10">
            <span className={eyebrow}>Asesorías personalizadas</span>
            <h2 className={h2}>Así funcionan nuestras asesorías</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {advisory.map((a) => (
              <article
                key={a.title}
                className={`${a.span} p-6 sm:p-8 rounded-3xl border border-outline-variant flex flex-col justify-between gap-6 ${
                  a.tint ? 'bg-plum-tint-soft' : 'bg-surface-container-lowest shadow-sm'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div
                    className={`w-11 h-11 rounded-xl text-brand-burgundy flex items-center justify-center ${
                      a.tint ? 'bg-surface-bright shadow-sm' : 'bg-plum-tint-soft'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[24px]">{a.icon}</span>
                  </div>
                  <h3 className="font-headline-md text-headline-md font-bold text-brand-burgundy">{a.title}</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-lg">{a.text}</p>
                </div>
                {a.chips && (
                  <div className="flex flex-wrap gap-2">
                    {a.chips.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface-bright text-brand-burgundy font-label-md text-label-md border border-outline-variant"
                      >
                        <span className="material-symbols-outlined text-[16px]">done</span> {c}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Blog */}
        <section id="blog" className={`${wrap} pb-10 md:pb-16`}>
          <div className="rounded-3xl bg-surface-container p-6 sm:p-10 border border-outline-variant">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <span className={eyebrow}>Blog de OKAREA</span>
                <h2 className={h2}>Tiendas, marcas y estilos para inspirarte</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Explora nuestro blog con sugerencias de tiendas, marcas y estilos seleccionados por nuestros estilistas. Encuentra nueva inspiración y accede directamente a cada tienda.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex items-center gap-2 font-label-md text-sm font-bold text-brand-burgundy">
                    <span className="material-symbols-outlined text-brand-plum text-[20px] shrink-0">article</span>
                    <span>Sugerencias de tiendas, marcas y estilos</span>
                  </div>
                  <div className="flex items-center gap-2 font-label-md text-sm font-bold text-brand-burgundy">
                    <span className="material-symbols-outlined text-brand-plum text-[20px] shrink-0">open_in_new</span>
                    <span>Acceso directo a las tiendas desde el blog</span>
                  </div>
                </div>
                <div>
                  <a
                    href="https://blog.okarea.es"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-brand-burgundy text-on-brand-burgundy text-sm font-bold shadow-md hover:bg-brand-plum transition-colors"
                  >
                    Explorar blog
                    <span className="material-symbols-outlined text-[18px]">arrow_outward</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative w-full h-72 md:h-80 rounded-2xl overflow-hidden border border-outline-variant shadow-md">
                  <img
                    src="https://lh3.googleusercontent.com/aida/ALJJyrAbMs9HqilDuVa3ZZazlvkPCo1SpyirqeZwN-1R2So9wa3oude-42rTlUFBgq-Ye9LI1b4zY-XojQCHUi8Rz_D6RdnFXfaEdbns7-Z5RVcePfo8Q3asgc95C4SPs-FryQCWrRzJycnm1z51g6U8AeqK424zQ09Bc6GgFsqldrKaraGiHef1bhUr2n4oYM1TmFlNFEPCpBFDgmPz_v6Qfo2JWrKX4WvaLcQqD5JwW422JrW5Nfw99wenVX4"
                    alt="Interior de boutique showroom de moda"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-burgundy/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-surface-bright px-4 py-2 rounded-2xl shadow-lg flex items-center gap-2 border border-outline-variant">
                    <div className="w-9 h-9 rounded-full bg-brand-plum text-on-brand-plum flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">auto_stories</span>
                    </div>
                    <div>
                      <p className="font-title-md text-title-md font-bold text-brand-burgundy">Blog &amp; Guía de Tiendas OKAREA</p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Inspiración diaria con acceso directo</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className={`${wrap} pb-10`}>
          <div className="rounded-3xl bg-brand-plum text-on-brand-plum p-6 sm:p-10 md:p-16 shadow-xl flex flex-col items-start gap-6">
            <h2 className="font-headline-xl text-3xl md:text-4xl font-bold text-on-brand-plum text-balance max-w-2xl">
              Crea tu cuenta en OKAREA y empieza a multiplicar tu armario.
            </h2>
            <p className="font-body-lg text-body-lg text-plum-tint-soft max-w-lg">
              Guarda tus prendas y accede a un servicio de asesoría personalizada.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/login?mode=register"
                id="ctaRequestBtn"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-brand-burgundy text-on-brand-burgundy text-sm font-bold shadow-lg hover:bg-surface-bright hover:text-brand-burgundy transition-colors"
              >
                Crear mi cuenta gratis
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
              <Link
                to="/login"
                id="ctaLoginBtn"
                className="px-6 py-3.5 rounded-full bg-plum-tint-soft text-brand-burgundy text-sm font-bold hover:bg-plum-tint-mid transition-colors"
              >
                Ya tengo cuenta
              </Link>
            </div>
          </div>
        </section>
      </main>

      <WelcomeFooter />
    </div>
  );
}
