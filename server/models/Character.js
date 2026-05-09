const mongoose = require('mongoose');

const characterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  class: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  stats: {
    maxHp: { type: Number, required: true },
    attack: { type: Number, required: true },
    defense: { type: Number, required: true },
    speed: { type: Number, required: true },
    specialCost: { type: Number, required: true }
  },
  abilities: {
    normalAttack: {
      name: String,
      damage: Number,
      energyCost: Number,
      description: String
    },
    heavyAttack: {
      name: String,
      damage: Number,
      energyCost: Number,
      description: String
    },
    heal: {
      name: String,
      healing: Number,
      energyCost: Number,
      description: String
    },
    shield: {
      name: String,
      defenseBoost: Number,
      energyCost: Number,
      duration: Number,
      description: String
    },
    ultimate: {
      name: String,
      damage: Number,
      energyCost: Number,
      description: String
    }
  },
  image: String,
  color: String
});

const CHARACTERS = [
  {
    name: 'Ninja',
    class: 'Assassin',
    description: 'Swift and deadly, the Ninja strikes with precision',
    stats: { maxHp: 90, attack: 85, defense: 45, speed: 95, specialCost: 100 },
    abilities: {
      normalAttack: { name: 'Shadow Strike', damage: 15, energyCost: 0, description: 'Quick strike from the shadows' },
      heavyAttack: { name: 'Blade Storm', damage: 35, energyCost: 25, description: 'Multiple rapid strikes' },
      heal: { name: 'Shadow Mend', healing: 25, energyCost: 20, description: 'Heal using shadow energy' },
      shield: { name: 'Shadow Cloak', defenseBoost: 30, energyCost: 15, duration: 2, description: 'Become invisible and invulnerable' },
      ultimate: { name: 'Death Mark', damage: 60, energyCost: 100, description: 'Mark target for instant death' }
    },
    image: 'ninja',
    color: '#8B008B'
  },
  {
    name: 'Cyborg',
    class: 'Tech',
    description: 'Half machine, half warrior - unstoppable force',
    stats: { maxHp: 120, attack: 70, defense: 75, speed: 50, specialCost: 80 },
    abilities: {
      normalAttack: { name: 'Plasma Shot', damage: 18, energyCost: 0, description: 'Fire plasma projectile' },
      heavyAttack: { name: 'Laser Cannon', damage: 40, energyCost: 30, description: 'Devastating laser blast' },
      heal: { name: 'Repair Mode', healing: 35, energyCost: 25, description: 'Self-repair systems activated' },
      shield: { name: 'Energy Shield', defenseBoost: 50, energyCost: 20, duration: 3, description: 'Absolute defense barrier' },
      ultimate: { name: 'System Override', damage: 75, energyCost: 80, description: 'Overload all systems for massive damage' }
    },
    image: 'cyborg',
    color: '#00CED1'
  },
  {
    name: 'Mage',
    class: 'Magic',
    description: 'Master of arcane arts, wielder of destruction',
    stats: { maxHp: 70, attack: 95, defense: 35, speed: 60, specialCost: 120 },
    abilities: {
      normalAttack: { name: 'Arcane Bolt', damage: 20, energyCost: 0, description: 'Basic magical projectile' },
      heavyAttack: { name: 'Meteor Strike', damage: 45, energyCost: 35, description: 'Summon a meteor from the sky' },
      heal: { name: 'Arcane Restoration', healing: 30, energyCost: 15, description: 'Powerful magical healing' },
      shield: { name: 'Mana Barrier', defenseBoost: 40, energyCost: 15, duration: 2, description: 'Protective magic shield' },
      ultimate: { name: 'Cataclysm', damage: 85, energyCost: 120, description: 'Unleash magical apocalypse' }
    },
    image: 'mage',
    color: '#9400D3'
  },
  {
    name: 'Assassin',
    class: 'Stealth',
    description: 'Silent death, appearing from nowhere',
    stats: { maxHp: 75, attack: 90, defense: 40, speed: 90, specialCost: 90 },
    abilities: {
      normalAttack: { name: 'Backstab', damage: 22, energyCost: 0, description: 'Attack from behind' },
      heavyAttack: { name: 'Multi-Strike', damage: 42, energyCost: 28, description: 'Series of deadly cuts' },
      heal: { name: 'Adrenaline Shot', healing: 20, energyCost: 18, description: 'Boost metabolism to heal' },
      shield: { name: 'Vanish', defenseBoost: 35, energyCost: 12, duration: 1, description: 'Disappear from sight' },
      ultimate: { name: 'Execute', damage: 70, energyCost: 90, description: 'Execute weakened enemy' }
    },
    image: 'assassin',
    color: '#2F4F4F'
  },
  {
    name: 'Samurai',
    class: 'Warrior',
    description: 'Honor and steel, master of the blade',
    stats: { maxHp: 110, attack: 80, defense: 65, speed: 70, specialCost: 100 },
    abilities: {
      normalAttack: { name: 'Blade Slash', damage: 17, energyCost: 0, description: 'Single sword slash' },
      heavyAttack: { name: 'Iaido Strike', damage: 38, energyCost: 28, description: 'Lightning fast draw and cut' },
      heal: { name: 'Focus Mind', healing: 28, energyCost: 22, description: 'Meditation restores vitality' },
      shield: { name: 'Defensive Stance', defenseBoost: 45, energyCost: 18, duration: 2, description: 'Absolute defensive posture' },
      ultimate: { name: 'Flying Dragon', damage: 65, energyCost: 100, description: 'Legendary flying dragon strike' }
    },
    image: 'samurai',
    color: '#DC143C'
  }
];

const Character = mongoose.model('Character', characterSchema);

module.exports = { Character, CHARACTERS };
