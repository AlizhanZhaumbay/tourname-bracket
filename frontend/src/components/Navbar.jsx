import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <NavLink to="/" className="navbar__brand">
        <span className="navbar__logo">🏆</span> Tournament Bracket
      </NavLink>
      <nav className="navbar__links">
        <NavLink to="/" end>Tournaments</NavLink>
        {user && <NavLink to="/manage">Manage</NavLink>}
        {user && <NavLink to="/profile">Profile</NavLink>}
      </nav>
      <div className="navbar__user">
        {user ? (
          <>
            <span className="navbar__name">@{user.username}</span>
            <button type="button" className="btn btn--ghost" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="btn btn--ghost">Log in</NavLink>
            <NavLink to="/register" className="btn btn--primary">Sign up</NavLink>
          </>
        )}
      </div>
    </header>
  )
}
