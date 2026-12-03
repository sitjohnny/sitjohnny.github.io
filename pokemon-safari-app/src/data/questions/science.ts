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
    id: `sci-${band}-${String(index + 1).padStart(3, '0')}`,
    subject: 'science',
    band,
    topic,
    prompt,
    options: [...options] as [string, string, string],
    correctOption,
    explanation,
  }))
}

const SPROUT_ROWS: readonly QuestionRow[] = [
  ['living things', 'Which part of a plant takes in water?', ['Roots', 'Leaves', 'Flowers'], 0, 'Roots take in water from the soil.'],
  ['living things', 'What do caterpillars eat?', ['Leaves', 'Stones', 'Seeds'], 0, 'Caterpillars eat leaves before they become butterflies.'],
  ['living things', 'What is a baby frog called?', ['A tadpole', 'A puppy', 'A kitten'], 0, 'A baby frog begins life as a tadpole in the water.'],
  ['living things', 'What do all animals need to stay alive?', ['Food and water', 'Rocks and sand', 'Toys and games'], 0, 'Animals need food and water to grow and stay healthy.'],
  ['living things', 'Which of these is a living thing?', ['A tree', 'A rock', 'A toy car'], 0, 'A tree grows, needs water, and makes seeds, so it is alive.'],
  ['living things', 'What do fish use to breathe in water?', ['Gills', 'Lungs', 'Feet'], 0, 'Fish take oxygen from the water through their gills.'],
  ['living things', 'What do seeds need to begin growing?', ['Water and soil', 'Plastic and glass', 'Ice and snow'], 0, 'Seeds need water and soil to sprout and grow.'],
  ['living things', 'Which animal has feathers?', ['A bird', 'A fish', 'A frog'], 0, 'Birds are the only animals that have feathers.'],
  ['earth and space', 'What does the Sun give Earth?', ['Light and heat', 'Snow and ice', 'Books and toys'], 0, 'The Sun gives Earth the light and heat that living things need.'],
  ['earth and space', 'When do we usually see the Moon?', ['At night', 'Only at noon', 'Never'], 0, 'The Moon is easiest to see at night when the sky is dark.'],
  ['earth and space', 'What causes day and night on Earth?', ['Earth spinning', 'The Moon moving', 'Clouds moving'], 0, 'Earth spins around, so different sides face the Sun.'],
  ['earth and space', 'What are clouds made of?', ['Tiny water drops', 'Rocks', 'Sand'], 0, 'Clouds are made of tiny water drops or ice crystals.'],
  ['earth and space', 'Where does rain come from?', ['Clouds', 'Rivers', 'Soil'], 0, 'Rain falls from clouds when their water drops become heavy.'],
  ['earth and space', 'Which is the hottest place in our solar system?', ['The Sun', 'The Moon', 'Earth'], 0, 'The Sun is a star and is much hotter than any planet.'],
  ['earth and space', 'What is Earth’s natural satellite?', ['The Moon', 'The Sun', 'Mars'], 0, 'The Moon travels around Earth and is Earth’s natural satellite.'],
  ['matter and energy', 'What happens to ice when it gets warm?', ['It melts', 'It becomes a rock', 'It disappears forever'], 0, 'Ice melts into liquid water when it gets warm.'],
  ['matter and energy', 'What do we call water that is very cold and hard?', ['Ice', 'Steam', 'Sand'], 0, 'Water becomes solid ice when it freezes.'],
  ['matter and energy', 'What comes from boiling water?', ['Steam', 'Rocks', 'Leaves'], 0, 'Boiling water turns into steam, which is water vapor.'],
  ['matter and energy', 'What is a push or a pull called?', ['A force', 'A shadow', 'A sound'], 0, 'A push or a pull is a force that can move an object.'],
  ['matter and energy', 'What do we need to make a shadow?', ['Light', 'Water', 'Music'], 0, 'A shadow forms when an object blocks light.'],
  ['matter and energy', 'How does sound reach our ears?', ['Through the air', 'Through the ground only', 'Through light'], 0, 'Sound travels through the air as vibrations.'],
  ['matter and energy', 'Which object is attracted by a magnet?', ['A steel paper clip', 'A wooden pencil', 'A plastic cup'], 0, 'A magnet pulls objects made of iron or steel.'],
  ['health', 'Which food helps build strong bones?', ['Milk', 'Candy', 'Soda'], 0, 'Milk contains calcium, which helps bones grow strong.'],
  ['health', 'What should you do before you eat?', ['Wash your hands', 'Run outside', 'Go to sleep'], 0, 'Washing your hands removes germs before you touch food.'],
  ['health', 'How much sleep do children need to feel their best?', ['A lot', 'Very little', 'None'], 0, 'Children need plenty of sleep so their bodies and brains can rest.'],
  ['health', 'Why is exercise good for you?', ['It helps your body stay strong', 'It stops you growing', 'It makes you tired all day'], 0, 'Exercise strengthens your heart, muscles, and bones.'],
  ['health', 'What should you drink often to stay healthy?', ['Water', 'Candy juice only', 'Soda'], 0, 'Water helps your body stay hydrated and healthy.'],
  ['health', 'How often should you brush your teeth?', ['Every day', 'Once a year', 'Never'], 0, 'Brushing every day helps keep your teeth clean and healthy.'],
  ['health', 'What should you wear when riding a bike?', ['A helmet', 'A scarf over your eyes', 'No shoes'], 0, 'A helmet protects your head if you fall.'],
  ['health', 'What helps protect your skin on a sunny day?', ['Sunscreen', 'A heavy coat', 'A wool hat'], 0, 'Sunscreen helps protect your skin from the Sun’s rays.'],
]

