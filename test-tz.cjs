const { format, parseISO } = require('date-fns');

// Mock time zone to a negative offset by observing Date behavior? We can't easily do that in a node script without env vars
console.log('TZ=' + process.env.TZ);
console.log('Testing parseISO + format');
const isodate = parseISO('2026-02-23');
console.log('parseISO string:', isodate.toString());
console.log('Formatted:', format(isodate, 'EEEE, MMMM do'));
