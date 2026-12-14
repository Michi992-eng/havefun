import "server-only";
import { cacheLife } from "next/cache";

export type Clip = { title: string; preview: string; link: string };

// Apple catalogue IDs. To add a song, find its trackId at https://itunes.apple.com/search?term=NAME&entity=song
const SONGS: [id: number, title: string, artist: string][] = [
  [1440874008, "Call Me Maybe", "Carly Rae Jepsen"],
  [1445007713, "Party In The U.S.A.", "Miley Cyrus"],
  [693226464, "Titanium", "David Guetta"],
  [635016640, "Sweater Weather", "The Neighbourhood"],
  [1440783289, "Fireflies", "Owl City"],
  [1544491233, "Rolling in the Deep", "Adele"],
  [1752214923, "Espresso", "Sabrina Carpenter"],
  [1739659142, "BIRDS OF A FEATHER", "Billie Eilish"],
  [1736995100, "vampire", "Olivia Rodrigo"],
  [1737497080, "Good Luck, Babe!", "Chappell Roan"],
  [1207820258, "Dark Red", "Steve Lacy"],
  [1560735480, "drivers license", "Olivia Rodrigo"],
  [1615585008, "As It Was", "Harry Styles"],
  [1450695739, "bad guy", "Billie Eilish"],
  [1450695881, "bury a friend", "Billie Eilish"],
  [1499378607, "Blinding Lights", "The Weeknd"],
  [1468166468, "Old Town Road", "Lil Nas X"],
  [1146195714, "Pink + White", "Frank Ocean"],
  [1773452221, "APT.", "ROSÉ & Bruno Mars"],
  [1581702085, "Until I Found You", "Stephen Sanchez"],
  [1746042186, "Messy", "Lola Young"],
  [6788150545, "Bad Habit", "Steve Lacy"],
  [1799080776, "Best Part", "Daniel Caesar"],
  [1799080775, "Get You", "Daniel Caesar"],
  [1681329730, "Always", "Daniel Caesar"],
  [1671667306, "Superpowers", "Daniel Caesar"],
  [1839352411, "Who Knows", "Daniel Caesar"],
  [1506661712, "Lose You To Love Me", "Selena Gomez"],
  [1440625020, "Come & Get It", "Selena Gomez"],
  [1440502294, "The Heart Wants What It Wants", "Selena Gomez"],
  [1440826909, "Good For You", "Selena Gomez"],
  [1440826561, "Same Old Love", "Selena Gomez"],
  [6814997402, "The Fate of Ophelia", "Taylor Swift"],
  [1485802967, "Watermelon Sugar", "Harry Styles"],
  [1226034393, "Sign of the Times", "Harry Styles"],
  [1485802970, "Adore You", "Harry Styles"],
  [1870984036, "American Girls", "Harry Styles"],
  [1870984045, "Coming Up Roses", "Harry Styles"],
  [1656745398, "Boy's a liar", "PinkPantheress"],
];

async function lookup(): Promise<Clip[]> {
  "use cache";
  cacheLife("hours");

  const response = await fetch(`https://itunes.apple.com/lookup?country=US&id=${SONGS.map(([id]) => id).join(",")}`);
  if (!response.ok) throw new Error(`Apple lookup failed: ${response.status}`);
  const { results } = (await response.json()) as { results: { trackId: number; previewUrl?: string; trackViewUrl: string }[] };
  const found = new Map(results.map((track) => [track.trackId, track]));

  return SONGS.flatMap(([id, title, artist]) => {
    const track = found.get(id);
    return track?.previewUrl ? [{ title: `${title} — ${artist}`, preview: track.previewUrl, link: track.trackViewUrl }] : [];
  });
}

/** Official 30-second previews. Empty if Apple cannot be reached. */
export const getClips = () =>
  lookup().catch((error) => {
    console.error(error);
    return [];
  });
