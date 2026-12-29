import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Ficha } from './Ficha';

export default function Carrusel({ personajes, abrir }) {
  const [posicion, setPosicion] = useState(0);
  const gesto = useRef(null);
  const deslizado = useRef(false);
  const total = personajes.length;
  const navegable = total > 1;
  const actual = ((posicion % total) + total) % total;

  const mover = useCallback(pasos => {
    setPosicion(anterior => anterior + pasos);
  }, []);

  useEffect(() => {
    if (!navegable) return;
    function teclado(evento) {
      if (evento.target.closest('input, dialog') || evento.altKey || evento.ctrlKey || evento.metaKey) return;
      if (evento.key === 'ArrowLeft') mover(-1);
      if (evento.key === 'ArrowRight') mover(1);
    }
    window.addEventListener('keydown', teclado);
    return () => window.removeEventListener('keydown', teclado);
  }, [navegable, mover]);

  function empezar(evento) {
    if (!evento.isPrimary || evento.button !== 0) return;
    deslizado.current = false;
    gesto.current = { x: evento.clientX, y: evento.clientY };
    evento.target.setPointerCapture(evento.pointerId);
  }

  function arrastrar(evento) {
    if (!gesto.current || !evento.isPrimary) return;
    const dx = evento.clientX - gesto.current.x;
    if (Math.abs(dx) < 6 && !deslizado.current) return;
    deslizado.current = true;
    const limite = evento.currentTarget.clientWidth * 0.22;
    const distancia = Math.max(-limite, Math.min(dx, limite));
    evento.currentTarget.style.setProperty('--arrastre', distancia + 'px');
  }

  function terminar(evento) {
    if (!gesto.current || !evento.isPrimary) return;
    const dx = evento.clientX - gesto.current.x;
    const dy = evento.clientY - gesto.current.y;
    gesto.current = null;
    evento.currentTarget.style.removeProperty('--arrastre');
    if (evento.type === 'pointerup' && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      deslizado.current = true;
      mover(dx < 0 ? 1 : -1);
    }
  }

  const puntos = Math.min(total, 6);
  const primerPunto = Math.max(0, Math.min(actual - 2, total - puntos));
  // Las dos fichas exteriores entran en escena al avanzar, incluso al dar la vuelta.
  const lugares = navegable ? [-2, -1, 0, 1, 2] : [0];

  return (
    <section aria-label="Carrusel de personajes" className="carrusel">
      <div className="ventana"
        onPointerDown={navegable ? empezar : undefined} onPointerUp={terminar}
        onPointerMove={arrastrar} onPointerCancel={terminar}
        onClickCapture={evento => { if (deslizado.current && evento.detail) evento.stopPropagation(); }}>
        {lugares.map(lugar => {
          const personaje = personajes[(actual + lugar + total) % total];
          const lateral = Math.abs(lugar) === 1;
          return (
            <div key={posicion + lugar} className="diapositiva"
              data-distancia={Math.abs(lugar)} style={{ '--lugar': lugar }}>
              <div inert={lugar !== 0} className="contenido-ficha">
                <Ficha personaje={personaje} abrir={abrir} />
              </div>
              {lateral && (
                <button className="seleccionar" aria-label={'Mostrar ' + personaje.nombre}
                  onClick={() => mover(lugar)} />
              )}
            </div>
          );
        })}
      </div>
      {navegable && (
        <>
          <button className="flecha anterior" aria-label="Personaje anterior" onClick={() => mover(-1)} />
          <button className="flecha siguiente" aria-label="Personaje siguiente" onClick={() => mover(1)} />
          <div className="puntos">
            {Array.from({ length: puntos }, (_, i) => {
              const destino = primerPunto + i;
              return (
                <button key={destino} aria-label={'Ir a ' + personajes[destino].nombre}
                  aria-current={destino === actual} onClick={() => mover(destino - actual)} />
              );
            })}
          </div>
        </>
      )}
      <p className="contador" role="status">
        Mostrando {actual + 1} de {total} {total === 1 ? 'personaje' : 'personajes'}
        {navegable && ' • Desliza o usa las flechas'}
      </p>
    </section>
  );
}
