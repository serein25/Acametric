import ical from 'ical.js';

interface TaskFromMoodle {
  uid: string;
  title: string;
  dueDate: Date;
  category: string;
  description: string;
}

export const parseMoodleICS = (rawData: string): TaskFromMoodle[] => {
  // Faz o parse do texto bruto para um objeto JCAL
  const jcalData = ical.parse(rawData);
  const vcalendar = new ical.Component(jcalData);
  
  // Busca todos os componentes de evento (VEVENT)
  const vevents = vcalendar.getAllSubcomponents('vevent');

  return vevents.map(event => {
    const item = new ical.Event(event);
    
    // Extraímos o código da disciplina das CATEGORIES
    // No seu arquivo vinha algo como [20261.5.JCR.TCN.ADS... (JCRADSI)]
    const categoryRaw = event.getFirstPropertyValue('categories') as string || 'Geral';
    const categoryMatch = categoryRaw.match(/\(([^)]+)\)/); // Pega o que está entre parênteses
    const category = categoryMatch ? categoryMatch[1] : categoryRaw;

    return {
      uid: item.uid,
      title: item.summary.replace(' está marcado(a) para esta data', ''),
      dueDate: item.startDate.toJSDate(),
      category: category,
      description: item.description || ''
    };
  });
};

// Teste rápido com o seu exemplo (simulado)
const seuExemplo = `BEGIN:VCALENDAR...`; // Coloque aqui o conteúdo do seu .ics
// console.log(parseMoodleICS(seuExemplo));