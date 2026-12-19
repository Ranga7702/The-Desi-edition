const states = {
 AL:'Alabama', AK:'Alaska', AZ:'Arizona', AR:'Arkansas', CA:'California', CO:'Colorado',
 CT:'Connecticut', DE:'Delaware', DC:'District of Columbia', FL:'Florida', GA:'Georgia',
 HI:'Hawaii', ID:'Idaho', IL:'Illinois', IN:'Indiana', IA:'Iowa', KS:'Kansas',
 KY:'Kentucky', LA:'Louisiana', ME:'Maine', MD:'Maryland', MA:'Massachusetts',
 MI:'Michigan', MN:'Minnesota', MS:'Mississippi', MO:'Missouri', MT:'Montana',
 NE:'Nebraska', NV:'Nevada', NH:'New Hampshire', NJ:'New Jersey', NM:'New Mexico',
 NY:'New York', NC:'North Carolina', ND:'North Dakota', OH:'Ohio', OK:'Oklahoma',
 OR:'Oregon', PA:'Pennsylvania', RI:'Rhode Island', SC:'South Carolina', SD:'South Dakota',
 TN:'Tennessee', TX:'Texas', UT:'Utah', VT:'Vermont', VA:'Virginia', WA:'Washington',
 WV:'West Virginia', WI:'Wisconsin', WY:'Wyoming',
};

const metros = {
 'atlanta': ['Atlanta, GA','GA',33.86,-84.30],
 'austin': ['Austin, TX','TX',30.34,-97.74],
 'baltimore': ['Baltimore, MD','MD',39.25,-76.65],
 'boston': ['Boston, MA','MA',42.36,-71.11],
 'central-new-jersey': ['Central New Jersey','NJ',40.50,-74.40],
 'charlotte': ['Charlotte, NC','NC',35.23,-80.84],
 'chicago': ['Chicago, IL','IL',41.95,-87.85],
 'cincinnati': ['Cincinnati, OH','OH',39.15,-84.51],
 'columbus': ['Columbus, OH','OH',40.00,-83.02],
 'dallas': ['Dallas–Fort Worth, TX','TX',32.86,-97.00],
 'denver': ['Denver, CO','CO',39.75,-104.99],
 'detroit': ['Detroit, MI','MI',42.45,-83.23],
 'hartford': ['Hartford, CT','CT',41.77,-72.68],
 'houston': ['Houston, TX','TX',29.76,-95.42],
 'indianapolis': ['Indianapolis, IN','IN',39.80,-86.16],
 'kansas-city': ['Kansas City, KS','KS',39.06,-94.72],
 'las-vegas': ['Las Vegas, NV','NV',36.17,-115.14],
 'los-angeles': ['Los Angeles and Orange County, CA','CA',33.98,-118.12],
 'miami': ['South Florida','FL',26.05,-80.23],
 'minneapolis': ['Minneapolis–St. Paul, MN','MN',44.98,-93.23],
 'nashville': ['Nashville, TN','TN',36.17,-86.78],
 'new-york': ['New York City, NY','NY',40.73,-73.95],
 'northern-virginia': ['Northern Virginia','VA',38.86,-77.28],
 'orlando': ['Orlando, FL','FL',28.55,-81.38],
 'philadelphia': ['Philadelphia, PA','PA',39.98,-75.17],
 'phoenix': ['Phoenix, AZ','AZ',33.46,-112.07],
 'pittsburgh': ['Pittsburgh, PA','PA',40.44,-80.01],
 'portland': ['Portland, OR','OR',45.52,-122.68],
 'raleigh': ['Raleigh–Durham, NC','NC',35.91,-78.82],
 'richmond': ['Richmond, VA','VA',37.54,-77.45],
 'sacramento': ['Sacramento, CA','CA',38.58,-121.49],
 'salt-lake-city': ['Salt Lake City, UT','UT',40.76,-111.89],
 'san-diego': ['San Diego, CA','CA',32.77,-117.16],
 'san-francisco-bay-area': ['San Francisco Bay Area, CA','CA',37.52,-122.12],
 'seattle': ['Seattle, WA','WA',47.65,-122.24],
 'st-louis': ['St. Louis, MO','MO',38.64,-90.30],
 'tampa': ['Tampa Bay, FL','FL',27.96,-82.53],
 'washington-dc': ['Washington, DC','DC',38.91,-77.02],
};

function storyLocation(input) {
 const state = input?.state;
 if (!Object.hasOwn(states, state)) return null;
 const metro = input?.metro;
 return Object.hasOwn(metros, metro) && metros[metro][1] === state ? {state, metro} : {state};
}

function inRing(lng, lat, ring) {
 let inside = false;
 for (let i = 0, prev = ring.length - 1; i < ring.length; prev = i++) {
  const [aLng, aLat] = ring[i];
  const [bLng, bLat] = ring[prev];
  if ((aLat > lat) !== (bLat > lat) && lng < (bLng - aLng) * (lat - aLat) / (bLat - aLat) + aLng) {
   inside = !inside;
  }
 }
 return inside;
}

function detectState(lng, lat, boundaries) {
 for (const [state, shape] of Object.entries(boundaries)) {
  const polygons = shape.type === 'Polygon' ? [shape.coordinates] : shape.coordinates;
  if (polygons.some(([outer, ...holes]) => inRing(lng, lat, outer) && !holes.some(hole => inRing(lng, lat, hole)))) return state;
 }
 return null;
}

function detectMetro(lat, lng, state) {
 const longitudeScale = Math.cos(lat * Math.PI / 180);
 let result = null;
 let distance = 65;
 for (const [id, [, metroState, metroLat, metroLng]] of Object.entries(metros)) {
  if (metroState !== state) continue;
  const estimate = 111 * Math.hypot(lat - metroLat, (lng - metroLng) * longitudeScale);
  if (estimate >= distance) continue;
  distance = estimate;
  result = id;
 }
 return result;
}

async function detectArea() {
 if (!navigator.geolocation) throw new Error('Geolocation is unavailable.');
 const {coords} = await new Promise((resolve,reject) => navigator.geolocation.getCurrentPosition(resolve,reject,{
  enableHighAccuracy:false, timeout:10000, maximumAge:300000,
 }));
 if (coords.accuracy > 100000) throw new Error('The reported location is too broad.');
 const response = await fetch('/state-boundaries.json');
 if (!response.ok) throw new Error('Location lookup is unavailable.');
 const {states:boundaries} = await response.json();
 const state = detectState(coords.longitude, coords.latitude, boundaries);
 if (!state) throw new Error('No U.S. state matched.');
 const metro = coords.accuracy <= 25000 ? detectMetro(coords.latitude, coords.longitude, state) : null;
 return metro ? 'metro:' + metro : 'state:' + state;
}
