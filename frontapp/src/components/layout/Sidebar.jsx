import { NavLink } from 'react-router-dom';
import { useNotificaciones } from '../../context/useNotificaciones';

export default function Sidebar() {
  const { totalNoLeidos } = useNotificaciones();

  const getNavClass = ({ isActive }) =>
    isActive
      ? 'flex items-center gap-space-md px-space-md py-space-sm rounded-full transition-all bg-brand-burgundy text-on-brand-burgundy font-title-md font-bold shadow-md'
      : 'flex items-center gap-space-md px-space-md py-space-sm rounded-full text-brand-burgundy hover:bg-white/60 transition-all font-body-md text-body-md font-bold';

  return (
    <aside className="fixed left-0 top-20 bottom-0 w-64 bg-plum-tint-mid border-r border-brand-plum/20 z-40 flex flex-col justify-between py-space-lg shadow-sm">
      <div className="flex flex-col gap-space-lg px-space-md">
        {/* Section 1: Atelier Curation */}
        <div>
          <nav className="flex flex-col gap-space-xs">
            <NavLink to="/prendas" className={getNavClass}>
              <span className="material-symbols-outlined text-[20px]">styler</span>
              <span>Prendas</span>
            </NavLink>
            <NavLink to="/outfits" className={getNavClass}>
              <span className="material-symbols-outlined text-[20px]">auto_awesome_motion</span>
              <span>Outfits</span>
            </NavLink>
            <NavLink to="/asesoria-vip" className={getNavClass}>
              <span className="material-symbols-outlined text-[20px]">diamond</span>
              <span>Asesoría VIP</span>
              {totalNoLeidos > 0 && (
                <span
                  className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-brand-plum text-on-brand-plum text-label-sm font-bold flex items-center justify-center"
                  aria-label={`${totalNoLeidos} mensajes sin leer`}
                >
                  {totalNoLeidos}
                </span>
              )}
            </NavLink>
          </nav>
        </div>
      </div>

    </aside>
  );
}
