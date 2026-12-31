import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import './Sidebar.css';

// Globo personalizado (oceano azul, continentes amarelos) para melhor contraste no menu
const iconGloboTerra = (
  <svg width="20" height="20" viewBox="0 0 24 24" style={{ display: 'block', margin: '0 auto' }} aria-hidden="true">
    <defs>
      <clipPath id="midi-globe-clip">
        <circle cx="12" cy="12" r="10" />
      </clipPath>
    </defs>
    <circle cx="12" cy="12" r="11" fill="#0D47A1" />
    <circle cx="12" cy="12" r="10" fill="#1976D2" />
    <g clipPath="url(#midi-globe-clip)" fill="#FFD600">
      {/* América do Norte e Central */}
      <path d="M3.8 7.5 C4.2 5 7 3.4 10 4.2 C12.2 4.8 12.8 6.4 11.6 7.8 L10.4 8.8 C10.2 10 11.4 10.8 11.5 11.8 L10 11.6 C9 10.4 8 9.8 6.4 10 C4.8 10.2 3.4 9.2 3.8 7.5 Z" />
      {/* Groenlândia */}
      <path d="M13.2 4.1 C14.3 3.7 15.5 4.3 15.3 5.2 C15.1 6 13.8 6.1 13.1 5.5 Z" />
      {/* América do Sul */}
      <path d="M11.2 12 C12.8 11.2 15.4 11.6 16.8 12.8 C18.4 14 18 15.8 16.4 17.2 C15 18.4 13.6 20.2 12.4 21.2 C11.6 19.8 11.4 18 10.6 16.4 C9.8 14.8 9.6 12.8 11.2 12 Z" />
    </g>
  </svg>
);

const menuItems = [
  { path: '/principal', label: 'Principal', icon: '🏠' },
  {
    id: 'ordens',
    label: 'Ordens',
    icon: '📋',
    submenu: [
      { path: '/compra', label: 'Compra' },
      { path: '/venda', label: 'Venda' },
      { path: '/bonificacao', label: 'Bonificação' },
    ],
  },
  { path: '/lancamentos', label: 'Lançamentos', icon: '📝' },
  { path: '/carteira', label: 'Carteira', icon: '💼' },
  { path: '/recebiveis', label: 'Proventos', icon: '💰' },
  { path: '/renda-fixa', label: 'Renda Fixa', icon: '🔒' },
  { path: '/rendimentos', label: 'Calendário', icon: '📅' },
  { path: '/ranking', label: 'Ranking', icon: '🏆' },
  { path: '/graficos', label: 'Gráficos', icon: '📊' },
  { path: '/irrf', label: 'IRRF', icon: '🧾' },
  { path: '/irrf2', label: 'IRPF (Centro)', icon: '📋' },
  { path: '/relatorios', label: 'Relatórios', icon: '📄' },
  { path: '/conferencia', label: 'Simulado', icon: '🔍' },
  { path: '/midi', label: 'MIDI', icon: iconGloboTerra },
  { path: '/meta', label: 'Meta', icon: '🎯' },
];

function Sidebar() {
  const [openMenus, setOpenMenus] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const toggleMenu = (id) => {
    setOpenMenus((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
  };

  const navigate = () => {
    setOpenMenus([]);
    setSidebarOpen(false);
  };

  const isActivePath = (path) => location.pathname === path;
  const isMenuActive = (item) => {
    if (item.path) return isActivePath(item.path);
    if (item.submenu) return item.submenu.some((sub) => isActivePath(sub.path));
    return false;
  };

  return (
    <>
      <button
        className="sidebar-toggle"
        onClick={() => setSidebarOpen((prev) => !prev)}
        aria-label={sidebarOpen ? 'Fechar menu' : 'Abrir menu'}
      >
        {sidebarOpen ? '✕' : '☰'}
      </button>

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h1 className="app-title">📊 InvestPro</h1>
          <p className="app-subtitle">Carteira de Investimentos</p>
        </div>

        <nav className="menu">
          {menuItems.map((item) => (
            <div key={item.id || item.path} className={`menu-group ${openMenus.includes(item.id) ? 'open' : ''}`}>
              {item.submenu ? (
                <>
                  <button
                    className={`menu-item ${isMenuActive(item) ? 'active' : ''}`}
                    onClick={() => toggleMenu(item.id)}
                    title={item.label}
                  >
                    <span className="menu-item-icon">{item.icon}</span>
                    <span className="menu-item-label">{item.label}</span>
                    <span className="menu-arrow">▼</span>
                  </button>
                  <div className="submenu">
                    {item.submenu.map((sub) => (
                      <NavLink
                        key={sub.path}
                        to={sub.path}
                        className={({ isActive }) => `submenu-item ${isActive ? 'active' : ''}`}
                        onClick={navigate}
                      >
                        {sub.label}
                      </NavLink>
                    ))}
                  </div>
                </>
              ) : (
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}
                  onClick={navigate}
                  title={item.label}
                >
                  <span className="menu-item-icon">{item.icon}</span>
                  <span className="menu-item-label">{item.label}</span>
                </NavLink>
              )}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p>v1.0.0</p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
