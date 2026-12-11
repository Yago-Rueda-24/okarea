import { Link } from 'react-router-dom';
import WelcomeHeader from '../components/welcome/WelcomeHeader';
import WelcomeFooter from '../components/welcome/WelcomeFooter';

export default function WelcomePage() {
  return (
    <div className="w-full min-h-screen bg-surface font-body-md text-on-surface antialiased flex flex-col">
      {/* 1. Fixed Editorial Header */}
      <WelcomeHeader />

      <main className="w-full pt-20 bg-surface flex-1">
        <div className="flex flex-col w-full">
          {/* 2. Hero Editorial Section */}
          <section className="relative w-full px-gutter lg:px-margin pt-space-lg pb-space-xl overflow-hidden">
            {/* Subtle Ambient Blur Orbs */}
            <div className="absolute -top-24 right-1/4 w-96 h-96 bg-primary-fixed/30 rounded-full blur-3xl pointer-events-none -z-10"></div>
            <div className="absolute top-1/2 -left-20 w-80 h-80 bg-secondary-container/20 rounded-full blur-3xl pointer-events-none -z-10"></div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
              {/* Left Column: Editorial Copy */}
              <div className="lg:col-span-12 flex flex-col items-center justify-center space-y-space-md z-10 text-center">
                

                <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight leading-[1.08]">
                  <span className="italic font-normal text-primary">Digitaliza</span> tu armario, <span className="italic font-normal text-primary">multiplica</span> tus posibilidades
                </h1>

                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl text-primary/90">
                  Sube las fotos de las prendas de tu armario y descubre todo lo que puedes crear con ellas. Porque vestir no es solo elegir ropa, es una forma de expresar quien eres.
                </p>

                {/* CTA Action Group */}
                <div className="flex flex-wrap items-center justify-center gap-space-md pt-space-sm w-full">
                  <Link
                    to="/login"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-space-sm px-space-xl py-space-md rounded-xl bg-primary hover:bg-primary-container text-on-primary transition-all duration-300 shadow-md group cursor-pointer"
                    id="heroRegisterBtn"
                  >
                    <span className="font-label-md text-label-md uppercase tracking-wider">
                      Crear una cuenta
                    </span>
                    <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </Link>

                  <a
                    className="flex-1 sm:flex-none inline-flex items-center justify-center px-space-lg py-space-md rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface transition-all duration-300 cursor-pointer"
                    href="#pilares"
                  >
                    <span className="font-label-md text-label-md uppercase tracking-wider">
                      Explorar el Concepto
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Section 2: Los Tres Pilares del Atelier */}
          <section className="w-full px-gutter lg:px-margin py-space-xl" id="pilares">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-xl">
              <div>
                <h2 className="font-headline-xl text-headline-xl text-on-surface mt-1 text-primary">
                  Los tres pasos a seguir
                </h2>
              </div>
            </div>

            {/* Editorial Pillars Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
              {/* Pilar 01 */}
              <article className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-md flex flex-col group hover:-translate-y-1 transition-all duration-300">
                <div className="relative h-64 overflow-hidden bg-surface-container">
                  <img
                    alt="Pilar 1: Armario Digital"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuB-rwfy4YSpUFv06ZHgIYV-4q57RTrFtY8wmdVH9h0nCiL6P81DDXh0lJP9JrhpgwWWoyvKXhjMoGcoOBCCJYxFnL5Ekt5hXCiKclcBU0w3pOj2wciHsFqh5rDQ_JEPN1FXwbkEQnOAfaIRjOHA_-5HO7mIK8czOFAAt8G1L7PfjcX_YJul2zN9x7Ktv6sNT77CZ9sFj9hysKuwXgaZSAq1_lIWPTp__cazeJNJMvY"
                  />
                  <span className="absolute top-4 left-4 bg-inverse-surface text-inverse-on-surface font-label-sm text-label-sm px-2.5 py-1 rounded">
                    01
                  </span>
                </div>
                <div className="p-space-lg flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-headline-md text-headline-md text-on-surface mb-2">
                      Mi Armario Digital
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                      Aporta fotografias de cada una de tus prendas para digitalizarlas en nuestro sistemas.
                    </p>
                  </div>
                  <div className="pt-space-md mt-space-md flex items-center justify-between border-t border-surface-container-high/40">
                    <span className="material-symbols-outlined text-outline text-[18px]">
                      photo_camera
                    </span>
                  </div>
                </div>
              </article>

              {/* Pilar 02 */}
              <article className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-md flex flex-col group hover:-translate-y-1 transition-all duration-300">
                <div className="relative h-64 overflow-hidden bg-surface-container">
                  <img
                    alt="Pilar 2: Lookbook & Canvas"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBrLYpcoyC7E5n0gnc9fiOkB1L_Sjp9JMwdtB9pZ6O1gSCN4X3-UcM2gdmWWqpL3EXcwg4M-v-duwarLeCg1bUNwEC2GgPzmmlDeJGQ6mkSP7qh3IMRnPrIbnv-nhB85zjxQlZynwPoncJftwv_w3qmRWWJHgycx6RTgZjf9vRVgwByh8SFYLk15yWBPZWb0eZGqcS0b9GZsaED74bj13bUlIivWUpxpfQZGmOP73U"
                  />
                  <span className="absolute top-4 left-4 bg-inverse-surface text-inverse-on-surface font-label-sm text-label-sm px-2.5 py-1 rounded">
                    02
                  </span>
                </div>
                <div className="p-space-lg flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-headline-md text-headline-md text-on-surface mb-2">
                      Constructor de Outfits
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                      Construye tus looks habituales, con las prendas que has subido.
                    </p>
                  </div>
                  <div className="pt-space-md mt-space-md flex items-center justify-between border-t border-surface-container-high/40">
                    <span className="material-symbols-outlined text-outline text-[18px]">
                      layers
                    </span>
                  </div>
                </div>
              </article>

              {/* Pilar 03 */}
              <article className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-md flex flex-col group hover:-translate-y-1 transition-all duration-300">
                <div className="relative h-64 overflow-hidden bg-surface-container">
                  <img
                    alt="Pilar 3: Consultoría Residencial"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBsRR0QmXP2WCwj-VaGm5BRPcVzBjgZkVl8d3XbOCC9ubwuZHgM_5Vgu87EJH2Qerng3R-lLuFFW1sStemEuxFaWuRmTnjnoqmxhBIFh1WMUCLCtE016iU398768iygOdcJyvnNKPAXJaSDv8a2yVbJx22Ij5UiH3HlYbopMo4FgO3sdJKKUU_SW1PHE188lP4C5dse5XwlWjeyNw2bXIucWPor4PGXjiBnDuRiuh0"
                  />
                  <span className="absolute top-4 left-4 bg-inverse-surface text-inverse-on-surface font-label-sm text-label-sm px-2.5 py-1 rounded">
                    03
                  </span>
                </div>
                <div className="p-space-lg flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-headline-md text-headline-md text-on-surface mb-2">
                      Asesoría Personalizada
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                      Solicita asesorias personalizadas para que un estilista pueda ayudarte a crear nuevos outfits y te asosere en la compra de nuevas prendas que complementen tu armario.
                    </p>
                  </div>
                  <div className="pt-space-md mt-space-md flex items-center justify-between border-t border-surface-container-high/40">
                    <span className="material-symbols-outlined text-outline text-[18px]">
                      video_camera_front
                    </span>
                  </div>
                </div>
              </article>
            </div>
          </section>

          {/* 5. Section 3: Inspiración & Blog */}
          <section className="w-full bg-surface-container-low py-space-xl px-gutter lg:px-margin">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
              {/* Editorial Content */}
              <div className="lg:col-span-6 space-y-space-md">
                <h2 className="font-headline-xl text-headline-xl text-on-surface text-primary ">
                  Visita nuestro Blog para descubrir nuevas firmas de moda
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed text-primary/90">
                  A través de nuestro blog podrás encontrar nuestras propuestas en moda, calzado y accesorios para hombre y mujer.
                </p>

               

                {/* CTA Button */}
                <div className="pt-space-md">
                  <a
                    href="https://blog.okarea.es"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-space-sm px-space-xl py-space-md rounded-xl bg-primary hover:bg-primary-container text-on-primary transition-all duration-300 shadow-md group cursor-pointer"
                  >
                    <span className="font-label-md text-label-md uppercase tracking-wider">
                      Explorar Blog
                    </span>
                    <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                      arrow_outward
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 6. Section 4: Llamada a la Acción Final (CTA Welcome) */}
          <section className="w-full px-gutter lg:px-margin py-space-xl">
            <div className="relative w-full rounded-2xl bg-primary text-inverse-on-surface p-space-xl md:p-20 overflow-hidden shadow-2xl c">
              {/* Decorative Background Shimmer */}
              <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute left-1/3 top-0 w-80 h-80 bg-secondary/10 rounded-full blur-2xl pointer-events-none"></div>

              <div className="relative z-10 max-w-2xl space-y-space-md">
                <h2 className="font-display-lg text-display-lg font-serif text-inverse-on-surface leading-tight">
                  Crea tu cuenta en OKAREA.
                </h2>

                {/* CTA Buttons inside Card */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-space-md pt-space-md">
                  <Link
                    to="/login?mode=register"
                    className="inline-flex items-center justify-center gap-space-sm px-space-xl py-space-md rounded-xl bg-surface hover:bg-surface-container text-primary transition-all duration-300 font-label-md text-label-md uppercase tracking-wider shadow-lg group cursor-pointer"
                    id="ctaRequestBtn"
                  >
                    <span>Registro</span>
                    <span className="material-symbols-outlined text-[18px] bg-primary/20 p-1.5 rounded-lg group-hover:bg-primary/30 group-hover:translate-x-1 transition-all duration-300">
                      lock_open
                    </span>
                  </Link>

                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center px-space-lg py-space-md rounded-xl bg-inverse-surface hover:bg-surface/10 text-inverse-on-surface transition-all duration-300 font-label-md text-label-md uppercase tracking-wider cursor-pointer"
                    id="ctaLoginBtn"
                  >
                    <span>ACCESO</span>
                  </Link>
                </div>

              </div>
            </div>
          </section>
        </div>
      </main>

      {/* 7. Footer */}
      <WelcomeFooter />
    </div>
  );
}
