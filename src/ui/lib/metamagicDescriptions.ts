/**
 * Descripciones breves en español oficial de las 41 esferas únicas de Metamagia (Arcana Shephirah).
 * Fuente textual: *Arcana Exxet*, Capítulo III («Las Ventajas Metamágicas»), págs. 20–29.
 * Los valores numéricos (coste NM, nivel mínimo y nodos) provienen exclusivamente de `metamagic.json`.
 */
export interface MetamagicInfo {
  rama: 'Bellum Domini' | 'Potestas' | 'Esoteros' | 'Cognos';
  resumen: string;
}

export const METAMAGIC_INFO: Record<string, MetamagicInfo> = {
  'Escudos potenciados': {
    rama: 'Bellum Domini',
    resumen: '1 esfera: duplica el aguante de los escudos mágicos. 2 esferas: lo triplica sin gasto adicional de Zeón.',
  },
  'Precisión mística': {
    rama: 'Bellum Domini',
    resumen: '1 esfera: los conjuros de ataque individuales ganan la regla Preciso. 2 esferas: también aplica a conjuros de área.',
  },
  'Incremento destructivo': {
    rama: 'Bellum Domini',
    resumen: '1 esfera: +10/+20/+30/+40 al daño base (Base/Int./Av./Arc.). 2 esferas: +20/+40/+60/+80 (solo en un ataque si hay varios).',
  },
  'Área potenciada': {
    rama: 'Bellum Domini',
    resumen: '1 esfera: +50 % al área de efecto de tus conjuros. 2 esferas: duplica el área de efecto (no aumenta el alcance).',
  },
  'Eliminar protección': {
    rama: 'Bellum Domini',
    resumen: 'Invierte Zeón extra para reducir la TA del objetivo (-1 TA por cada 10 Zeón). Máx. +20 / +40 / +60 Zeón según esferas (1/2/3).',
  },
  'Erudición defensiva': {
    rama: 'Bellum Domini',
    resumen: 'Invierte Zeón extra al lanzar un Escudo para sumar +1 a la Proyección defensiva por punto. Máx. +20 / +40 / +60 (1/2/3 esferas).',
  },
  'Erudición ofensiva': {
    rama: 'Bellum Domini',
    resumen: 'Invierte Zeón extra en conjuros de Ataque o Anímicos para sumar +1 a la Proyección ofensiva por punto. Máx. +20 / +40 / +60 (1/2/3).',
  },
  'Doble daño': {
    rama: 'Bellum Domini',
    resumen: 'Metamagister: duplica el daño base de todos los conjuros ofensivos (sin duplicar bonos añadidos).',
  },
  'Magia combinada': {
    rama: 'Potestas',
    resumen: 'Permite lanzar un conjuro entre varios hechiceros sumando Zeón, usando la mejor Proyección y bono de INT (Tabla 10).',
  },
  'Efectos persistentes': {
    rama: 'Potestas',
    resumen: 'Los conjuros Anímicos cuya RM se repite cada 5 asaltos pasan a repetirse cada 10 asaltos.',
  },
  'Proyección mágica determinada': {
    rama: 'Potestas',
    resumen: 'Gasta Zeón directamente de tu reserva para fijar la Proyección final sin tirar dados: 120 (10Z) / 140 (20Z) / 180 (40Z) / 240 (60Z) / 280 (80Z) / 320 (100Z) / 440 (200Z) según esferas (1–7).',
  },
  'Explotación de la energía física': {
    rama: 'Potestas',
    resumen: 'Gastar 1 Cansancio para acelerar tu ACT otorga +25 (1 esfera) o +40 (2 esferas) en vez de +15.',
  },
  'Regeneración zeónica avanzada': {
    rama: 'Potestas',
    resumen: 'Aplica +10 (1 esfera), +20 (2) o +30 (3) a la regeneración zeónica base antes de multiplicadores (PDs!W95).',
  },
  'Elevación': {
    rama: 'Potestas',
    resumen: 'Trance espiritual (-200 Advertir): el tiempo de descanso cuenta el doble para recuperar Zeón (1 vez al día).',
  },
  'Avatar': {
    rama: 'Potestas',
    resumen: 'Gasta la mitad del Zeón actual para volverte intangible durante tantos asaltos como tu POD: usas Zeón como PV, +50 ACT y +20 a todas las Resistencias.',
  },
  'Zeón ilimitado': {
    rama: 'Potestas',
    resumen: 'Metamagister: al lanzar un conjuro solo se descuenta la mitad del Zeón acumulado (sigues necesitando acumular el total).',
  },
  'Seguridad defensiva': {
    rama: 'Esoteros',
    resumen: 'Una pifia al lanzar un escudo mágico no cancela el conjuro: solo resta el valor de pifia a tu defensa.',
  },
  'Magia vital': {
    rama: 'Esoteros',
    resumen: '1 esfera: +20/+40/+60/+80 PV curados (Base/Int./Av./Arc.). 2 esferas: +40/+80/+120/+160 PV (no afecta curaciones porcentuales).',
  },
  'Sentir la magia': {
    rama: 'Esoteros',
    resumen: 'Aumenta un grado Valoración Mágica al detectar Don o conjuros; además revela objetivo y finalidad del hechizo.',
  },
  'Magia oculta': {
    rama: 'Esoteros',
    resumen: 'Reduce a la mitad los penalizadores de Valoración Mágica al acumular Zeón y aplica -120 a quien intente detectarte.',
  },
  'Bucle existencial': {
    rama: 'Esoteros',
    resumen: 'Aísla tu tiempo por 100 Zeón/asalto para preparar conjuros: hasta 2 asaltos (1 esfera) o 5 asaltos (2 esferas).',
  },
  'Control del espacio': {
    rama: 'Esoteros',
    resumen: 'Por +10 Zeón puedes excluir blancos concretos dentro del área de efecto de un conjuro ofensivo.',
  },
  'Control de la energía': {
    rama: 'Esoteros',
    resumen: 'Por +10 Zeón tus ataques pueden dañar energía o tus escudos detener energía aunque normalmente no lo permitan.',
  },
  'Aguante al daño sobrenatural': {
    rama: 'Esoteros',
    resumen: 'Puedes absorber la mitad del daño de ataques mágicos (no Ki ni armas) restándolo de tu Zeón en vez de PV.',
  },
  'Transmisión de magia': {
    rama: 'Esoteros',
    resumen: 'Permite transferir o absorber Zeón a distancia (hasta tu Presencia en metros) sin contacto físico.',
  },
  'Forzar velocidad': {
    rama: 'Esoteros',
    resumen: 'Gasta Zeón de la acumulación del conjuro para sumarlo como bono al Turno. Máx. 20 / 40 / 60 Zeón según esferas (1/2/3).',
  },
  'Doble conjuro innato': {
    rama: 'Esoteros',
    resumen: 'Permite lanzar dos conjuros innatos diferentes en el mismo asalto (el límite de mantenimiento innato sigue siendo 1).',
  },
  'Mantenimiento añadido': {
    rama: 'Esoteros',
    resumen: 'Metamagister: hasta POD/2 conjuros mantenidos pasan de por asalto a cada 5 turnos (y los diarios a semanales).',
  },
  'Concentración mística': {
    rama: 'Cognos',
    resumen: 'Reduce a la mitad la dificultad de Resistir el Dolor al recibir daño mientras acumulas Zeón.',
  },
  'Conjuro especializado Nv 30': {
    rama: 'Cognos',
    resumen: 'Elige un conjuro conocido de hasta Nv 30: +10 ACT y +1 INT al prepararlo y lanzarlo (acumulable si repites conjuro).',
  },
  'Conjuro especializado Nv 50': {
    rama: 'Cognos',
    resumen: 'Elige un conjuro conocido de hasta Nv 50: +10 ACT y +1 INT al prepararlo y lanzarlo (acumulable si repites conjuro).',
  },
  'Conjuro especializado Nv 60': {
    rama: 'Cognos',
    resumen: 'Elige un conjuro conocido de hasta Nv 60: +10 ACT y +1 INT al prepararlo y lanzarlo (acumulable si repites conjuro).',
  },
  'Conjuro especializado Nv 70': {
    rama: 'Cognos',
    resumen: 'Elige un conjuro conocido de hasta Nv 70: +10 ACT y +1 INT al prepararlo y lanzarlo (acumulable si repites conjuro).',
  },
  'Conjuro especializado Nv 80': {
    rama: 'Cognos',
    resumen: 'Elige un conjuro conocido de hasta Nv 80: +10 ACT y +1 INT al prepararlo y lanzarlo (acumulable si repites conjuro).',
  },
  'Romper resistencias': {
    rama: 'Cognos',
    resumen: 'Los conjuros Anímicos ganan +5 (1 esfera) o +10 (2 esferas) a su RM por cada 50 % de daño obtenido en la proyección.',
  },
  'Distancia incrementada': {
    rama: 'Cognos',
    resumen: '1 esfera: duplica el alcance dado por la Proyección Mágica. 2 esferas: lo cuadriplica.',
  },
  'Enlazar conjuros': {
    rama: 'Cognos',
    resumen: 'Combina dos conjuros de Ataque/Anímicos en un solo lanzamiento con una tirada de Proyección (mayor daño + mitad del menor).',
  },
  'Maximización de conjuros': {
    rama: 'Cognos',
    resumen: 'Suma +1 a Inteligencia efectiva al comprobar el requisito de grado de los conjuros.',
  },
  'Doble conjuro': {
    rama: 'Cognos',
    resumen: 'Lanza dos conjuros distintos en el mismo asalto usando el doble de tu ACT (ninguno puede superar tu ACT base; coste ×2 Zeón).',
  },
  'Conjuro innato superior': {
    rama: 'Cognos',
    resumen: 'Permite lanzar conjuros innatos mientras estás acumulando Zeon.',
  },
  'Alta Magia': {
    rama: 'Cognos',
    resumen: 'Metamagister: permite lanzar conjuros de Alta Magia sin Gnosis 25+, pagando el doble de Zeón y mantenimiento.',
  },
};
