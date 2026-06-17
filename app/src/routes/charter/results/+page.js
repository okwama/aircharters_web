// Load search params from URL for the results page
export function load({ url }) {
  return {
    from: url.searchParams.get('from') || '',
    to: url.searchParams.get('to') || '',
    date: url.searchParams.get('date') || '',
    returnDate: url.searchParams.get('returnDate') || '',
    passengers: Number(url.searchParams.get('passengers') || '1'),
    tripType: url.searchParams.get('tripType') || 'oneway',
  };
}
