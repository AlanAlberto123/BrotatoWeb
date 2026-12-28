import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './catalogo.css';

function ArmasIniciales({ armas, descripcion }) {
  if (armas.length === 0) {
    return <p className="sin-armas"><strong>Armas iniciales</strong> {descripcion || 'Sin datos'}</p>;
  }

  return (
    <details className="armas">
      <summary>
        <span>Armas iniciales <span className="cantidad-armas">{armas.length}</span></span>
        <span className="flecha" aria-hidden="true">↘</span>
      </summary>
      <ul>
        {armas.map(arma => (
          <li key={arma.nombre}>
            {arma.imagenUrl && <img src={arma.imagenUrl} alt="" width="40" height="40" loading="lazy" />}
            <div><strong>{arma.nombre}</strong><small>{arma.tipo}</small></div>
          </li>
        ))}
      </ul>
    </details>
  );
}

function FichaPersonaje({ personaje }) {
  return (
    <article className="ficha">
      <header className="ficha-cabecera">
        {personaje.imagenUrl && (
          <div className="marco-retrato">
            <img src={personaje.imagenUrl} alt="" width="88" height="88" loading="lazy" />
          </div>
        )}
        <div>
          <h2>{personaje.nombre}</h2>
          <p>{personaje.desbloqueo || 'Desbloqueo sin registrar'}</p>
        </div>
      </header>
      <dl className="atributos">
        <div className="ventajas">
          <dt>Ventajas</dt>
          <dd>{personaje.ventajas || 'Sin datos'}</dd>
        </div>
        <div className="desventajas">
          <dt>Desventajas</dt>
          <dd>{personaje.desventajas || 'Sin datos'}</dd>
        </div>
      </dl>
      <ArmasIniciales armas={personaje.armas} descripcion={personaje.armasTexto} />
    </article>
  );
}

function App() {
  const [personajes, setPersonajes] = useState(null);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    const controlador = new AbortController();

    async function cargar() {
      try {
        const respuesta = await fetch('/api/personajes', { signal: controlador.signal });
        const datos = await respuesta.json();
        if (!respuesta.ok) {
          throw new Error(datos.detail ?? 'No se pudo cargar el catálogo.');
        }
        setPersonajes(datos);
      } catch (fallo) {
        if (!controlador.signal.aborted) {
          setError(fallo.message);
        }
      }
    }

    cargar();
    return () => controlador.abort();
  }, []);

  const consulta = busqueda.trim().toLocaleLowerCase('es');
  const filtrados = personajes?.filter(personaje =>
    personaje.nombre.toLocaleLowerCase('es').includes(consulta));
  const destacado = personajes?.find(personaje => personaje.nombre === 'Well Rounded');

  return (
    <>
      <header className="barra">
        <div className="contenedor barra-contenido">
          <a className="marca" href="/">Brotato<span>Web</span></a>
          <a className="enlace-wiki" href="https://brotato.wiki.spellsandguns.com/Characters">Wiki de Brotato ↗</a>
        </div>
      </header>
      <main className="contenedor">
        <section className="portada" aria-labelledby="titulo">
          <div>
            <h1 id="titulo">Personajes</h1>
            <p>Consulta cómo se desbloquean, qué habilidades tienen y con qué armas empiezan.</p>
          </div>
          {destacado?.imagenUrl && (
            <div className="portada-retrato" aria-hidden="true">
              <img src={destacado.imagenUrl} alt="" width="132" height="132" />
            </div>
          )}
        </section>
        {error ? (
          <p className="estado" role="alert">{error}</p>
        ) : personajes === null ? (
          <p className="estado" role="status">Cargando personajes…</p>
        ) : personajes.length === 0 ? (
          <p className="estado" role="status">La tabla de personajes está vacía. Importa el catálogo en Neon para mostrarlo aquí.</p>
        ) : (
          <section className="catalogo" aria-label="Catálogo de personajes">
            <div className="controles">
              <div className="buscador">
                <label htmlFor="buscar">Buscar personaje</label>
                <input id="buscar" type="search" value={busqueda}
                  onChange={evento => setBusqueda(evento.target.value)} placeholder="Ej. Ranger" />
              </div>
              <p className="resultados" role="status">
                {filtrados.length} {filtrados.length === 1 ? 'personaje' : 'personajes'}
              </p>
            </div>
            {filtrados.length === 0 ? (
              <p className="estado">No hay personajes que coincidan con «{busqueda.trim()}».</p>
            ) : (
              <div className="fichas">
                {filtrados.map(personaje => <FichaPersonaje key={personaje.nombre} personaje={personaje} />)}
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
