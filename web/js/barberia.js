// Los datos de la barbería. Para llevar BarberSistem a otra barbería solo se cambia este archivo y icono/barberia.png.
export const BARBERIA = {
  nombre: 'Barber Shop of Kings',
  logo: './icono/barberia.png',
  reservas: 'https://barbershopofkings-20d29.web.app/#screen-choice',
  whatsapp: '573103096062',
  enlace: 'https://juanfeliperico369-stack.github.io/Barber/', // dirección pública de esta app: la usan el APK y el HTML suelto
  // Lista de referencia tomada de su página (28-dic-2026). Pesos colombianos y minutos.
  servicios: {
    'Corte Básico': [18000, 30], 'Corte y Barba': [25000, 60], 'Corte Full Básico': [30000, 60], 'Servicio Full Barba': [35000, 60],
    'Barba': [12000, 30], 'Puntas Dama': [12000, 20], 'Diseños': [0, 60]
  },
  /** Qué servicio pide cada combinación de corte y barba. */
  servicio(corte, barba) {
    const con = barba.id !== 'nada';
    if (con && corte.srv === 'Corte Básico') return 'Corte y Barba';
    if (con && corte.srv === 'Corte Full Básico') return 'Servicio Full Barba';
    return corte.srv;
  }
};
