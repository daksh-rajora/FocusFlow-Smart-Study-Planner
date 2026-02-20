const { isPast, isToday, startOfDay, parseISO, differenceInDays } = require('date-fns');

const today = startOfDay(new Date());
const inputDateStr = '2026-02-23';
const examDate = startOfDay(parseISO(inputDateStr));

console.log('Now:', new Date());
console.log('Today:', today);
console.log('ExamDate:', examDate);
console.log('isPast(examDate):', isPast(examDate));
console.log('isToday(examDate):', isToday(examDate));
console.log('daysUntil:', differenceInDays(examDate, today));
