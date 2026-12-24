/** The notes of the example. public/examples/notes-index.json lists them for the search. */
export const NOTES = [
  { id: 'shopping', title: 'Shopping', text: 'Oat milk\nLemons\nCoffee, the dark one\nBirthday candles' },
  { id: 'lisbon', title: 'Trip to Lisbon', text: 'Train to the airport at 7:40\nTram 28 before the crowds\nBook a table for Friday' },
  { id: 'plumber', title: 'Call the plumber', text: 'The kitchen tap drips again\nAsk about the boiler too\nMornings are best' },
  { id: 'draft', title: 'Newsletter draft', text: 'Start with the photo from the market\nOne recipe, not three\nSend it on Sunday' },
]
export const pathOf = (id: string) => `/demo/notes/${id}`
