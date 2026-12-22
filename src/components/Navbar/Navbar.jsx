import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import './Navbar.css'

const navItems = [
    {
        to: '/',
        end: true,
        icon: 'home',
        label: 'Home',
    },
    {
        to: '/calcolo-codice-fiscale',
        end: false,
        icon: 'badge',
        label: 'Codice Fiscale',
    },
    {
        to: '/decodifica-codice-fiscale',
        icon: 'manage_search',
        label: 'Decodifica CF',
    },
    {
        to: '/partita-iva',
        icon: 'receipt_long',
        label: 'Partita IVA',
    },
    {
        to: '/iban',
        icon: 'account_balance',
        label: 'Calcolo IBAN',
    },
]

function Navbar() {
    const { pathname } = useLocation()
    const listaRef = useRef(null)

    // Su schermi stretti la barra scorre: porta in vista la voce della pagina corrente
    useEffect(() => {
        listaRef.current
            ?.querySelector('.navbar-link--active')
            ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }, [pathname])

    return (
        <nav className="app-navbar" aria-label="Navigazione principale">
            <ul className="navbar-list" ref={listaRef}>
                {navItems.map(({ to, end, icon, label }) => (
                    <li key={to} className="navbar-item">
                        <NavLink
                            to={to}
                            end={end}
                            className={({ isActive }) =>
                                'navbar-link' + (isActive ? ' navbar-link--active' : '')
                            }
                        >
                            <span className="material-symbols-outlined navbar-icon">{icon}</span>
                            <span className="navbar-label">{label}</span>
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    )
}

export default Navbar
