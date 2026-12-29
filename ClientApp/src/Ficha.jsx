import React, { useEffect, useRef, useState } from 'react';
import { sugerencias } from './catalogo';

const colores = ['#f6c866', '#ef705f', '#b69af5', '#80c591', '#73c3e8'];

function Imagen({ item }) {
  const [fallo, setFallo] = useState(false);
  return (
    <span className="imagen">
      {item.imagenUrl && !fallo ? (
        <img src={item.imagenUrl} alt="" loading="lazy" draggable="false"
          onError={() => setFallo(true)} />
      ) : <span aria-hidden="true">{item.nombre[0]}</span>}
    </span>
  );
}

function ListaArmas({ armas, completa = false }) {
  return (
    <ul className="armas">
      {armas.map(arma => (
        <li key={arma.nombre} title={arma.nombre + ' · ' + arma.tipo}>
          <Imagen item={arma} />
          <span>{completa ? arma.nombre : arma.etiqueta}</span>
          {completa && <small>{arma.tipo}</small>}
        </li>
      ))}
    </ul>
  );
}

function Atributo({ titulo, texto, clase }) {
  const lineas = (texto || 'Sin datos').split(/, (?=[+-]\d)| y (?=[+-]\d)|(?<=\.)\s+/);
  return (
    <section className={'atributo ' + clase}>
      <h3>{titulo}<span aria-hidden="true">{titulo === 'Ventajas' ? '+' : '−'}</span></h3>
      <div>
        {lineas.map((linea, i) => <p key={i}>{linea}</p>)}
      </div>
    </section>
  );
}

function Atributos({ personaje }) {
  const neutral = /^ninguna/i.test(personaje.desventajas);
  return (
    <div className="atributos">
      <Atributo titulo="Ventajas" texto={personaje.ventajas} clase="positivo" />
      <Atributo titulo="Desventajas" texto={personaje.desventajas} clase={neutral ? 'neutral' : 'negativo'} />
    </div>
  );
}

export function Ficha({ personaje, abrir }) {
  const { nombre, numero, armas, disponible, desbloqueo } = personaje;
  const fija = armas.find(arma => arma.fija);
  const elegibles = armas.some(arma => arma.aElegir);
  const acento = colores[(Number(numero) - 1) % colores.length];

  return (
    <article className="ficha" style={{ '--acento': acento, '--nombre': numero === '01' ? 'white' : acento }}>
      <span className="cinta">Ficha #{numero}</span>
      <span aria-hidden="true" className="numero">Ficha #{numero}</span>
      <div className="retrato"><Imagen item={personaje} /></div>
      <h2>{nombre}</h2>
      <div className="desbloqueo" title={desbloqueo}>
        <b><i className={disponible ? 'abierto' : ''} /> Desbloqueo:</b> {desbloqueo || 'Sin registrar'}
      </div>
      <Atributos personaje={personaje} />
      <section className="equipo">
        <h3>Armas iniciales</h3>
        <p>
          {fija && 'Arma base: ' + fija.etiqueta}
          {fija && elegibles && ' · '}
          {elegibles && 'Elige 1 arma al comenzar'}
          {!armas.length && (personaje.armasTexto || 'Sin datos')}
        </p>
        {armas.length > 0 && (
          <div className="resumen">
            <ListaArmas armas={armas.slice(0, 6)} />
            <button onClick={() => abrir(personaje)} aria-label={'Ver todas las armas de ' + nombre}>
              {armas.length > 6 && <span className="mas">+{armas.length - 6}</span>}
            </button>
          </div>
        )}
      </section>
      <footer>
        <button className="boton" onClick={() => abrir(personaje, true)}>Ver Builds Recomendadas</button>
        <button className="enlace" onClick={() => abrir(personaje)}>Estadísticas completas</button>
      </footer>
    </article>
  );
}

export function Detalle({ personaje, builds, cerrar }) {
  const dialogo = useRef(null);
  useEffect(() => {
    dialogo.current.showModal();
  }, []);

  return (
    <dialog ref={dialogo} onClose={cerrar} aria-labelledby="nombre-detalle"
      onClick={evento => { if (evento.target === dialogo.current) dialogo.current.close(); }}>
      <div className="detalle">
        <button aria-label="Cerrar" className="boton cerrar" onClick={() => dialogo.current.close()}>×</button>
        <h2 id="nombre-detalle">{personaje.nombre}</h2>
        {builds ? (
          <>
            <h3>Builds recomendadas</h3>
            {sugerencias(personaje).map(plan => (
              <section key={plan.titulo}>
                <h4>{plan.titulo}</h4>
                <p>{plan.consejo}</p>
                <ListaArmas armas={plan.armas.slice(0, 4)} completa />
              </section>
            ))}
          </>
        ) : (
          <>
            <p><strong>Desbloqueo:</strong> {personaje.desbloqueo || 'Sin registrar'}</p>
            <Atributos personaje={personaje} />
            <h3>Armas iniciales ({personaje.armas.length})</h3>
            <p>{personaje.armasTexto}</p>
            <ListaArmas armas={personaje.armas} completa />
          </>
        )}
        <a className="enlace" href="https://brotato.wiki.spellsandguns.com/Characters" target="_blank" rel="noreferrer">Wiki de Brotato ↗</a>
      </div>
    </dialog>
  );
}
