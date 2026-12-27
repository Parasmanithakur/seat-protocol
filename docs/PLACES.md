# Places

Every place is the same puzzle: *a few spots are free, who is around them, which is least awkward?* What changes is the **layout shape**, the **people** and the **rules** that make seats good or bad.

## The five places in the game

| Place | Layout | What makes a seat good | What makes it bad | People |
|---|---|---|---|---|
| **Bus** | Two columns of pairs with an aisle | Window (+10), near the driver (+5) | Beside a stranger (−30), back row (−10), priority seat (−25), sticky seat | Chatty, Music, Sleeper, Bag, Kid |
| **Classroom** | Desks in two or three columns | Close to the board (+10), window light (+8), your Buddy beside you (+25) | Loud kid (−35), Copycat (−25), raised Hand in front (−30), draught by the door | Loud, Copycat, Buddy, Hand, Snorer |
| **Cinema** | Wide grid of seats, one aisle | The sweet spot, centre and two-thirds back (+20) | Tall head in front (−40), cruncher beside you (−30), front row (−20), kid kicking from behind (−30) | Cruncher, Tall, Phone, Kicker, Couple |
| **Elevator** | Small floor grid, doors at the front | Corners (+12), reach the buttons (+8) | Anyone adjacent (−25), perfume cloud (−35), cougher (−40), standing in the doors (−15), the awkward middle (−15) | Perfume, Cougher, Suitcase, Caller |
| **Library** | Long tables, chairs on both sides, two wings | Power outlet (+15), window light (+10) | Typist (−25), whisperer (−30), snacker (−25) beside or across the table, snorer | Typist, Whisperer, Snacker, Snorer |

Each place also has its own backdrop and bonus tags, for example the bus windows, the classroom board, the cinema screen, the elevator button panel and the library bookshelves. Some levels flip the rules with a `boost`: in the classroom "Surprise Quiz" the back row is good and the front row is bad, because you didn't study.

## Positions an effect can use

| `where` | Meaning |
|---|---|
| `side` | same row, directly next to you |
| `adj` | any of the 8 cells around you |
| `diag` | diagonal neighbour |
| `front` / `behind` | the seat directly in front of / behind you |
| `across` | same row, across an aisle |
| `opp` | two rows away across a table |
| `near` | exactly two cells away in any direction |
| `row` | anywhere in your row |

## More places that fit the engine

Roughly in order of how easy they are to add. Each is a single file in `src/places/`.

| Place | The twist | Layout |
|---|---|---|
| **Train compartment** | Facing seats (like the urinal rows), luggage rack, window against aisle, someone's feet on the seat | Facing pairs |
| **Café** | Outlet vs noise, barista view, the one table by the toilets | Scattered tables |
| **Office hot-desk** | Sit near the team, away from the boss and the printer | Open plan clusters |
| **Parking lot** | Far from carts and pillars, a big car beside you | Rows, scores by distance to the door |
| **Beach / park bench** | Sun vs shade, ice-cream truck, distance to other groups | Free-form |
| **Waiting room** | Fewer people near you, away from the TV, coughers | Rows of chairs |
| **Gym** | Which machine next to whom, the mirror, the guy who grunts | Rows of machines |
| **Wedding / dinner table** | Beside your friends, away from the ex | Round tables |

The first four need no new engine work. Round tables, scattered layouts and a *group* effect ("with your friend") would need small additions to the layout code.
