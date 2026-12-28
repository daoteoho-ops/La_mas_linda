/**
 * Contenido editable de álbum, libro de dedicatorias y mensajes de cumpleaños.
 * Las imágenes personales mantienen marcadores explícitos hasta que el propietario las añada.
 */

export const ALBUM_PAGES = [
  {
    eyebrow: 'Álbum · Página 1 de 4',
    title: 'Portada de recuerdos',
    body: 'Un espacio para guardar fotografías y momentos importantes de Dayanna Aracely Ortiz Taday.',
    placeholder: 'Espacio reservado para fotografía personal (ej. portada). Añade tu imagen en public/album/ y enlázala aquí.'
  },
  {
    eyebrow: 'Álbum · Página 2 de 4',
    title: 'Primer capítulo',
    body: 'Cada habitación de esta casa guarda un detalle pensado con calma, calidez y cariño.',
    placeholder: 'Fotografía personal pendiente de añadir.\nEste marcador visual no sustituye imágenes de personas.'
  },
  {
    eyebrow: 'Álbum · Página 3 de 4',
    title: 'Instantes bajo el cielo',
    body: 'En el jardín esperan las estrellas, el barquito y las constelaciones para volver a mirarlas juntas.',
    placeholder: 'Fotografía personal pendiente de añadir.\nPuedes configurar una ruta de imagen en src/data/memoryContent.js.'
  },
  {
    eyebrow: 'Álbum · Página 4 de 4',
    title: 'La experiencia original',
    body: 'La flor, la fotografía en mano y el paisaje en capas siguen vivos en esta casa.',
    placeholder: 'Puedes abrir la experiencia 2D original desde el cuadro junto al escritorio o desde la galería.'
  }
];

export const BOOK_PAGES = [
  {
    eyebrow: 'Biblioteca · Página 1 de 3',
    title: 'Libro de dedicatorias',
    body: 'Querida Dayanna:\n\nEsta biblioteca reúne palabras tranquilas y recuerdos digitales guardados en cada rincón.'
  },
  {
    eyebrow: 'Biblioteca · Página 2 de 3',
    title: 'Un secreto en la casa',
    body: 'Cuentan que quien recoge la llave de la biblioteca y visita al menos dos recuerdos especiales puede abrir la puerta discreta del pasadizo.'
  },
  {
    eyebrow: 'Biblioteca · Página 3 de 3',
    title: 'Nota editable',
    body: 'Puedes personalizar estas páginas directamente en src/data/memoryContent.js sin tocar la lógica 3D de la casa.'
  }
];

export const BIRTHDAY_SURPRISE = {
  eyebrow: 'Sala secreta · Feliz cumpleaños',
  title: 'Para Dayanna Aracely Ortiz Taday',
  pages: [
    {
      eyebrow: 'Sala de cumpleaños · 1 de 2',
      title: '¡Feliz cumpleaños, Dayanna!',
      body: 'Este lugar guarda recuerdos para volver a ellos cuando quieras.\n\nGracias por cada sonrisa, cada conversación y cada momento compartido.'
    },
    {
      eyebrow: 'Sala de cumpleaños · 2 de 2',
      title: 'Siempre un lugar para volver',
      body: 'Puedes editar este mensaje final en src/data/memoryContent.js o en src/app/Config.js para hacerlo aún más personal.'
    }
  ]
};

export const PROJECTOR_SLIDES = [
  {
    eyebrow: 'Proyector · Diapositiva 1 de 3',
    title: 'Proyección de recuerdos',
    body: 'Este proyector está listo para mostrar fotografías o escenas especiales de Dayanna en la galería.',
    placeholder: 'Puedes añadir tus imágenes o mensajes en src/data/memoryContent.js (PROJECTOR_SLIDES).'
  },
  {
    eyebrow: 'Proyector · Diapositiva 2 de 3',
    title: 'Momentos favoritos',
    body: 'Un rincón tranquilo de la galería pensado para sentarse a mirar recuerdos proyectados.',
    placeholder: 'Espacio reservado para fotografía o captura personal.'
  },
  {
    eyebrow: 'Proyector · Diapositiva 3 de 3',
    title: 'Para seguir sumando historias',
    body: 'Cada nueva etapa puede agregarse aquí sin modificar el resto de la casa.'
  }
];
