
export interface TimeOfService {
  years: number;
  months: number;
  days: number;
  totalDays: number;
}

export const calculateTimeOfService = (admissionDateStr: string): TimeOfService => {
  const start = new Date(admissionDateStr);
  const end = new Date();
  
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  if (isNaN(start.getTime())) {
    return { years: 0, months: 0, days: 0, totalDays: 0 };
  }

  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();

  if (days < 0) {
    months--;
    const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  const diffTime = Math.max(0, end.getTime() - start.getTime());
  const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return { years, months, days, totalDays };
};

export const formatTimeOfService = (tos: TimeOfService): string => {
  const parts: string[] = [];
  
  if (tos.years > 0) parts.push(`${tos.years} ${tos.years === 1 ? 'ano' : 'anos'}`);
  if (tos.months > 0) parts.push(`${tos.months} ${tos.months === 1 ? 'mês' : 'meses'}`);
  if (tos.days > 0 || parts.length === 0) parts.push(`${tos.days} ${tos.days === 1 ? 'dia' : 'dias'}`);
  
  return parts.join(', ');
};

export const isDateInPeriod = (date: Date, startStr?: string, endStr?: string): boolean => {
  if (!startStr || !endStr) return false;
  
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const start = new Date(startStr).getTime();
  const end = new Date(endStr).getTime();
  
  return d >= start && d <= end;
};
