const primeros = ['Well Rounded', 'Ranger', 'Mage', 'Brawler', 'Crazy'];
const favoritas = ['Pistol', 'Knife', 'Stick', 'Wrench', 'Double Barrel Shotgun', 'SMG'];
const distancia = new Set([
  'Blowgun', 'Blunderbuss', 'Carbon Bow', 'Crossbow', 'Double Barrel Shotgun', 'Fireball',
  'Flute', 'Ghost Scepter', 'Grenade Launcher', 'Harpoon Gun', 'Icicle', 'Javelin',
  'Laser Gun', 'Lute', 'Machine Gun', 'Medical Gun', 'Minigun', 'Molotov Cocktail',
  'Pan Flute', 'Pistol', 'Potato Thrower', 'Railgun', 'Revolver', 'Rocket Launcher',
  'Shredder', 'Shuriken', 'Slingshot', 'SMG', 'Sticky Grenade', 'Taser', 'Tranq Rifle', 'Wand',
]);

const traducciones = {
  Pistol: 'Pistola', Knife: 'Cuchillo', Stick: 'Palo', Wrench: 'Llave', 'Double Barrel Shotgun': 'Escopeta',
  Crossbow: 'Ballesta', Rock: 'Piedra', Fist: 'Puño', Hand: 'Mano', Claw: 'Garra', Wand: 'Varita',
  Slingshot: 'Tirachinas', Revolver: 'Revólver', Hammer: 'Martillo', Spear: 'Lanza', Torch: 'Antorcha',
  Scissors: 'Tijeras', Shovel: 'Pala', Hatchet: 'Hacha', 'Laser Gun': 'Pistola láser',
};

function prioridad(lista, nombre) {
  const posicion = lista.indexOf(nombre);
  return posicion === -1 ? lista.length : posicion;
}

export function prepararCatalogo(datos) {
  return [...datos]
    .sort((a, b) => prioridad(primeros, a.nombre) - prioridad(primeros, b.nombre))
    .map((personaje, indice) => ({
      ...personaje,
      numero: String(indice + 1).padStart(2, '0'),
      disponible: /^disponible desde el inicio/i.test(personaje.desbloqueo),
      armas: personaje.armas.map(arma => ({
        ...arma,
        etiqueta: traducciones[arma.nombre] || arma.nombre,
        aDistancia: distancia.has(arma.nombre),
      })).sort((a, b) => Number(b.fija) - Number(a.fija)
        || prioridad(favoritas, a.nombre) - prioridad(favoritas, b.nombre)),
    }));
}

export const filtros = {
  'Todos': () => true,
  'Disponibles': personaje => personaje.disponible,
  'Por Desbloquear': personaje => !personaje.disponible,
  'Cuerpo a Cuerpo': personaje => personaje.armas.some(arma => !arma.aDistancia),
  'A Distancia': personaje => personaje.armas.some(arma => arma.aDistancia),
};

export function sugerencias(personaje) {
  const opciones = personaje.armas.filter(arma => arma.aElegir || arma.fija);
  const planes = [
    { titulo: 'Cuerpo a cuerpo', armas: opciones.filter(arma => !arma.aDistancia),
      consejo: 'Prioriza daño cuerpo a cuerpo, velocidad de ataque y armadura para pelear de cerca.' },
    { titulo: 'A distancia', armas: opciones.filter(arma => arma.aDistancia),
      consejo: 'Mantén la distancia y mejora la velocidad de ataque y el tipo de daño que indique el arma.' },
  ];
  if (opciones.length) return planes.filter(plan => plan.armas.length);
  return [{
    titulo: 'Supervivencia', armas: [],
    consejo: 'Empieza sin armas. Refuerza la vida máxima, la regeneración y la armadura para resistir las oleadas.',
  }];
}
