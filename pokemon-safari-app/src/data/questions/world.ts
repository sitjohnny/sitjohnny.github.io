import type { BankQuestion, QuestionBand } from '@/game/education/questionTypes'

type QuestionRow = [
  topic: string,
  prompt: string,
  options: [string, string, string],
  correctOption: 0 | 1 | 2,
  explanation: string,
]

function makeQuestions(
  band: QuestionBand,
  rows: readonly QuestionRow[],
): BankQuestion[] {
  return rows.map(([topic, prompt, options, correctOption, explanation], index) => ({
    id: `world-${band}-${String(index + 1).padStart(3, '0')}`,
    subject: 'world',
    band,
    topic,
    prompt,
    options: [...options] as [string, string, string],
    correctOption,
    explanation,
  }))
}

const SPROUT_ROWS: readonly QuestionRow[] = [
  ['maps', 'Which tool tells you direction?', ['Compass', 'Ruler', 'Scale'], 0, 'A compass points north.'],
  ['maps', 'What is a map mostly for?', ['Finding places', 'Measuring weight', 'Cooking food'], 0, 'A map shows where places are.'],
  ['geography', 'What is a globe a model of?', ['Earth', 'The Moon', 'The Sun'], 0, 'A globe is a round model of Earth.'],
  ['maps', 'Which direction is opposite north?', ['South', 'East', 'West'], 0, 'North and south are opposite directions.'],
  ['maps', 'What does a map legend explain?', ['What the symbols mean', 'How to cook', 'How old a place is'], 0, 'A legend tells you what each map symbol stands for.'],
  ['maps', 'What color often shows water on a map?', ['Blue', 'Brown', 'Green'], 0, 'Maps often use blue for oceans, lakes, and rivers.'],
  ['geography', 'Where does a river usually flow?', ['Toward the sea', 'Toward a mountain top', 'Into the sky'], 0, 'Rivers flow downhill toward lakes or the sea.'],
  ['geography', 'What is a very high hill called?', ['A mountain', 'A beach', 'A valley'], 0, 'A mountain is a very high natural rise in the land.'],
  ['geography', 'What is the land beside the sea called?', ['The coast', 'The desert', 'The forest'], 0, 'The coast is the land that meets the sea.'],
  ['community', 'What is a large town called?', ['A city', 'A farm', 'A river'], 0, 'A city is a large town where many people live and work.'],
  ['community', 'Who helps put out fires?', ['A firefighter', 'A baker', 'A dentist'], 0, 'Firefighters work to put out fires and keep people safe.'],
  ['community', 'Where do children go to learn?', ['School', 'A bank', 'A gas station'], 0, 'Children go to school to learn with teachers and friends.'],
  ['community', 'What is a park mostly for?', ['Playing and resting', 'Parking cars', 'Selling food'], 0, 'A park is an open place where people can play and relax.'],
  ['community', 'Why do communities have rules?', ['To keep people safe', 'To stop people playing', 'To make more noise'], 0, 'Rules help people share spaces and stay safe.'],
  ['community', 'What do we use money for?', ['Buying things', 'Growing trees', 'Making rain'], 0, 'People use money to buy goods and services.'],
  ['community', 'What is it called when people swap things?', ['Trade', 'Sleep', 'Rain'], 0, 'Trade is when people exchange goods or services.'],
  ['community', 'Which vehicle carries many people on a route?', ['A bus', 'A skateboard', 'A canoe'], 0, 'A bus carries passengers along a planned route.'],
  ['community', 'What does a traffic light help control?', ['Traffic', 'Weather', 'Music'], 0, 'Traffic lights tell drivers and walkers when to stop and go.'],
  ['cultures', 'What does a flag often stand for?', ['A country or group', 'A kind of food', 'A type of animal'], 0, 'A flag is a symbol that can stand for a country or group.'],
  ['cultures', 'Why do people speak different languages?', ['People come from different places', 'People have different shoes', 'People eat different meals'], 0, 'Communities around the world have their own languages.'],
  ['cultures', 'What can food tell us about a place?', ['What grows there and what people enjoy', 'How tall the mountains are', 'How many roads there are'], 0, 'Local food often reflects a place’s crops, climate, and traditions.'],
  ['cultures', 'Why are homes different around the world?', ['They are built for local weather and materials', 'Everyone likes the same home', 'Homes have no purpose'], 0, 'People build homes that suit their climate and available materials.'],
  ['cultures', 'What is a festival?', ['A special time for celebration', 'A type of map', 'A kind of road'], 0, 'A festival is a special event where people celebrate together.'],
  ['community', 'Who are the people in your family?', ['Relatives who care for one another', 'Only people at school', 'People you have never met'], 0, 'Family members are relatives who support and care for one another.'],
  ['community', 'What is a good way to be a kind neighbor?', ['Help when someone needs it', 'Make loud noise all night', 'Leave trash outside'], 0, 'Kind neighbors help and respect the people who live nearby.'],
  ['community', 'Why should a community recycle?', ['To reduce waste and save resources', 'To make more garbage', 'To use more water'], 0, 'Recycling reduces waste and helps save materials.'],
  ['community', 'Who delivers mail to homes?', ['A mail carrier', 'A pilot', 'A chef'], 0, 'A mail carrier brings letters and packages to homes.'],
  ['community', 'What does a farmer do?', ['Grows food and cares for animals', 'Flies airplanes', 'Builds roads'], 0, 'Farmers grow crops and raise animals for food and other products.'],
  ['community', 'What is a community?', ['People living and working together', 'A single house', 'A kind of weather'], 0, 'A community is a group of people who live and work in the same area.'],
  ['community', 'Why do people follow laws?', ['To keep everyone safe and fair', 'To make life harder', 'To stop people helping'], 0, 'Laws set shared rules that help keep people safe and treated fairly.'],
]