const EXPLORER_ROWS: readonly QuestionRow[] = [
  ['earth and space', 'Which planet is closest to the Sun?', ['Mercury', 'Earth', 'Mars'], 0, 'Mercury is the closest planet to the Sun.'],
  ['matter and energy', 'What happens to water when it freezes?', ['It becomes solid', 'It disappears', 'It becomes gas'], 0, 'Water turns to ice when it freezes.'],
  ['living things', 'What process do plants use to make food from sunlight?', ['Photosynthesis', 'Respiration', 'Digestion'], 0, 'Plants use photosynthesis to turn sunlight into food.'],
  ['living things', 'Which organism makes its own food in a food chain?', ['A producer', 'A consumer', 'A predator'], 0, 'Producers, such as plants, make their own food using sunlight.'],
  ['living things', 'What is pollination?', ['Moving pollen between flowers', 'Making rocks', 'Freezing water'], 0, 'Pollination happens when pollen moves from one flower to another.'],
  ['living things', 'What is metamorphosis?', ['A change of body form', 'Moving to a new home', 'Eating plants'], 0, 'Metamorphosis is a major change in body form, such as a tadpole becoming a frog.'],
  ['living things', 'Which animal is an invertebrate?', ['A butterfly', 'A frog', 'A bird'], 0, 'An invertebrate is an animal without a backbone, such as a butterfly.'],
  ['living things', 'How does camouflage help an animal?', ['It helps it hide', 'It makes it louder', 'It makes it colder'], 0, 'Camouflage helps an animal blend in with its surroundings.'],
  ['earth and space', 'What does Earth orbit?', ['The Sun', 'The Moon', 'Mars'], 0, 'Earth travels around the Sun once each year.'],
  ['earth and space', 'Why does the Moon seem to change shape?', ['We see different lit parts', 'It grows and shrinks', 'Clouds cover it'], 0, 'The Moon’s shape seems to change as we see different amounts of its sunlit side.'],
  ['earth and space', 'Which planet is farthest from the Sun?', ['Neptune', 'Earth', 'Mercury'], 0, 'Neptune is the farthest planet from the Sun in our solar system.'],
  ['earth and space', 'What keeps planets in orbit around the Sun?', ['Gravity', 'Magnetism', 'Sound'], 0, 'The Sun’s gravity pulls the planets and keeps them in orbit.'],
  ['earth and space', 'What is evaporation?', ['Water changing into vapor', 'Vapor changing into ice', 'Ice changing into rock'], 0, 'Evaporation changes liquid water into water vapor.'],
  ['earth and space', 'What is condensation?', ['Vapor cooling into liquid', 'Liquid freezing into solid', 'Solid melting into liquid'], 0, 'Condensation happens when water vapor cools and forms liquid drops.'],
  ['earth and space', 'What is erosion?', ['The moving away of soil and rock', 'The growth of plants', 'The formation of clouds'], 0, 'Erosion carries away soil and rock by water, wind, or ice.'],
  ['matter and energy', 'Which of these is a renewable resource?', ['Sunlight', 'Coal', 'Oil'], 0, 'Sunlight is naturally replaced and does not run out like coal or oil.'],
  ['matter and energy', 'Which state of matter has a fixed shape?', ['Solid', 'Liquid', 'Gas'], 0, 'The particles in a solid stay in place, so a solid keeps its shape.'],
  ['matter and energy', 'Which material is a good conductor of electricity?', ['Copper', 'Rubber', 'Wood'], 0, 'Copper lets electricity flow through it easily.'],
  ['matter and energy', 'Why are insulators useful?', ['They slow heat or electricity', 'They make electricity stronger', 'They create light'], 0, 'Insulators protect people by slowing the flow of heat or electricity.'],
  ['matter and energy', 'What happens when light hits a mirror?', ['It reflects', 'It disappears', 'It turns into sound'], 0, 'A mirror reflects light back toward your eyes.'],
  ['matter and energy', 'What makes a sound higher in pitch?', ['Faster vibrations', 'Slower vibrations', 'More light'], 0, 'Faster vibrations produce a higher-pitched sound.'],
  ['matter and energy', 'Which simple machine is a seesaw?', ['A lever', 'A pulley', 'A screw'], 0, 'A seesaw is a lever that turns on a fulcrum.'],
  ['health', 'Where does the energy in food come from?', ['The Sun', 'Plastic', 'Rocks'], 0, 'Most food energy began as sunlight captured by plants.'],
  ['health', 'What does the heart do?', ['Pumps blood', 'Stores air', 'Makes food'], 0, 'The heart pumps blood carrying oxygen and nutrients around the body.'],
  ['health', 'What do lungs take in from the air?', ['Oxygen', 'Nitrogen only', 'Sugar'], 0, 'Lungs take oxygen from the air and pass it into the blood.'],
  ['health', 'Which meal is balanced?', ['Fruit, vegetables, grains, and protein', 'Only candy', 'Only soda'], 0, 'A balanced meal includes a mix of food groups your body needs.'],
  ['health', 'How can germs spread?', ['Through hands and sneezes', 'Through sunlight only', 'Through rocks'], 0, 'Germs can spread when people touch each other or sneeze nearby.'],
  ['health', 'What is the job of white blood cells?', ['Fight infection', 'Carry oxygen', 'Digest food'], 0, 'White blood cells help the body fight germs and infection.'],
  ['health', 'Why is recycling useful?', ['It saves materials and energy', 'It makes more trash', 'It wastes water'], 0, 'Recycling turns used materials into new products and saves resources.'],
  ['health', 'Which energy source comes from moving air?', ['Wind', 'Coal', 'Oil'], 0, 'Wind energy is made by moving air turning turbines.'],
]

export const SCIENCE_QUESTIONS: readonly BankQuestion[] = [
  ...makeQuestions('sprout', SPROUT_ROWS),
  ...makeQuestions('explorer', EXPLORER_ROWS),
]
