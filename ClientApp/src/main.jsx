import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { faDiscord, faSteam } from '@fortawesome/free-brands-svg-icons';
import '@fontsource/lilita-one/latin-400.css';
import '@fontsource/roboto-condensed/latin-400.css';
import '@fontsource/roboto-condensed/latin-700.css';
import { filtros, prepararCatalogo } from './catalogo';
import Carrusel from './Carrusel';
import { Ficha, Detalle } from './Ficha';
import marca from './marca.png';
import './catalogo.css';

function Red({ icono, titulo, url }) {
  const [ancho, alto, , , ruta] = icono.icon;
  return (
    <a className="boton" aria-label={titulo} title={titulo} href={url} target="_blank" rel="noreferrer">
      <svg aria-hidden="true" viewBox={'0 0 ' + ancho + ' ' + alto}><path fill="currentColor" d={ruta} /></svg>
    </a>
  );
}

function App() {
  const [personajes, setPersonajes] = useState(null);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('Todos');
  const [cuadricula, setCuadricula] = useState(false);
  const [detalle, setDetalle] = useState(null);

  useEffect(() => {
    const controlador = new AbortController();
    async function cargar() {
      try {
        const respuesta = await fetch('/api/personajes', { signal: controlador.signal });
        const datos = await respuesta.json();
        if (!respuesta.ok) throw new Error(datos.detail ?? 'No se pudo cargar el catálogo.');
        setPersonajes(prepararCatalogo(datos));
      } catch (fallo) {
        if (!controlador.signal.aborted) setError(fallo.message);
      }
    }
    cargar();
    return () => controlador.abort();
  }, []);

  function abrir(personaje, builds = false) {
    setDetalle({ personaje, builds });
  }

  const consulta = busqueda.trim().toLocaleLowerCase('es');
  const resultados = personajes?.filter(personaje =>
    filtros[filtro](personaje) && personaje.nombre.toLocaleLowerCase('es').includes(consulta));

  return (
    <>
      <header className="barra">
        <a href="/" className="marca"><img src={marca} alt="BrotatoWeb" /></a>
        <label className="buscar">
          <input type="search" aria-label="Buscar personaje" placeholder="Buscar personaje..."
            value={busqueda} onChange={evento => setBusqueda(evento.target.value)} />
        </label>
        <span className="boton" title="Español">ES</span>
        <Red icono={faDiscord} titulo="Brotato en Discord" url="https://discord.com/game/brotato-1124351818437242910" />
        <Red icono={faSteam} titulo="Brotato en Steam" url="https://store.steampowered.com/app/1942280/Brotato/" />
      </header>
      <main>
        <div className="portada">
          <h1>Ficha de personajes — {cuadricula ? 'Cuadrícula' : 'Carrusel interactivo'}</h1>
          <p>Explora todas las estadísticas, ventajas, desventajas y armas iniciales de los personajes de Brotato</p>
        </div>
        {error ? <p className="estado" role="alert">{error}</p>
          : !personajes ? <p className="estado" role="status">Cargando personajes…</p>
          : !personajes.length ? <p className="estado" role="status">El catálogo está vacío.</p>
          : (
            <>
              <div className="controles">
                <div className="filtros" role="group" aria-label="Filtrar personajes">
                  {Object.keys(filtros).map(nombre => (
                    <button key={nombre} className="boton" aria-pressed={filtro === nombre}
                      onClick={() => setFiltro(nombre)}>
                      {nombre}{nombre === 'Todos' && ' (' + personajes.length + ')'}
                    </button>
                  ))}
                </div>
                <div className="vistas" role="group" aria-label="Vista">
                  Vista:
                  <button className="boton" aria-pressed={!cuadricula} onClick={() => setCuadricula(false)}>
                    <i className="icono-carrusel" />Carrusel
                  </button>
                  <button className="boton" aria-pressed={cuadricula} onClick={() => setCuadricula(true)}>
                    <i className="icono-cuadricula" />Cuadrícula
                  </button>
                </div>
              </div>
              {!resultados.length ? (
                <div className="estado" role="status">
                  <p>No hay personajes que coincidan con tu búsqueda y filtro.</p>
                  <button className="boton" onClick={() => { setBusqueda(''); setFiltro('Todos'); }}>Ver todos</button>
                </div>
              ) : cuadricula ? (
                <section className="cuadricula" aria-label="Cuadrícula de personajes">
                  {resultados.map(personaje => <Ficha key={personaje.numero} personaje={personaje} abrir={abrir} />)}
                </section>
              ) : (
                <Carrusel key={filtro + consulta} personajes={resultados} abrir={abrir} />
              )}
            </>
          )}
      </main>
      {detalle && <Detalle {...detalle} cerrar={() => setDetalle(null)} />}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
