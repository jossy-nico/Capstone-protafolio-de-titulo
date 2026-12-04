import { useState } from 'react'

export default function PrimerIngresoEmpleado({ token, usuario, onSalir }) {
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const valida = nueva.length >= 8 && nueva.length <= 72 && /[A-Z]/.test(nueva) &&
    /[a-z]/.test(nueva) && /[0-9]/.test(nueva) && /[^A-Za-z0-9\s]/.test(nueva)

  async function cambiar(e) {
    e.preventDefault()
    setError('')
    if (!valida) return setError('La nueva contraseña necesita de 8 a 72 caracteres, mayúscula, minúscula, número y símbolo.')
    if (nueva !== confirmacion) return setError('Las contraseñas nuevas no coinciden.')
    if (actual === nueva) return setError('La contraseña nueva debe ser diferente de la actual.')
    setCargando(true)
    try {
      const response = await fetch(`/api/usuarios/${usuario.idUsuario}/cambiar-password`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ passwordActual: actual, passwordNueva: nueva })
      })
      if (!response.ok) {
        const detalle = await response.text()
        throw new Error((response.status === 401 || response.status === 403)
          ? 'La sesión no está autorizada. Inicia sesión nuevamente.'
          : detalle || `Error HTTP ${response.status}`)
      }
      setActual(''); setNueva(''); setConfirmacion('')
      onSalir()
    } catch (err) { setError(err.message || 'No fue posible actualizar la contraseña.') }
    finally { setCargando(false) }
  }

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#edf4ee', padding: 24 }}>
      <section style={{ maxWidth: 460, width: '100%', padding: 32, background: '#fff', borderRadius: 18 }}>
        <h1>Primer ingreso del empleado</h1>
        <p>Hola, {usuario.nombre}. Debes cambiar tu contraseña temporal antes de continuar.</p>
        <p>Este acceso no habilita el panel de administración.</p>
        <form onSubmit={cambiar} style={{ display: 'grid', gap: 12 }}>
          <label htmlFor="hu06-actual">Contraseña temporal</label>
          <input id="hu06-actual" required type="password" autoComplete="current-password" value={actual} onChange={e => setActual(e.target.value)} disabled={cargando}/>
          <label htmlFor="hu06-nueva">Nueva contraseña</label>
          <input id="hu06-nueva" required type="password" autoComplete="new-password" value={nueva} onChange={e => setNueva(e.target.value)} disabled={cargando}/>
          <small>8 a 72 caracteres; mayúscula, minúscula, número y carácter especial.</small>
          <label htmlFor="hu06-confirmacion">Confirmar contraseña</label>
          <input id="hu06-confirmacion" required type="password" autoComplete="new-password" value={confirmacion} onChange={e => setConfirmacion(e.target.value)} disabled={cargando}/>
          {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}
          <button disabled={cargando || !actual || !nueva || !confirmacion} type="submit">{cargando ? 'Actualizando…' : 'Cambiar contraseña'}</button>
        </form>
        <button type="button" onClick={onSalir}>Salir</button>
      </section>
    </main>
  )
}
