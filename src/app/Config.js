import { SPAWN } from '../data/houseLayout.js';

export const CONFIG = {
  name: 'Dayanna Aracely Ortiz Taday',
  start: { x: SPAWN.x, z: SPAWN.z, yaw: SPAWN.yaw },
  secretDebugEnabled: import.meta.env?.DEV ?? false,
  birthdays: {
    title: 'Feliz cumpleaños',
    message: 'Dayanna Aracely Ortiz Taday\n\nEste espacio guarda recuerdos para volver a ellos cuando quieras.'
  },
  audio: {
    ambient: 'Sonidos/Sound-fondo.mpeg',
    voices: ['Sonidos/Audio-1.aac', 'Sonidos/Audio-2.aac', 'Sonidos/Audio-3.aac']
  }
};