const EXPLORER_ROWS: readonly QuestionRow[] = [
  ['geography', 'Which ocean lies between Africa and Australia?', ['Indian', 'Atlantic', 'Arctic'], 0, 'The Indian Ocean lies between Africa and Australia.'],
  ['community', 'Which place helps a community borrow books?', ['Library', 'Fire station', 'Bank'], 0, 'Libraries lend books to the community.'],
  ['geography', 'How many continents are there?', ['Seven', 'Three', 'Twelve'], 0, 'Earth has seven continents: Africa, Antarctica, Asia, Australia, Europe, North America, and South America.'],
  ['geography', 'What is the imaginary line around Earth’s middle called?', ['The equator', 'The prime meridian', 'The North Pole'], 0, 'The equator is the imaginary line halfway between the North and South Poles.'],
  ['maps', 'What do latitude and longitude help you find?', ['A location on Earth', 'The weather tomorrow', 'The age of a rock'], 0, 'Latitude and longitude are coordinates that pinpoint places on Earth.'],
  ['maps', 'What does a map scale show?', ['The distance between real places', 'The color of buildings', 'The age of a map'], 0, 'A map scale compares a distance on the map with the real distance.'],
  ['geography', 'What is a capital city?', ['The city where a country’s government meets', 'The largest farm', 'The oldest building'], 0, 'A capital city is where a country’s main government is located.'],
  ['community', 'Which is a service governments often provide?', ['Public schools', 'Private toys', 'Personal snacks'], 0, 'Governments often provide services such as public schools and roads.'],
  ['community', 'What is voting?', ['Choosing leaders or decisions', 'Paying for a ticket', 'Building a house'], 0, 'Voting lets people choose leaders or decide on issues.'],
  ['geography', 'What is an import?', ['A good brought into a country', 'A good made at home', 'A type of map'], 0, 'An import is a product bought from another country.'],
  ['cultures', 'What is culture?', ['The way a group lives, celebrates, and creates', 'A kind of mountain', 'A measurement of rain'], 0, 'Culture includes a group’s language, food, art, beliefs, and traditions.'],
  ['cultures', 'What is a custom?', ['A usual way a group does something', 'A new road', 'A type of weather'], 0, 'A custom is a traditional way of doing something within a group.'],
  ['cultures', 'Why do people learn more than one language?', ['To communicate with more people', 'To make maps harder', 'To stop reading'], 0, 'Learning another language helps people communicate across communities.'],
  ['geography', 'Which river was important to ancient Egypt?', ['The Nile', 'The Amazon', 'The Danube'], 0, 'The Nile provided water, food, and travel for ancient Egypt.'],
  ['geography', 'Which rainforest is the largest in the world?', ['The Amazon', 'The Sahara', 'The Alps'], 0, 'The Amazon rainforest is the largest tropical rainforest on Earth.'],
  ['geography', 'Which is the largest hot desert in the world?', ['The Sahara', 'The Arctic', 'The Amazon'], 0, 'The Sahara is the largest hot desert in the world.'],
  ['geography', 'Which mountain range runs along South America’s west coast?', ['The Andes', 'The Alps', 'The Rockies'], 0, 'The Andes stretch along the western edge of South America.'],
  ['geography', 'What is the Great Barrier Reef made of?', ['Coral', 'Ice', 'Sand dunes'], 0, 'The Great Barrier Reef is built by tiny coral animals.'],
  ['geography', 'Which country is also a continent?', ['Australia', 'Japan', 'Brazil'], 0, 'Australia is both a country and a continent.'],
  ['geography', 'Which ocean is smallest and near the North Pole?', ['The Arctic Ocean', 'The Pacific Ocean', 'The Indian Ocean'], 0, 'The Arctic Ocean is the smallest ocean and surrounds the North Pole.'],
  ['maps', 'Which direction lies between north and east?', ['Northeast', 'Southwest', 'Northwest'], 0, 'Northeast is the direction halfway between north and east.'],
  ['geography', 'Why do different places have different time zones?', ['Earth rotates and sunlight reaches places at different times', 'Clocks are all broken', 'Maps have no lines'], 0, 'Earth’s rotation means sunrise and noon happen at different times around the world.'],
  ['geography', 'What divides Earth into the Northern and Southern Hemispheres?', ['The equator', 'The prime meridian', 'The Arctic Circle'], 0, 'The equator divides Earth into the Northern and Southern Hemispheres.'],
  ['geography', 'Which is a natural resource?', ['Fresh water', 'A plastic toy', 'A glass window'], 0, 'Fresh water comes from nature and is used by people and animals.'],
  ['geography', 'Which is a human-made feature?', ['A bridge', 'A river', 'A mountain'], 0, 'A bridge is built by people, while rivers and mountains are natural.'],
  ['community', 'Why do communities collect taxes?', ['To pay for public services', 'To make roads disappear', 'To stop people working'], 0, 'Taxes help pay for services such as schools, roads, and emergency crews.'],
  ['community', 'What does a volunteer do?', ['Helps without being paid', 'Works only for money', 'Refuses to help'], 0, 'A volunteer gives time and help without payment.'],
  ['community', 'What happens when demand is high and supply is low?', ['Prices often rise', 'Prices always fall', 'Nothing changes'], 0, 'When many people want a limited supply, prices often go up.'],
  ['community', 'What is a passport used for?', ['Identifying a traveler crossing borders', 'Measuring rainfall', 'Buying groceries'], 0, 'A passport is an official document that identifies a traveler.'],
  ['community', 'Why do countries work together on global problems?', ['Problems like climate change cross borders', 'Countries never share problems', 'Only one country has weather'], 0, 'Global problems affect many countries, so cooperation helps find shared solutions.'],
]

export const WORLD_QUESTIONS: readonly BankQuestion[] = [
  ...makeQuestions('sprout', SPROUT_ROWS),
  ...makeQuestions('explorer', EXPLORER_ROWS),
]
