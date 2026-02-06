
export enum WeekDay {
  SUNDAY = 0,
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6
}

export const WEEKDAY_LABELS: Record<WeekDay, string> = {
  [WeekDay.SUNDAY]: 'Domingo',
  [WeekDay.MONDAY]: 'Segunda',
  [WeekDay.TUESDAY]: 'Terça',
  [WeekDay.WEDNESDAY]: 'Quarta',
  [WeekDay.THURSDAY]: 'Quinta',
  [WeekDay.FRIDAY]: 'Sexta',
  [WeekDay.SATURDAY]: 'Sábado'
};

export interface Absence {
  id: string;
  date: string;
  reason: string;
}

export interface Employee {
  id: string;
  name: string;
  admissionDate: string;
  birthDate: string;
  offDay: WeekDay;
  baseSalary: number;
  vacationStart?: string;
  vacationEnd?: string;
  absences: Absence[];
}

export interface DaySchedule {
  date: Date;
  status: 'working' | 'off' | 'vacation' | 'absence';
}
