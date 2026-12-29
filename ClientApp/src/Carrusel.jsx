import React, { useEffect, useRef, useState } from 'react';
import { Ficha } from './Ficha';

const pantallaGrande = window.matchMedia('(min-width: 980px)');
const circular = (indice, total) => ((indice % total) + total) % total;

export default function Carrusel({ personajes, abrir }) {
  const [inicio, setInicio] = useState(0);
  const [grande, setGrande] = useState(pantallaGrande.matches);
  const gesto = useRef(null);
  const deslizado = useRef(false);
  const total = personajes.length;
  const visibles = Math.min(grande ? 2 : 1, total);
  const navegable = total > visibles;
  const actual = circular(inicio, total);

  useEffect(() => {
    function ajustar() {
      setGrande(pantallaGrande.matches);
    }
    pantallaGrande.addEventListener('change', ajustar);
    return () => pantallaGrande.removeEventListener('change', ajustar);
  }, []);

  useEffect(() => {
    if (!navegable) return;
    function teclado(evento) {
      if (evento.target.closest('input, dialog') || evento.altKey || evento.ctrlKey || evento.metaKey) return;
      if (evento.key === 'ArrowLeft') setInicio(valor => valor - 1);
      if (evento.key === 'ArrowRight') setInicio(valor => valor + 1);
    }
    window.addEventListener('keydown', teclado);
    return () => window.removeEventListener('keydown', teclado);
  }, [navegable]);

  function empezar(evento) {
    if (!evento.isPrimary || evento.button !== 0) return;
    deslizado.current = false;
    gesto.current = { x: evento.clientX, y: evento.clientY };
    evento.target.setPointerCapture(evento.pointerId);
  }

  function terminar(evento) {
    if (!gesto.current || !evento.isPrimary) return;
    const dx = evento.clientX - gesto.current.x;
    const dy = evento.clientY - gesto.current.y;
    gesto.current = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      deslizado.current = true;
      setInicio(valor => valor + (dx < 0 ? 1 : -1));
    }
  }

  // Conserva las fichas vecinas durante la transición, incluso al dar la vuelta.
  const margen = navegable ? 2 : 0;
  const posiciones = Array.from({ length: visibles + 2 * margen }, (_, i) => i - margen);
  const puntos = Math.min(total, 6);
  const primerPunto = Math.max(0, Math.min(actual - 2, total - puntos));
  const ultimo = circular(actual + visibles - 1, total) + 1;
  const rango = visibles === 1 ? actual + 1 : (actual + 1) + (ultimo === 1 ? ' y ' : '–') + ultimo;

  return (
    <section aria-label="Carrusel de personajes" className="carrusel">
      <div className="ventana" style={{ '--visibles': visibles }}
        onPointerDown={navegable ? empezar : undefined} onPointerUp={terminar}
        onPointerCancel={() => { gesto.current = null; }}
        onClickCapture={evento => { if (deslizado.current && evento.detail) evento.stopPropagation(); }}>
        {posiciones.map(posicion => {
          const indice = inicio + posicion;
          const lateral = posicion < 0 || posicion >= visibles;
          return (
            <div key={indice} className={'diapositiva' + (lateral ? ' lateral' : '')}
              inert={lateral} style={{ '--posicion': posicion }}>
              <Ficha personaje={personajes[circular(indice, total)]} abrir={abrir} />
            </div>
          );
        })}
      </div>
      {navegable && (
        <>
          <button className="flecha anterior" aria-label="Personaje anterior" onClick={() => setInicio(inicio - 1)} />
          <button className="flecha siguiente" aria-label="Personaje siguiente" onClick={() => setInicio(inicio + 1)} />
          <div className="puntos">
            {Array.from({ length: puntos }, (_, i) => {
              const destino = primerPunto + i;
              return (
                <button key={destino} aria-label={'Ir a ' + personajes[destino].nombre}
                  aria-current={destino === actual} onClick={() => setInicio(inicio + destino - actual)} />
              );
            })}
          </div>
        </>
      )}
      <p className="contador" role="status">
        Mostrando {rango} de {total} {total === 1 ? 'personaje' : 'personajes'}
        {navegable && ' • Desliza o usa las flechas'}
      </p>
    </section>
  );
}
