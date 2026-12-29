// Taille et nombre d'images de chaque effet (fabriqué depuis les sheet.json de pixelfx, réduit de moitié, pour marcher sans serveur).
const EFFETS_DONNEES = {
 "mort": {
  "w": 140,
  "h": 124,
  "n": 115,
  "ms": 33,
  "source": "shadow/dark-explosion",
  "col": 11
 },
 "disquette": {
  "w": 56,
  "h": 54,
  "n": 42,
  "ms": 33,
  "source": "pickups/collect-burst",
  "col": 7
 },
 "apparition": {
  "w": 96,
  "h": 84,
  "n": 91,
  "ms": 33,
  "source": "scifi/warp-in",
  "col": 9
 },
 "dash": {
  "w": 50,
  "h": 28,
  "n": 36,
  "ms": 33,
  "source": "status/haste",
  "col": 5
 },
 "atterrit": {
  "w": 88,
  "h": 40,
  "n": 49,
  "ms": 33,
  "source": "impacts/heavy-landing",
  "col": 5
 },
 "choc": {
  "w": 144,
  "h": 104,
  "n": 97,
  "ms": 33,
  "source": "impacts/ground-slam",
  "col": 9
 },
 "explose": {
  "w": 150,
  "h": 120,
  "n": 163,
  "ms": 33,
  "source": "explosions/small-explosion",
  "col": 12
 },
 "etincelle": {
  "w": 62,
  "h": 60,
  "n": 60,
  "ms": 33,
  "source": "lightning/spark-arc",
  "col": 8
 },
 "retour": {
  "w": 68,
  "h": 48,
  "n": 43,
  "ms": 33,
  "source": "arcane/blink-in",
  "col": 6
 },
 "zap": {
  "w": 72,
  "h": 56,
  "n": 28,
  "ms": 33,
  "source": "lightning/zap-hit",
  "col": 5
 },
 "grosse-explosion": {
  "w": 180,
  "h": 150,
  "n": 217,
  "ms": 33,
  "source": "explosions/big-explosion",
  "col": 14
 },
 "fumee": {
  "w": 130,
  "h": 88,
  "n": 151,
  "ms": 33,
  "source": "explosions/smoke-bomb",
  "col": 11
 },
 "piece": {
  "w": 88,
  "h": 58,
  "n": 75,
  "ms": 33,
  "source": "ui/coin-collect",
  "col": 8
 },
 "coeur-perdu": {
  "w": 48,
  "h": 44,
  "n": 46,
  "ms": 33,
  "source": "ui/heart-lost",
  "col": 7
 },
 "eclabousse": {
  "w": 88,
  "h": 50,
  "n": 76,
  "ms": 33,
  "source": "water/splash",
  "col": 7
 },
 "flocons": {
  "w": 70,
  "h": 60,
  "n": 97,
  "ms": 33,
  "source": "ice/snowflake-burst",
  "col": 10
 },
 "electrise": {
  "w": 54,
  "h": 46,
  "n": 60,
  "ms": 33,
  "source": "lightning/electrified",
  "col": 8
 },
 "coeur": {
  "w": 28,
  "h": 30,
  "n": 36,
  "ms": 33,
  "source": "pickups/heart-pickup",
  "col": 7
 },
 "pow": {
  "w": 92,
  "h": 72,
  "n": 33,
  "ms": 33,
  "source": "explosions/cartoon-pow",
  "col": 6
 },
 "eclair-appel": {
  "w": 145,
  "h": 133,
  "n": 91,
  "ms": 33,
  "source": "moves/lightning-call",
  "col": 10
 },
 "foudre": {
  "w": 120,
  "h": 132,
  "n": 91,
  "ms": 33,
  "source": "lightning/lightning-strike",
  "col": 11
 },
 "coup": {
  "w": 64,
  "h": 44,
  "n": 28,
  "ms": 33,
  "source": "impacts/blunt-hit",
  "col": 5
 },
 "pouf": {
  "w": 56,
  "h": 46,
  "n": 49,
  "ms": 33,
  "source": "spawn/poof",
  "col": 7
 },
 "brisure": {
  "w": 86,
  "h": 48,
  "n": 100,
  "ms": 33,
  "source": "spawn/shatter-death",
  "col": 8
 },
 "impact": {
  "w": 160,
  "h": 90,
  "n": 10,
  "ms": 33,
  "source": "impacts/impact-frame",
  "col": 3
 },
 "etoiles-chute": {
  "w": 116,
  "h": 86,
  "n": 76,
  "ms": 33,
  "source": "arcane/star-fall",
  "col": 8
 },
 "orage": {
  "w": 320,
  "h": 180,
  "n": 150,
  "ms": 66,
  "source": "weather/storm",
  "col": 12
 },
 "disque": {
  "w": 60,
  "h": 26,
  "n": 15,
  "ms": 33,
  "source": "projectiles/energy-disc",
  "col": 3
 },
 "malediction": {
  "w": 56,
  "h": 62,
  "n": 103,
  "ms": 33,
  "source": "shadow/curse",
  "col": 11
 },
 "tentacules": {
  "w": 104,
  "h": 65,
  "n": 97,
  "ms": 33,
  "source": "shadow/shadow-tendrils",
  "col": 8
 },
 "confettis": {
  "w": 100,
  "h": 70,
  "n": 103,
  "ms": 33,
  "source": "ui/confetti",
  "col": 9
 },
 "vol-vie": {
  "w": 92,
  "h": 50,
  "n": 67,
  "ms": 33,
  "source": "shadow/life-steal",
  "col": 7
 },
 "scanner": {
  "w": 56,
  "h": 39,
  "n": 96,
  "ms": 33,
  "source": "scifi/scanner",
  "col": 9
 }
};
if (typeof module !== "undefined") module.exports = EFFETS_DONNEES;
